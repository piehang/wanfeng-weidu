"""Pack all 868 pre-cached VoxCPM2 WAVs + 5 auditions into compact 96kbps MP3s
under public/assets/voice/pack/ with public/assets/voice/manifest.json
so the game plays full emotional voice acting on GitHub Pages with zero backend.
"""
import concurrent.futures
import importlib.util
import json
import os
import subprocess
import time

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PRECACHE_PATH = os.path.join(SCRIPT_DIR, "precache-opening.py")
FFMPEG = r"C:\yuying\VoiceStudio\data\media_tools\shims\ffmpeg.exe"
if not os.path.exists(FFMPEG):
    FFMPEG = "ffmpeg"

VOICE_DIR = r"c:\Users\a1351\Desktop\反重力\zuoye\public\assets\voice"
CACHE_DIR = os.path.join(VOICE_DIR, "cache")
PACK_DIR = os.path.join(VOICE_DIR, "pack")
MANIFEST_PATH = os.path.join(VOICE_DIR, "manifest.json")


def load_precache_module():
    spec = importlib.util.spec_from_file_location("precache_opening", PRECACHE_PATH)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def transcode_one(args):
    src, dst = args
    if os.path.exists(dst) and os.path.getsize(dst) > 256:
        return dst, os.path.getsize(dst), True
    cmd = [
        FFMPEG,
        "-y",
        "-loglevel",
        "error",
        "-i",
        src,
        "-c:a",
        "libmp3lame",
        "-b:a",
        "96k",
        "-ar",
        "44100",
        dst,
    ]
    subprocess.run(cmd, check=True)
    return dst, os.path.getsize(dst), False


def main():
    t0 = time.time()
    os.makedirs(PACK_DIR, exist_ok=True)
    mod = load_precache_module()
    jobs = mod.collect_jobs(None)

    tasks = []
    manifest_exact = {}
    manifest_fallback = {}

    for h, voice, emo, text in jobs:
        src = os.path.join(CACHE_DIR, f"{h}.wav")
        if not os.path.exists(src) or os.path.getsize(src) <= 256:
            continue
        dst = os.path.join(PACK_DIR, f"{h}.mp3")
        tasks.append((src, dst))
        manifest_exact[f"{voice}|{emo}|{text}"] = h
        manifest_fallback.setdefault(f"{voice}|{text}", h)

    # Also transcode 5 auditions to .mp3 for fast web loading
    for base in (
        "audition_jiangyu_a",
        "audition_jiangyu_b",
        "audition_xiaoman",
        "audition_zhou",
        "audition_lin",
    ):
        src = os.path.join(VOICE_DIR, f"{base}.wav")
        dst = os.path.join(VOICE_DIR, f"{base}.mp3")
        if os.path.exists(src):
            tasks.append((src, dst))

    print(f"Transcoding {len(tasks)} WAV files -> 96kbps MP3 using 8 workers...", flush=True)
    total_bytes = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        for _, sz, _ in ex.map(transcode_one, tasks):
            total_bytes += sz

    manifest = {
        "version": "v4-voxcpm2-mp3",
        "count": len(manifest_exact),
        "exact": manifest_exact,
        "byText": manifest_fallback,
    }
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, separators=(",", ":"))

    print(
        f"Packed {len(manifest_exact)} clips + 5 auditions in {time.time()-t0:.1f}s | "
        f"Total MP3 size: {total_bytes/(1024**2):.2f} MB | Manifest: {os.path.getsize(MANIFEST_PATH)/1024:.1f} KB"
    )


if __name__ == "__main__":
    main()
