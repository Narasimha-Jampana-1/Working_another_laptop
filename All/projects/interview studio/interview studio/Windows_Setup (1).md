# Interview Studio — Windows quick start

**What you get:** An on-device interview website. Maya reads five English interview questions aloud, adapts the next question to your answer, and gives specific feedback. Pick React, Java/DSA, HR, or a custom topic. Speak or type; edit the transcript before submitting.

## Put these files in a folder

Download the attachments into one folder, e.g. Desktop\Interview Studio. Open that folder in VS Code. Interview_Studio.py already includes the website and the portrait. No ZIP or npm setup is needed. The AI engines and model weights below are separate downloads.

## 1. Interview questions: Ollama

Install [Ollama for Windows](https://ollama.com/download/windows). Download the local model once in PowerShell:

    ollama pull qwen2.5:3b

Disable cloud features before practicing: fully quit Ollama from the Windows tray, then in one terminal run:

    $env:OLLAMA_NO_CLOUD = "1"
    $env:OLLAMA_HOST = "127.0.0.1:11434"
    ollama serve

Leave that terminal open. If the port is already in use, check whether the tray process is still running. See the [Ollama local-only instructions](https://docs.ollama.com/faq#how-do-i-disable-ollamas-cloud-features).

## 2. Microphone: whisper.cpp

From [official whisper.cpp releases](https://github.com/ggml-org/whisper.cpp/releases) download the Windows x64 CPU build (or build from source if that release does not supply a server binary). Extract it into a tools folder. Download the [multilingual ggml-base.bin](https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin) model beside the server executable. In a second terminal opened in that tools folder, run:

    .\whisper-server.exe --host 127.0.0.1 --port 8080 -m .\ggml-base.bin

If the release nests its executables, run the command from the directory containing whisper-server.exe. Keep its DLLs together. Do not enable the server's file conversion flags; the app sends preformatted WAV. Multilingual transcription is supported by the model, but English questions and English answers are the intended practice mode. Telugu-English recognition quality can vary. Type instead if the mic or model isn't available.

## 3. Human-like English voice and website

Install [64-bit Python 3.11](https://www.python.org/downloads/windows/) and open PowerShell in the same folder as Interview_Studio.py. Run:

    py -3.11 -m venv .venv
    .\.venv\Scripts\python.exe -m pip install "kokoro>=0.9.4,<1" soundfile
    .\.venv\Scripts\python.exe .\Interview_Studio.py --kokoro

The first launch downloads Kokoro weights and voice assets before the app opens. Later, after confirming the downloads completed, run these commands together to force offline Hugging Face mode:

    $env:HF_HUB_OFFLINE = "1"
    .\.venv\Scripts\python.exe .\Interview_Studio.py --kokoro

If Kokoro requires English out-of-vocabulary pronunciation support, install [eSpeak NG](https://github.com/espeak-ng/espeak-ng/releases), or use the Piper fallback below. Use a recent Edge or Chrome window at **http://127.0.0.1:8765**. Allow the microphone only for that local address.

**Lighter voice fallback:** Run the following in a separate terminal, from the project folder:

    .\.venv\Scripts\python.exe -m pip install "piper-tts[http]"
    .\.venv\Scripts\python.exe -m piper_tts.download_voices en_US-lessac-medium
    .\.venv\Scripts\python.exe -m piper_tts.http_server --host 127.0.0.1 --port 5000 -m en_US-lessac-medium

Then launch Interview_Studio.py without --kokoro. If no local voice tool is running, questions stay readable. The app does not fall back to a cloud service. See [Kokoro](https://github.com/hexgrad/kokoro) and [Piper’s HTTP documentation](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/API_HTTP.md).

## Privacy and realistic visuals

- Maya is a fictional AI avatar. The portrait is photo-style. The mouth moves with audio level, not with exact phonemes, and the face is not live photorealistic video. No camera is used.
- Interview processing is loopback-only. Reports are not saved automatically. The app doesn't send recordings to a hosted model. The local AI processes necessarily see plaintext during inference. This is **local processing plus encryption for exported reports**, not two-party end-to-end encryption. Anyone controlling an unlocked machine may still access active session data.
- Report export uses AES-256-GCM and a passphrase-derived key (PBKDF2-SHA-256, 600,000 iterations). Remember your passphrase; there is no recovery. Open a report by entering its passphrase before selecting the file.
- Laptop hardware affects recognition, response latency, and speech speed. No paid API key is required; initial downloads need bandwidth and models require disk space and RAM.

## Before your first real session

Use dummy answers first. Verify that question 1 plays, record ten seconds, correct the transcript, finish all five questions, and save and reopen a test report. Then repeat after disconnecting from the internet to confirm local operation on your machine. The supplied smoke test uses stand-ins for Ollama, Piper, and Whisper; a passing smoke test does not establish actual voice or transcription quality.

**Deployment:** Do not expose this Python server or the model ports to the public internet. A domain can host a landing page or downloadable app without changing privacy. To make the full interview work from a domain without local installs, move the models into a browser-only runtime and test that route separately. See Antigravity_Build_Prompt.txt.


## Verification on this handoff

Passed: Python and JavaScript syntax, five-turn HTTP flow and feedback with local test doubles, voice and speech-recognition endpoint integration with test doubles, rejected unauthorized POST and invalid WAV, and the actual Web Crypto export/decrypt code checked for wrong passwords and tampered files.

Not verified: real Windows browser and microphone; real Ollama, whisper.cpp or Kokoro model execution; photo-real live lip sync; hosting on a public domain. Chromium was unavailable in the test workspace.
