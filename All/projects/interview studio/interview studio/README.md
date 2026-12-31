# Interview Studio

Editable, private interview practice with the original fictional Maya portrait. This update extends the supplied project; it does not replace it with a new framework.

**Start now:** open `dist/index.html` in Windows Chrome or Edge. It is a self-contained guided website, works without npm installation, and asks five English questions. Guided mode is explicitly **not generative**. Typed answers always work. Speech uses an installed local English voice when available; otherwise read the captions.

**Status:** guided build and automated logic/security tests pass. The local Python build and HTTP integration pass with model stand-ins. Real Windows mic/voice, rendered layouts, and browser AI are **not verified**. See `VERIFICATION.md` for commands, outcomes, and blockers. No site has been deployed.

## Windows quick start

Extract this entire folder before opening files. Open PowerShell in the extracted `Interview-Studio` folder.

```powershell
# Open the standalone guided website; no installation required.
Start-Process .\dist\index.html

# If file:// restricts microphone/encryption, serve over loopback (Python required).
py -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open `http://127.0.0.1:4173`. Stop with Ctrl+C. `Run-Guided.ps1` runs the same loopback command. Do not change the bind address.

For generated follow-ups and local neural voice, use `local/Windows_Setup.md`. It covers Ollama, whisper.cpp, Kokoro and optional Piper. You can use the local website without model services by unchecking **Generate follow-ups with local Ollama**. Errors also offer **Continue in guided mode**, preserving the current answer.

## The interview

- React / Frontend is the default; Java / DSA, HR / Behavioral and Custom are available.
- Maya presents one question. Speak when a local recognition engine is ready, or type. Stop recording and edit the transcript before submitting. Recognition is not guaranteed to stream live; Whisper transcribes after Stop.
- Replay question, Ask for clarification, and Start over are available. Ctrl+Enter submits; Escape stops voice/recording. Normal Tab/Enter navigation remains supported.
- Open **Try your React supermarket example**. Explain how the count stayed at three after removing Milk, and how you changed `products.length` to `item.length`. The guided follow-up asks how you verified the expected **3 → 2 → 3** counts for initial state, Remove and Reset.
- AI requests include the previous questions and answers. Repeated normalized questions and malformed responses are rejected; retry or choose guided recovery. Guided follow-ups use rules rather than an LLM.
- Feedback gives one strength, one improvement and example phrasing based on the supplied answers. No numeric candidate ranking or accent, face, appearance or identity score.

## Privacy and reports

No accounts, analytics, camera, automatic report saves, hosted inference or cloud speech fallback. Static guided HTML has a hashed Content Security Policy with `connect-src 'none'`. The local app sends audio/answers only to its own loopback server, which calls fixed loopback model endpoints. Browser AI source blocks worker fetch calls outside explicit model initialization; that runtime remains unverified.

Export only when you choose **Save encrypted report**, using a passphrase of 12+ characters. Web Crypto AES-256-GCM uses a fresh 16-byte salt and 12-byte IV, with PBKDF2-SHA-256 at 600,000 iterations. The existing v1 report format and authenticated-data string are preserved. Enter your passphrase, then choose a `.interview` file to reopen it. There is no recovery for forgotten passphrases.

Start over stops playback, releases mic tracks, aborts outstanding browser requests, terminates the browser model worker, and clears session UI, report, topic and passphrase. Browser models must be reloaded after reset (download caches may remain). Ollama requests use `keep_alive: 0`. An already executing local inference may finish after browser cancellation; JavaScript/Python do not guarantee forensic erasure of RAM. No transcript is written to application logs. This is **local processing with encrypted exports**, not end-to-end encryption.

## Voice and Maya

Kokoro is the provisional first choice; Piper is an optional local alternative. No voice cloning is implemented. Installed local system speech or captions are the final fallback. A latency label measures time to decoded audio when a real voice engine works. Neural audio uses lightweight estimated text-to-viseme cues, scaled to clip duration, with punctuation rests, closed-mouth and vowel shapes. System speech uses boundary events where supported. Subtle blink overlays and reduced-motion support are included. This is **not live photorealistic lip sync**, forced phoneme alignment, or GPU face generation.

`py local/benchmark_voice.py` compares the same three fixed dummy questions on Kokoro and Piper, twice each, and explicitly saves benchmark WAVs and timing JSON under `qa/voice-benchmark/`. Listen before rating clarity/natural pauses. This workspace recorded both engines unavailable, so no winner, genuine neural latency, or GPU performance claim is made.

## Edit and build

Node 22.12+ and Python 3 are used for the dependency-free builds:

```powershell
npm run build
npm test
py build_local.py
py tests/local_smoke.py
```

Outputs: **`dist/`** for the standalone static site; **`local/Interview_Studio.py`** for the single-file local server. Edit `index.html`, `style.css`, `app.js`, `interview.mjs`, `engine.mjs`, or `local/runtime.py`, then rebuild. Do not edit generated output directly.

## Browser-only AI — unfinished, not deployment-ready

The retained source targets WebLLM Qwen2.5-1.5B, Transformers.js Whisper and Kokoro JS. Direct dependency versions are pinned in `package.json`, but this environment rejected npm installation with HTTP 403. **There is no successful AI build or lockfile.** Compatibility and runtime performance are not certified. No hosted workaround was added.

Intended commands once dependency access is available:

```powershell
npm install
npm run build:ai
npm run preview:ai
```

Expected output is `dist-ai/`. Keep the generated lockfile only after a successful install, and verify the build and real models before deploying that directory. Intended environment: current desktop Chrome/Edge with WebGPU for the language model; WASM for speech. Plan for 16 GB system RAM, GPU headroom and several GB of download/cache space; these are conservative planning budgets, not measured minimums. Mobile AI support is not certified. HTTPS or loopback is required for mic/WebGPU. First use downloads dependencies/model weights. After download, verify airplane-mode operation with dummy answers; browser cache eviction and uncached assets can break offline use. No service-worker offline app shell is implemented for `dist-ai/`; the standalone guided HTML works offline.

## Deploy later — static guided edition only

Build command: **`npm run build`**. Publish/output folder: **`dist`**. No install step is needed for this build. Use an HTTPS static host and upload that folder's contents. Hosts that support `_headers` can use the supplied security headers; other hosts should translate them into equivalent settings. The meta CSP is included in the HTML. A host that automatically runs `npm install` will attempt optional AI dependencies; configure the guided pipeline to run the dependency-free build directly.

Do not upload `local/`, start the Python service on a public interface, or proxy Ollama/Whisper/Piper through your domain. Do not deploy `dist-ai/` until its unfinished verification is completed. Domain/DNS/billing changes were not made.

## Files and checks

`VERIFICATION.md` gives exact results. `qa/verification.json` stores the command receipts. `tests/browser_smoke.py` is an additional **unexecuted browser test suite** (browser launch blocked here). To run it on an equipped test machine: install Playwright, install its Chromium browser, then `py tests/browser_smoke.py`. The fixture-based parts explicitly distinguish synthetic audio/model responses from real inference.

Upstream API references consulted: [WebLLM 0.2.89](https://webllm.mlc.ai/docs/user/basic_usage.html), [Whisper ONNX model](https://huggingface.co/onnx-community/whisper-base), [Kokoro](https://github.com/hexgrad/kokoro), [Piper HTTP API](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/API_HTTP.md). Consult model and voice licenses before redistribution; model weights are not bundled.
