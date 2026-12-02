# Launch local VoiceStudio backend in offline mode pinned to the intact local OmniVoice checkpoint.
# Usage: powershell -ExecutionPolicy Bypass -File scripts/start-voicestudio.ps1

$ErrorActionPreference = "Stop"

$runtimeRoot = "C:\yuying\VoiceStudio"
$backendDir = Join-Path $runtimeRoot "project\backend"
$pythonExe = Join-Path $runtimeRoot "project\.venv\Scripts\python.exe"
$modelsRoot = Join-Path $runtimeRoot "models"
$dataRoot = Join-Path $runtimeRoot "data"
$omniRepoDir = Join-Path $modelsRoot "models--k2-fsa--OmniVoice"
$snapshotsDir = Join-Path $omniRepoDir "snapshots"

if (-not (Test-Path $pythonExe)) {
    Write-Error "VoiceStudio Python venv not found at: $pythonExe"
    exit 1
}

# Pick the snapshot directory that actually contains model.safetensors
$validSnap = Get-ChildItem -Path $snapshotsDir -Directory -ErrorAction SilentlyContinue |
    Where-Object { Test-Path (Join-Path $_.FullName "model.safetensors") } |
    Select-Object -First 1

if (-not $validSnap) {
    Write-Error "No intact OmniVoice snapshot (with model.safetensors) found under: $snapshotsDir"
    exit 1
}

# Ensure refs/main points to the intact snapshot
$refsMain = Join-Path $omniRepoDir "refs\main"
if (Test-Path (Split-Path $refsMain)) {
    Set-Content -Path $refsMain -Value $validSnap.Name -NoNewline
}

$env:OMNIVOICE_DATA_DIR = $dataRoot
$env:OMNIVOICE_CACHE_DIR = $modelsRoot
$env:HF_HOME = $modelsRoot
$env:HF_HUB_CACHE = $modelsRoot
$env:HF_HUB_OFFLINE = "1"
$env:TRANSFORMERS_OFFLINE = "1"
$env:OMNIVOICE_MODEL = $validSnap.FullName
$voxcpmDir = Join-Path $modelsRoot "VoxCPM2"
if (Test-Path (Join-Path $voxcpmDir "model.safetensors")) {
    $env:OMNIVOICE_TTS_BACKEND = "voxcpm2"
    $env:OMNIVOICE_VOXCPM_MODEL = $voxcpmDir
    $env:OMNIVOICE_VOXCPM_INT8 = "1"
    $env:OMNIVOICE_VOXCPM_MAX_LEN = "1024"
    Write-Host "[VoiceStudio] Offline VoxCPM2 48kHz checkpoint (hybrid INT8 low-VRAM): $voxcpmDir"
}
$env:OMNIVOICE_PAUSE_FILL = "room_tone"
$env:PYTHONIOENCODING = "utf-8"

Write-Host "[VoiceStudio] Starting local backend on http://127.0.0.1:3900"
Write-Host "[VoiceStudio] Offline OmniVoice checkpoint: $($validSnap.FullName)"

Set-Location $backendDir
& $pythonExe -m uvicorn main:app --host 127.0.0.1 --port 3900
