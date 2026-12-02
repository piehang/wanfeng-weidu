import os
import time
import httpx

BASE = "http://127.0.0.1:3900"
CAST = r"C:\Users\a1351\.gemini\antigravity\brain\1324e32f-2cf8-46b7-adbc-3d17ecfb7b3c\scratch\voice_cast"
VOICE_DIR = r"c:\Users\a1351\Desktop\反重力\zuoye\public\assets\voice"
CACHE_DIR = os.path.join(VOICE_DIR, "cache")


def main():
    os.makedirs(VOICE_DIR, exist_ok=True)
    client = httpx.Client(base_url=BASE, timeout=180.0)

    # 1. Clear old robotic cache MP3s so every line re-synthesizes with natural voices
    if os.path.isdir(CACHE_DIR):
        removed = 0
        for f in os.listdir(CACHE_DIR):
            if f.endswith(".mp3"):
                os.remove(os.path.join(CACHE_DIR, f))
                removed += 1
        print(f"Cleared {removed} old cache files")

    # 2. Delete old design profiles starting with 晚风未读-
    old_profiles = client.get("/profiles").json()
    for p in old_profiles:
        if p["name"].startswith("晚风未读-"):
            r = client.delete(f"/profiles/{p['id']}")
            print("Deleted old:", p["id"], p["name"], r.status_code)

    # 3. Generate a clean lively conversational reference for Xiaoman (seed=101 timbre, no giant laugh at start)
    xm_clean_text = "喂，你俩别光顾着发呆啊！放学去小卖部买两瓶冰汽水不？天这么热，走吧我请客！"
    r = client.post(
        "/v1/audio/speech",
        json={
            "model": "omnivoice",
            "voice": "default",
            "input": xm_clean_text,
            "language": "Chinese",
            "response_format": "wav",
            "speed": 1.0,
            "num_step": 32,
            "guidance_scale": 2.0,
            "denoise": False,
            "instruct": "male, young adult",
            "seed": 101,
        },
    )
    r.raise_for_status()
    xm_ref = os.path.join(CAST, "xm_s101_clean.wav")
    with open(xm_ref, "wb") as f:
        f.write(r.content)
    print(f"Rendered clean Xiaoman ref: {len(r.content)} bytes")

    # 4. Create 5 locked clone profiles in VoiceStudio using our auditioned cast WAVs
    specs = [
        (
            "晚风未读-江屿A",
            os.path.join(CAST, "jya_s520.wav"),
            "嗯，其实我也没想到会在这里遇到你。今天傍晚的风挺舒服的，慢慢走吧，不着急。",
        ),
        (
            "晚风未读-江屿B",
            os.path.join(CAST, "jyb_s808.wav"),
            "嗯，其实我也没想到会在这里遇到你。今天傍晚的风挺舒服的，慢慢走吧，不着急。",
        ),
        ("晚风未读-陈小满", xm_ref, xm_clean_text),
        (
            "晚风未读-老周",
            os.path.join(CAST, "zh_s108.wav"),
            "别急呀孩子，这卷老胶片呢，得等晚风停了再慢慢洗，光影才最稳当。",
        ),
        (
            "晚风未读-林老师",
            os.path.join(CAST, "lin_s202.wav"),
            "好了同学们，稍微静一下啊。这周研学小组的名单我贴在后门了，下课自己去看一眼。",
        ),
    ]

    for name, wav_path, ref_text in specs:
        with open(wav_path, "rb") as f:
            resp = client.post(
                "/profiles",
                data={
                    "name": name,
                    "kind": "clone",
                    "language": "Chinese",
                    "ref_text": ref_text,
                },
                files={"ref_audio": (os.path.basename(wav_path), f, "audio/wav")},
            )
        print("Created clone profile:", name, resp.status_code)
        resp.raise_for_status()

    # 5. Synthesize 5 natural audition MP3s using the new locked clone profiles
    auditions = [
        ("audition_jiangyu_a.mp3", "晚风未读-江屿A", "天台的晚风刚好，这一周，请多指教。"),
        ("audition_jiangyu_b.mp3", "晚风未读-江屿B", "天台的晚风刚好，这一周，请多指教。"),
        ("audition_xiaoman.mp3", "晚风未读-陈小满", "喂！你俩别光顾着发呆啊，放学去小卖部喝汽水不？"),
        ("audition_zhou.mp3", "晚风未读-老周", "这卷旧胶片啊，等晚风停了再洗，光影才最稳当。"),
        ("audition_lin.mp3", "晚风未读-林老师", "安静一下。期末考结束了，这五天是高二研学周，不是放假。"),
    ]
    for fname, vname, text in auditions:
        t0 = time.time()
        resp = client.post(
            "/v1/audio/speech",
            json={
                "model": "omnivoice",
                "voice": vname,
                "input": text,
                "language": "Chinese",
                "response_format": "mp3",
                "speed": 1.0,
                "num_step": 32,
                "guidance_scale": 2.0,
                "denoise": False,
            },
        )
        resp.raise_for_status()
        outp = os.path.join(VOICE_DIR, fname)
        with open(outp, "wb") as f:
            f.write(resp.content)
        print(f"Audition {fname}: {len(resp.content)} bytes in {time.time()-t0:.2f}s", flush=True)


if __name__ == "__main__":
    main()
