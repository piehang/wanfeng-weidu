"""Re-render 5 VoxCPM2 48kHz emotional auditions + pre-cache opening Prologue & Day 1
spoken NPC lines into public/assets/voice/cache/ using VoiceStudio's VoxCPM2 backend
with 23-expression Chinese acting direction.
Run with `--all` to pre-bake all NPC dialogue lines across all 5 days offline.
"""
import hashlib
import os
import re
import sys
import time
import httpx

BASE = "http://127.0.0.1:3900"
INK_FILES = [
    r"c:\Users\a1351\Desktop\反重力\zuoye\content\ink\part1_prologue_d2.ink",
    r"c:\Users\a1351\Desktop\反重力\zuoye\content\ink\part2_d3_d4.ink",
    r"c:\Users\a1351\Desktop\反重力\zuoye\content\ink\part3_d5_endings.ink",
]
VOICE_DIR = r"c:\Users\a1351\Desktop\反重力\zuoye\public\assets\voice"
CACHE_DIR = os.path.join(VOICE_DIR, "cache")
VERSION = "v4-voxcpm2"

DEFAULT_EMOTIONS = {
    "jiangyu_A": ("晚风未读-江屿A", 0.96, "温柔内敛的高中少年，语调轻缓真挚、带着微微停顿自然说话"),
    "jiangyu_B": ("晚风未读-江屿B", 0.96, "温柔内敛的高中少女，语调轻柔真挚、带着微微停顿自然说话"),
    "xiaoman": ("晚风未读-陈小满", 0.98, "阳光开朗的高中男生，语气爽朗轻快、带着朋友间的热情与笑意说话"),
    "zhou": ("晚风未读-老周", 0.94, "慈祥温暖的老爷爷，语气缓慢从容、带着岁月沉淀的和蔼感娓娓道来"),
    "lin": ("晚风未读-林老师", 0.96, "温和沉稳的年轻女班主任，在教室里吐字清晰、亲切而略带条理地叮嘱学生"),
}

EXPRESSION_TO_EMOTION = {
    "calm": "温柔内敛的高中生，语气平静轻缓、带着细腻的呼吸停顿轻声说道",
    "smile": "温柔内敛的高中生，眉眼弯起、带着温暖真挚的笑意轻柔地说道",
    "shy": "害羞内向的高中生，声音轻缓略带不好意思和迟疑停顿，小心翼翼地轻声说",
    "flustered": "被突然说中心事的高中生，略微慌乱羞赧、语速微快带着一丝紧张和急促",
    "sad": "低落伤感的高中生，语速放缓、声音轻哑带着压抑的难过与轻轻叹息",
    "tear_smile": "眼眶微红、强忍着哽咽和感动，带着释然与深情的温柔笑意轻声说",
    "surprised": "微微一怔、语气轻扬带着意外与惊讶地开口",
    "confused": "略带疑惑与不解，语调微扬、轻声试探着询问",
    "serious": "神情认真诚恳、语气笃定而温柔，一字一句清晰郑重地说道",
    "laugh": "忍不住轻笑出声，语气明朗轻松、带着发自内心的愉悦笑意",
    "pout": "带着一点点小委屈和轻微赌气，语调柔软傲娇地小声嘟囔",
    "xm_grin": "阳光开朗的高中男生，兴冲冲地带着爽朗笑意和调侃热情说道",
    "xm_smug": "得意洋洋、带着促狭调侃和自满的笑意，语气轻快上扬地打趣道",
    "xm_shock": "非常惊讶、声音突然拔高、带着夸张和急切的语气脱口喊道",
    "xm_pout": "不服气地撇嘴抱怨，语气带着好朋友间的拌嘴和轻微委屈吐槽",
    "xm_soft": "收起平时的玩笑，难得认真温柔下来、语调放轻诚恳地安慰道",
    "xm_cry": "情绪激动、声音带着委屈的哭腔和抽噎，又急又难过地说道",
    "lin_calm": "温和沉稳的年轻女班主任，在教室讲台前自然停顿、亲切又略带严肃地叮嘱学生",
    "lin_smile": "温柔亲切的年轻女老师，带着鼓励与欣慰的笑意和蔼地说道",
    "zh_calm": "慈祥沉稳的暗房老爷爷，语速缓慢从容、声音温厚地慢慢说道",
    "zh_smile": "慈祥温暖的老爷爷，带着和蔼的笑意和长辈的关怀娓娓道来",
    "zh_reminisce": "眼神悠远的老爷爷，声音低缓温暖、带着怀念旧时光的淡淡感慨缓缓讲起",
    "zh_serious": "神情郑重的长者，语气沉稳恳切、一字一句认真嘱托",
}

SPEAKER_NAME_TO_ID = {
    "江屿": "jiangyu",
    "？？？": "jiangyu",
    "陈小满": "xiaoman",
    "老周": "zhou",
    "林老师": "lin",
}


def sanitize_text_for_voxcpm(raw: str) -> str:
    s = re.sub(r"\[[^\]]*\]", "", raw)
    s = re.sub(r"（[^）]*）", "", s)
    s = re.sub(r"\([^)]*\)", "", s)
    s = re.sub(r"[「」『』]", "", s)
    s = re.sub(r"^[…\.—\-\s“”\"']+", "", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def build_emotion_direction(speaker_id: str, skin: str, exp: str | None, raw_text: str) -> str:
    key = f"jiangyu_{skin}" if speaker_id == "jiangyu" else speaker_id
    default_emo = DEFAULT_EMOTIONS[key][2]
    base = EXPRESSION_TO_EMOTION.get(exp or "", default_emo)
    if speaker_id == "jiangyu" and "高中生" in base:
        base = base.replace("高中生", "高中少女" if skin == "B" else "高中少年", 1)

    extras = []
    if re.search(r"[哈哈|呵呵|噗]", raw_text) and "笑" not in base:
        extras.append("带着自然的轻笑")
    if "……" in raw_text and "停顿" not in base and "迟疑" not in base:
        extras.append("语调略带迟疑和停顿")
    if "？" in raw_text and "询问" not in base and "惊讶" not in base:
        extras.append("句尾略微上扬带着询问感")
    if ("！" in raw_text or "!" in raw_text) and speaker_id == "xiaoman" and "喊" not in base:
        extras.append("语气更加热烈有活力")

    return f"{base}，{'，'.join(extras)}" if extras else base


def cache_hash(voice: str, emotion: str, speed: float, text: str) -> str:
    payload = f"{VERSION}|voxcpm2|{voice}|{emotion}|{speed:.2f}|{text}"
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()[:20]


def render_voxcpm2(client: httpx.Client, profile_id: str, text: str, emotion: str) -> bytes:
    resp = client.post(
        "/generate",
        data={
            "text": text,
            "language": "Chinese",
            "profile_id": profile_id,
            "engine": "voxcpm2",
            "emotion": emotion,
            "num_step": "8",
            "guidance_scale": "2.0",
            "denoise": "false",
            "effect_preset": "raw",
        },
    )
    resp.raise_for_status()
    audio_id = resp.headers.get("x-audio-id")
    if audio_id:
        try:
            client.delete(f"/history/{audio_id}")
        except Exception:
            pass
    return resp.content


def collect_jobs(limit: int | None):
    jobs = []
    seen = set()
    for path in INK_FILES:
        pending_msg_tag = False
        exp_state = {}
        last_spk = "jiangyu"
        with open(path, encoding="utf-8") as f:
            for line in f:
                s = line.strip()
                if not s:
                    pending_msg_tag = False
                    continue
                if s.startswith("#"):
                    tag = s[1:].strip()
                    low = tag.lower()
                    if low.startswith("msg ") or low.startswith("msg:"):
                        pending_msg_tag = True
                    elif low.startswith("char:"):
                        cid = tag.split()[0].split(":")[1]
                        exp_state[cid] = (
                            "xm_grin" if cid == "xiaoman"
                            else "zh_calm" if cid == "zhou"
                            else "lin_calm" if cid == "lin"
                            else "calm"
                        )
                        last_spk = cid
                    elif low.startswith("exp:"):
                        parts = tag.split()
                        eid = parts[0].split(":")[1]
                        who = None
                        for p in parts[1:]:
                            if p.startswith("who:"):
                                who = p.split(":")[1]
                        if not who:
                            who = (
                                "xiaoman" if eid.startswith("xm_")
                                else "zhou" if eid.startswith("zh_")
                                else "lin" if eid.startswith("lin_")
                                else last_spk
                            )
                        exp_state[who] = eid
                    continue
                if s.startswith(("//", "=", "~", "*", "+", "-", "->")):
                    pending_msg_tag = False
                    continue
                if pending_msg_tag or "# msg " in s.lower() or "#msg:" in s.lower():
                    pending_msg_tag = False
                    continue

                s_clean = s.split("#")[0].strip()
                s_interp = (
                    s_clean.replace("{YOU_NAME}", "许念")
                    .replace("{JY_TA}", "他")
                    .replace("{YOU_TA}", "他")
                )
                if "{" in s_interp or "}" in s_interp:
                    continue
                m = re.match(r"^([^：:（）()]{1,8})[：:](.+)$", s_interp)
                if m:
                    sp = m.group(1).strip()
                    content = m.group(2).strip()
                    speaker_id = SPEAKER_NAME_TO_ID.get(sp)
                    if not speaker_id:
                        continue
                elif "换我先开口吧" in s_interp:
                    content = s_interp
                    speaker_id = "jiangyu"
                else:
                    continue

                tts_text = sanitize_text_for_voxcpm(content)
                if not tts_text:
                    continue
                skins = ["A", "B"] if speaker_id == "jiangyu" else ["A"]
                for skin in skins:
                    k = f"jiangyu_{skin}" if speaker_id == "jiangyu" else speaker_id
                    vname, spd, _ = DEFAULT_EMOTIONS[k]
                    emo = build_emotion_direction(speaker_id, skin, exp_state.get(speaker_id), content)
                    h = cache_hash(vname, emo, spd, tts_text)
                    if h not in seen:
                        seen.add(h)
                        jobs.append((h, vname, emo, tts_text))
                        if limit is not None and len(jobs) >= limit:
                            return jobs
    return jobs


def main():
    os.makedirs(CACHE_DIR, exist_ok=True)
    client = httpx.Client(base_url=BASE, timeout=240.0)
    profs = {p["name"]: p["id"] for p in client.get("/profiles").json()}

    # 1. Re-render 5 VoxCPM2 48kHz emotional audition WAVs
    auditions = [
        (
            "audition_jiangyu_a.wav",
            "晚风未读-江屿A",
            "温柔害羞的高中少年，眼眸柔和、带着淡淡的笑意与自然停顿轻声说道",
            "天台的晚风刚好，这一周，请多指教。",
        ),
        (
            "audition_jiangyu_b.wav",
            "晚风未读-江屿B",
            "温柔细腻的高中少女，带着一丝害羞与释然的温暖笑意轻声说道",
            "天台的晚风刚好，这一周，请多指教。",
        ),
        (
            "audition_xiaoman.wav",
            "晚风未读-陈小满",
            "阳光开朗的高中男生，兴冲冲地带着爽朗笑意和调侃热情喊道",
            "喂！你俩别光顾着发呆啊，放学去小卖部喝汽水不？",
        ),
        (
            "audition_zhou.wav",
            "晚风未读-老周",
            "慈祥温暖的暗房老爷爷，语气缓慢从容、带着怀旧笑意娓娓道来",
            "这卷旧胶片啊，等晚风停了再洗，光影才最稳当。",
        ),
        (
            "audition_lin.wav",
            "晚风未读-林老师",
            "温和沉稳的年轻女班主任，在教室讲台前自然停顿、亲切又略带严肃地叮嘱学生",
            "安静一下。期末考结束了，这五天是高二研学周，不是放假。",
        ),
    ]
    for fname, vname, emo, text in auditions:
        aud_path = os.path.join(VOICE_DIR, fname)
        if "--all" in sys.argv and os.path.exists(aud_path) and os.path.getsize(aud_path) > 256:
            continue
        t0 = time.time()
        wav = render_voxcpm2(client, profs[vname], text, emo)
        with open(aud_path, "wb") as f:
            f.write(wav)
        print(f"Audition {fname}: {len(wav)}B in {time.time()-t0:.1f}s", flush=True)

    # 2. Pre-cache opening NPC spoken lines (Prologue + Day 1 opening, or all with --all)
    all_mode = "--all" in sys.argv
    limit = None if all_mode else 12
    jobs = collect_jobs(limit)
    print(f"Pre-caching {len(jobs)} VoxCPM2 emotional dialogue clips (mode={'ALL' if all_mode else 'OPENING'})...", flush=True)

    done = 0
    skipped = 0
    failed = 0
    for idx, (h, voice, emo, text) in enumerate(jobs, 1):
        out_path = os.path.join(CACHE_DIR, f"{h}.wav")
        if os.path.exists(out_path) and os.path.getsize(out_path) > 256:
            skipped += 1
            continue
        t0 = time.time()
        ok = False
        for attempt in range(2):
            try:
                wav = render_voxcpm2(client, profs[voice], text, emo)
                with open(out_path, "wb") as f:
                    f.write(wav)
                done += 1
                ok = True
                print(f"  [{idx}/{len(jobs)}] {voice} ({len(wav)}B, {time.time()-t0:.1f}s): {text[:32]}", flush=True)
                break
            except Exception as e:
                print(f"  [{idx}/{len(jobs)}] retry {attempt+1} for {voice}: {e}", flush=True)
                time.sleep(2.0)
        if not ok:
            failed += 1

    print(f"Done! rendered={done}, skipped={skipped}, failed={failed}, total={len(jobs)}")


if __name__ == "__main__":
    main()
