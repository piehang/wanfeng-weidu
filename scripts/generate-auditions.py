import json
import os
import sys
import time
import urllib.request
import urllib.error

BASE = "http://127.0.0.1:3900"
OUT_DIR = os.path.join(
    r"c:\Users\a1351\Desktop\反重力\zuoye", "public", "assets", "voice"
)
os.makedirs(OUT_DIR, exist_ok=True)


def http_json(method: str, path: str, payload=None, timeout: int = 180):
    data = None
    headers = {}
    if payload is not None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        headers["Content-Type"] = "application/json; charset=utf-8"
    req = urllib.request.Request(BASE + path, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.status, resp.read()


def main():
    status, raw = http_json("GET", "/profiles")
    profiles = json.loads(raw.decode("utf-8"))
    by_id = {p["id"]: p for p in profiles}
    print("Existing profiles:", [(p["id"], p["name"], p.get("instruct")) for p in profiles])

    # Update Jiangyu A & B to remove whisper style so dialogue is clear and gentle
    updates = [
        (
            "70e4bdff",
            {
                "name": "晚风未读-江屿A",
                "instruct": "male, teenager, low pitch",
                "language": "Chinese",
                "vd_states": json.dumps(
                    {
                        "Gender": "male",
                        "Age": "teenager",
                        "Pitch": "low pitch",
                        "Style": "Auto",
                        "EnglishAccent": "Auto",
                        "ChineseDialect": "Auto",
                    },
                    ensure_ascii=False,
                ),
            },
        ),
        (
            "a9f95970",
            {
                "name": "晚风未读-江屿B",
                "instruct": "female, teenager, moderate pitch",
                "language": "Chinese",
                "vd_states": json.dumps(
                    {
                        "Gender": "female",
                        "Age": "teenager",
                        "Pitch": "moderate pitch",
                        "Style": "Auto",
                        "EnglishAccent": "Auto",
                        "ChineseDialect": "Auto",
                    },
                    ensure_ascii=False,
                ),
            },
        ),
    ]

    for pid, body in updates:
        if pid in by_id:
            try:
                st, res = http_json("PUT", f"/profiles/{pid}", body)
                print(f"Updated profile {pid}: HTTP {st}")
            except urllib.error.HTTPError as e:
                print(f"PUT /profiles/{pid} failed ({e.code}): {e.read().decode('utf-8', 'replace')}")

    auditions = [
        ("audition_jiangyu_a.mp3", "晚风未读-江屿A", 0.94, "天台的晚风刚好，这一周，请多指教。"),
        ("audition_jiangyu_b.mp3", "晚风未读-江屿B", 0.95, "天台的晚风刚好，这一周，请多指教。"),
        ("audition_xiaoman.mp3", "晚风未读-陈小满", 1.08, "喂！你俩别光顾着发呆啊，放学去小卖部喝汽水不？"),
        ("audition_zhou.mp3", "晚风未读-老周", 0.88, "这卷旧胶片啊，等晚风停了再洗，光影才最稳当。"),
        ("audition_lin.mp3", "晚风未读-林老师", 1.02, "同学们静一下，这周的夏季研学小组名单贴在后门了。"),
    ]

    for filename, voice_name, speed, text in auditions:
        t0 = time.time()
        print(f"Synthesizing {filename} ({voice_name})...", flush=True)
        try:
            st, audio_bytes = http_json(
                "POST",
                "/v1/audio/speech",
                {
                    "model": "omnivoice",
                    "voice": voice_name,
                    "input": text,
                    "language": "Chinese",
                    "response_format": "mp3",
                    "speed": speed,
                },
                timeout=240,
            )
            out_path = os.path.join(OUT_DIR, filename)
            with open(out_path, "wb") as f:
                f.write(audio_bytes)
            dt = time.time() - t0
            print(f"  OK -> {out_path} ({len(audio_bytes)} bytes, {dt:.1f}s)", flush=True)
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", "replace")
            print(f"  FAILED HTTP {e.code}: {err_body}", flush=True)
            sys.exit(1)


if __name__ == "__main__":
    main()
