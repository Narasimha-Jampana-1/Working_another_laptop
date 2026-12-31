"""LiveKit Agents voice worker with Beyond Presence avatar and shared engine hooks.

Run separately from FastAPI:
    python -m agent.worker start
"""

import asyncio
import json
import logging
import os
import uuid
from typing import Optional

import httpx
from livekit.agents import AutoSubscribe, JobContext, WorkerOptions, cli
from livekit.agents.voice import Agent, AgentSession
from livekit.plugins import bey, groq

logger = logging.getLogger("interview-voice-worker")


class EngineBridge:
    """Authenticated HTTP bridge to the FastAPI shared interview engine."""

    def __init__(self, base_url: str, agent_secret: str, session_id: str, room_id: str):
        self.base_url = base_url.rstrip("/")
        self.session_id = session_id
        self.headers = {
            "X-Agent-Secret": agent_secret,
            "X-Room-Id": room_id,
        }

    async def get_session_state(self) -> dict:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(
                f"{self.base_url}/api/v1/sessions/{self.session_id}",
                headers=self.headers,
            )
            resp.raise_for_status()
            return resp.json()

    async def commit_answer(self, question_id: str, answer_text: str, skipped: bool = False) -> dict:
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(
                f"{self.base_url}/api/v1/sessions/{self.session_id}/answers",
                headers=self.headers,
                json={
                    "question_id": question_id,
                    "client_turn_id": f"vturn_{uuid.uuid4().hex[:16]}",
                    "answer": answer_text,
                    "skipped": skipped,
                    "source_mode": "video",
                    "transcript_confirmed": True,
                },
            )
            resp.raise_for_status()
            return resp.json()


async def entrypoint(ctx: JobContext) -> None:
    """LiveKit worker entrypoint: binds Bey avatar + Groq STT/TTS to shared interview engine."""
    await ctx.connect(auto_subscribe=AutoSubscribe.AUDIO_ONLY)
    participant = await ctx.wait_for_participant()

    meta = {}
    if participant.metadata:
        try:
            meta = json.loads(participant.metadata)
        except json.JSONDecodeError:
            meta = {}

    session_id = meta.get("session_id", "")
    max_video_seconds = int(meta.get("max_video_seconds", os.getenv("MAX_VIDEO_SECONDS", "300")))
    api_base = os.getenv("BACKEND_BASE_URL", "http://127.0.0.1:8000")
    agent_secret = os.getenv("INTERNAL_AGENT_SECRET", "")
    bey_avatar_id = os.getenv("BEY_AVATAR_ID", "")
    groq_stt_model = os.getenv("GROQ_STT_MODEL", "whisper-large-v3-turbo")

    bridge: Optional[EngineBridge] = None
    if session_id and agent_secret:
        bridge = EngineBridge(api_base, agent_secret, session_id, ctx.room.name)

    agent = Agent(
        instructions=(
            "You are the voice of Interview Studio AI. Speak only the exact interview questions "
            "provided by the shared interview engine. Do not invent off-plan questions or score the candidate."
        )
    )

    session = AgentSession(
        stt=groq.STT(model=groq_stt_model),
        llm=groq.LLM(model=os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")),
        tts=groq.TTS(model=os.getenv("TTS_MODEL", "playai-tts"), voice=os.getenv("TTS_VOICE", "Fritz-PlayAI")),
    )

    avatar = bey.AvatarSession(avatar_id=bey_avatar_id)
    await avatar.start(session, room=ctx.room)
    await session.start(agent=agent, room=ctx.room)

    # Speak the current active question from the shared engine
    if bridge:
        try:
            state = await bridge.get_session_state()
            current_q = state.get("current_question")
            if current_q and current_q.get("text"):
                await session.say(current_q["text"], allow_interruptions=False)
        except Exception as exc:
            logger.warning("worker_initial_question_failed err=%s", exc)

    # Server watchdog to cap video session duration
    async def _watchdog() -> None:
        await asyncio.sleep(max_video_seconds)
        logger.info("video_watchdog_expired session_id=%s room=%s", session_id, ctx.room.name)
        await session.aclose()

    watchdog_task = asyncio.create_task(_watchdog())
    try:
        await asyncio.Event().wait()
    finally:
        watchdog_task.cancel()


if __name__ == "__main__":
    cli.run_app(WorkerOptions(entrypoint_fnc=entrypoint))
