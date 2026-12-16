# host (from perch-host)

Local host helper for **Pulse Perch**. Starts the configured brain/host stack for desk work.

Was previously the separate `perch-host` repo. Content lives here under `host/`.

## Run

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\host\start-perch-host.ps1
```

Set model path with env `PERCH_LLAMA_MODEL` (full path to a GGUF). Optional: `PERCH_VTUBER_ROOT` for the Open-LLM-VTuber checkout (defaults to `host/Open-LLM-VTuber` next to this script).

Do not commit secrets or absolute home paths that leak private layout.

## Queue

`.cursor-usage/BURN-QUEUE.md` under this folder.

Not financial advice. Not a second VTuber/LLM product — wrap the existing host pieces.
