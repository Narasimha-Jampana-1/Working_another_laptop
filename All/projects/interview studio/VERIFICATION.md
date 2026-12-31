# Verification — 6 December 2026

This is a tested guided/static build plus a local-server integration build. It is **not a verified complete browser-AI product**. No deployment, domain, DNS or billing action was taken.

## VERIFIED

| Exact command | Outcome |
| --- | --- |
| `npm run build` | Exit 0. Self-contained `dist/index.html` and security headers produced. No dependency installation required. |
| `npm test` | Exit 0. **14 passed, 0 failed**. |
| `python3 build_local.py` | Exit 0. Updated `local/Interview_Studio.py` produced from shared source and original portrait. |
| `python3 tests/local_smoke.py` | Exit 0. Real loopback Python HTTP server and endpoints; **stand-ins for Ollama, Whisper and Piper**. |
| `python3 -m py_compile local/runtime.py local/Interview_Studio.py local/benchmark_voice.py tests/browser_smoke.py` | Exit 0. Python syntax checks. |
| `node --check app.js` and `node --check engine.mjs` | Exit 0. JavaScript syntax checks. |

On Windows, substitute `py` for `python3` in the commands above. Node v24.22.3 and Python 3.12.16 were used on Linux for this handoff. Exact captured outputs are in `qa/verification.json`.

The JavaScript tests execute the bundled application in a test DOM. They cover all tracks, five questions, no repeated guided questions, the supermarket 3/2/3 follow-up, answer-grounded feedback, editable mocked speech transcripts, permission denial, installed-local-voice selection, Replay, blank answers, keyboard event handlers, timeout/retry recovery, cancellation during a pending local request, session reset and input clearing. These are **logic tests, not browser rendering or real speech tests**.

Actual Web Crypto operations verify correct-password reopening, wrong-password rejection, ciphertext tamper rejection, unique random salt/IV and absence of plaintext answers in encrypted JSON. The original v1 report format, AES-256-GCM and PBKDF2 settings remain compatible. Static CSP hashes are recomputed and checked; `connect-src 'none'` is enforced by the generated policy. Worker network-guard behavior is checked with a simulated worker environment; no real model dependency was exercised.

The Python integration suite verifies assets, loopback token/origin checks, five-turn HTTP wiring, valid WAV transcription routing and invalid WAV rejection. Model outputs/audio in this suite are test doubles.

## NOT VERIFIED / BLOCKED

| Exact command or action | Observed outcome |
| --- | --- |
| `npm install --fetch-retries=0 --fetch-timeout=20000` | Failed: HTTP 403 for `https://registry.npmjs.org/@huggingface%2ftransformers`. No successful dependency install or lockfile. |
| `npm run build:ai` | Exit 127: `vite: not found`. No usable `dist-ai/` was produced. |
| `python3 tests/browser_smoke.py` | Exit 1 before UI assertions: browser executable missing. An earlier attempt with `/usr/bin/chromium` also failed because its underlying binary was missing. |
| `python3 -m playwright install chromium` | Download failed with HTTP 403 from the official Playwright download host. |
| Cloud browser → `http://127.0.0.1:4173` | Connection refused; separate browser could not reach the workspace's loopback server. No public tunnel was created. |
| `python3 local/benchmark_voice.py` | Exit 0 for the diagnostic, **both voices UNAVAILABLE**: Kokoro package absent; Piper loopback connection refused. This is not a successful speech benchmark. |

No connected Windows browser/microphone was available. No five-question real Windows smoke test, real Whisper recognition, real Ollama follow-up, neural playback, rendered desktop/mobile layout, browser request trace, GPU test, or offline-model test passed here. Real speech naturalness, pauses and latency cannot be rated. Kokoro remains the provisional default, **not a measured winner over Piper**. Local-system speech and synthetic WAV fixtures are not evidence of neural voice quality.

A browser smoke suite is included for the four widths 360/390/768/1440, keyboard controls, report download/reopen, reduced motion, failure recovery, mic denial, playback and request inspection. It must still run successfully on an equipped machine. Its transport/audio fixtures are labelled. It should not be represented as passing.

## Animation measurement and boundary

`qa/cue-timing.json` records 10,000 constructions of estimated speech cues for “How did you verify Remove and Reset in your supermarket?”: **87.03 ms total; about 0.0087 ms per construction** on this Linux workspace. This measures cue construction only. It does **not** measure browser animation frames, neural synthesis, forced phoneme alignment, GPU rendering, or Windows performance.

The original fictional portrait remains unchanged. New mouth shapes use estimated text cues scaled to a clip duration, or system-voice boundary events where available. Blink overlays are CSS; reduced-motion disables them and mouth updates. No GPU avatar pipeline or live photorealistic lip sync was built or claimed.

## Deployment boundary

The only generated static output is `dist/`, built with `npm run build`. It is the guided edition, not generative AI. The local application must stay bound to 127.0.0.1; do not publish or reverse-proxy its server/model ports. Browser-AI source retains pinned direct dependency versions but remains unfinished pending successful installation, lockfile creation, production build and real-hardware/privacy checks. No cloud inference substitution was made.
