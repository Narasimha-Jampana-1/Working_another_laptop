"""Groq LLM adapter with structured JSON validation, retries, and error mapping."""

import asyncio
import json
import logging
import random
import time
from typing import Optional, Type, TypeVar

from groq import APIConnectionError, APIStatusError, APITimeoutError, AsyncGroq, AuthenticationError, RateLimitError
from pydantic import BaseModel, ValidationError

from app.config import get_settings

logger = logging.getLogger(__name__)

T = TypeVar("T", bound=BaseModel)


class ProviderError(Exception):
    """Base error for external AI provider failures."""

    def __init__(self, code: str, message: str, status_code: int = 502, retryable: bool = True):
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code
        self.retryable = retryable


class ProviderRateLimitError(ProviderError):
    def __init__(self, message: str = "AI service is busy. Please retry shortly."):
        super().__init__("PROVIDER_RATE_LIMIT", message, status_code=429, retryable=True)


class ProviderAuthError(ProviderError):
    def __init__(self, message: str = "AI provider credentials are invalid or missing."):
        super().__init__("PROVIDER_AUTH_ERROR", message, status_code=503, retryable=False)


class ProviderUnavailableError(ProviderError):
    def __init__(self, message: str = "AI service is temporarily unavailable."):
        super().__init__("PROVIDER_UNAVAILABLE", message, status_code=503, retryable=True)


class StructuredOutputError(ProviderError):
    def __init__(self, message: str = "AI response did not match the expected structure."):
        super().__init__("INVALID_AI_OUTPUT", message, status_code=502, retryable=True)


def _extract_json_object(raw_text: str) -> str:
    """Strip optional markdown fences and isolate JSON object."""
    text = raw_text.strip()
    if text.startswith("```"):
        lines = text.splitlines()
        if lines and lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        text = "\n".join(lines).strip()
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and end > start:
        return text[start : end + 1]
    return text


class GroqClient:
    """Async Groq client wrapper with schema validation and bounded retries."""

    def __init__(self, api_key: Optional[str] = None, model: Optional[str] = None):
        settings = get_settings()
        self.api_key = (api_key if api_key is not None else settings.GROQ_API_KEY).strip()
        self.model = model or settings.GROQ_MODEL
        self.timeout = settings.GROQ_TIMEOUT_SECONDS
        self.max_retries = settings.GROQ_MAX_RETRIES
        self._client: Optional[AsyncGroq] = None

    @property
    def is_configured(self) -> bool:
        return bool(self.api_key)

    def _get_client(self) -> AsyncGroq:
        if not self.is_configured:
            raise ProviderAuthError("GROQ_API_KEY is not configured.")
        if self._client is None:
            self._client = AsyncGroq(api_key=self.api_key, timeout=self.timeout)
        return self._client

    async def _raw_chat_completion(self, messages: list[dict], json_mode: bool = True) -> tuple[str, dict]:
        client = self._get_client()
        kwargs: dict = {
            "model": self.model,
            "messages": messages,
            "temperature": 0.2,
        }
        if json_mode:
            kwargs["response_format"] = {"type": "json_object"}

        last_exc: Optional[Exception] = None
        for attempt in range(self.max_retries + 1):
            t0 = time.monotonic()
            try:
                resp = await client.chat.completions.create(**kwargs)
                latency_ms = round((time.monotonic() - t0) * 1000, 1)
                usage = {}
                if getattr(resp, "usage", None):
                    usage = {
                        "prompt_tokens": resp.usage.prompt_tokens,
                        "completion_tokens": resp.usage.completion_tokens,
                        "total_tokens": resp.usage.total_tokens,
                    }
                logger.info(
                    "groq_call_ok model=%s latency_ms=%s tokens=%s",
                    self.model,
                    latency_ms,
                    usage.get("total_tokens", 0),
                )
                content = resp.choices[0].message.content or ""
                return content, usage
            except AuthenticationError as exc:
                logger.error("groq_auth_error model=%s", self.model)
                raise ProviderAuthError() from exc
            except RateLimitError as exc:
                last_exc = exc
                retry_after = None
                if hasattr(exc, "response") and exc.response is not None:
                    ra = exc.response.headers.get("retry-after")
                    if ra and ra.isdigit():
                        retry_after = min(float(ra), 10.0)
                if attempt < self.max_retries:
                    delay = retry_after if retry_after is not None else (0.6 * (2**attempt) + random.uniform(0, 0.3))
                    await asyncio.sleep(delay)
                    continue
                raise ProviderRateLimitError() from exc
            except (APITimeoutError, APIConnectionError) as exc:
                last_exc = exc
                if attempt < self.max_retries:
                    await asyncio.sleep(0.5 * (2**attempt) + random.uniform(0, 0.2))
                    continue
                raise ProviderUnavailableError() from exc
            except APIStatusError as exc:
                if exc.status_code in (401, 403):
                    raise ProviderAuthError() from exc
                if exc.status_code == 429:
                    raise ProviderRateLimitError() from exc
                last_exc = exc
                if exc.status_code >= 500 and attempt < self.max_retries:
                    await asyncio.sleep(0.5 * (2**attempt))
                    continue
                raise ProviderUnavailableError(f"AI provider returned status {exc.status_code}.") from exc

        raise ProviderUnavailableError() from last_exc

    async def complete_structured(
        self,
        system_prompt: str,
        user_prompt: str,
        schema: Type[T],
    ) -> tuple[T, dict]:
        """Request JSON output and validate against a Pydantic model, with 1 corrective retry."""
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]

        raw_content, usage = await self._raw_chat_completion(messages, json_mode=True)
        for parse_attempt in range(2):
            try:
                extracted = _extract_json_object(raw_content)
                data = json.loads(extracted)
                validated = schema.model_validate(data)
                return validated, usage
            except (json.JSONDecodeError, ValidationError) as exc:
                logger.warning("groq_schema_validation_failed attempt=%s err=%s", parse_attempt, type(exc).__name__)
                if parse_attempt == 0:
                    corrective = (
                        f"Your previous output failed JSON schema validation ({type(exc).__name__}). "
                        "Return ONLY valid JSON matching the exact requested schema with no extra text."
                    )
                    messages.append({"role": "assistant", "content": raw_content[:1500]})
                    messages.append({"role": "user", "content": corrective})
                    raw_content, usage = await self._raw_chat_completion(messages, json_mode=True)
                else:
                    raise StructuredOutputError() from exc

        raise StructuredOutputError()
