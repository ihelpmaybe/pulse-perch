# Starts the local brain, then the Live2D host.
# The on-screen model is the sample (mao) until a Perch mascot .model3.json exists.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$vtuber = if ($env:PERCH_VTUBER_ROOT) { $env:PERCH_VTUBER_ROOT } else { Join-Path $root "Open-LLM-VTuber" }
$model = $env:PERCH_LLAMA_MODEL
if (-not $model) {
  throw "Set PERCH_LLAMA_MODEL to the full path of a GGUF before starting."
}

$listening = Get-NetTCPConnection -LocalPort 8088 -State Listen -ErrorAction SilentlyContinue
if (-not $listening) {
  Start-Process -WindowStyle Minimized llama-server -ArgumentList @(
    "-m", $model,
    "--alias", "llama-3.2-3b-instruct",
    "-ngl", "99",
    "-c", "8192",
    "--parallel", "1",
    "--jinja",
    "--host", "127.0.0.1",
    "--port", "8088"
  )
}

$deadline = (Get-Date).AddSeconds(90)
do {
  Start-Sleep -Seconds 2
  try {
    $ok = Invoke-RestMethod -Uri "http://127.0.0.1:8088/v1/models" -TimeoutSec 3
    if ($ok) { break }
  } catch {}
} while ((Get-Date) -lt $deadline)

Set-Location $vtuber
uv run run_server.py
