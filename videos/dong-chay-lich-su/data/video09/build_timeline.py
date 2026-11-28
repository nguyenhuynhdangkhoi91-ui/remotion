# Dựng timeline video 9 cho Remotion: lời đọc (edge-tts, tạo bởi tts_build9.py) + kế hoạch hình (shots.py)
# usage: python3 build_timeline.py <tts_dir> <img_dir>   -> src/video09/timeline.json, build/video09/voice.wav, build/video09/phu_de.srt
import sys, os, json, copy, subprocess, re
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from shots import SHOTS
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
TTS, IMG = sys.argv[1], sys.argv[2]
FPS, SR = 30, 48000
CH_CARD, TITLE_CARD, OUTRO_CREDITS = 2.8, 5.0, 10.0
scenes_src = json.load(open(os.path.join(TTS, "scenes.json")))
lines = []
for gi, sc in enumerate(scenes_src):
    for li, l in enumerate(sc["lines"]):
        lines.append({**l, "chapter": sc["chapter"], "title": sc["title"], "group": gi, "last_in_group": li == len(sc["lines"]) - 1})
CHAPTERS = {"P1": ("Phần 1", "Một nửa phi đội B-52"), "P2": ("Phần 2", "Ba đêm đầu"), "P3": ("Phần 3", "Đổi cách đánh"), "P4": ("Phần 4", "Đêm 26/12"),
            "P5": ("Phần 5", "Một chiến dịch, hai bộ số"), "P6": ("Phần 6", "Vì sao không khuất phục được?"), "KẾT": ("Lời kết", "Sau mười hai ngày đêm")}
def gap(l):
    if l["last_in_group"]: return 0.75
    d = l["display"].rstrip()
    return 0.6 if d.endswith("?") else 0.42 if d[-1:] in ".!\"”" else 0.28
def has_img(k): return os.path.exists(os.path.join(ROOT, "public/video09/img", k + ".jpg"))
def resolve(v):
    if v.get("type") == "photo" and not has_img(v["img"]):
        print("thiếu ảnh", v["img"], "-> dùng", v["alt"]["type"]); return copy.deepcopy(v["alt"])
    if v.get("bg") and not has_img(v["bg"]): v = {**v, "bg": None}
    return v
t = 0.6
events = []  # (kind, start, end, payload)
voice = []
prev_ch = None
for i, l in enumerate(lines):
    if l["chapter"] != prev_ch and l["chapter"] in CHAPTERS:
        k, ttl = CHAPTERS[l["chapter"]]
        events.append(("card", t, t + CH_CARD, {"type": "chapter", "kicker": k, "title": ttl})); t += CH_CARD + 0.15
    prev_ch = l["chapter"]
    l["start"] = t; voice.append((l["audio"], t))
    t += l["dur"]; l["end"] = t; t += gap(l)
    if l["chapter"] == "HOOK" and i + 1 < len(lines) and lines[i + 1]["chapter"] != "HOOK":
        events.append(("card", t, t + TITLE_CARD, {"type": "maintitle"})); t += TITLE_CARD + 0.2
END_SPEECH = t
# cảnh hình theo SHOTS
shots = sorted(SHOTS)
scenes = []
for si, idx in enumerate(shots):
    v = SHOTS[idx]
    step_base = 0
    if isinstance(v, str) and v.startswith("cont"):
        v = copy.deepcopy(SHOTS[int(v[4:])]); step_base = 1; v["cont"] = True
    v = resolve(copy.deepcopy(v))
    nxt = shots[si + 1] if si + 1 < len(shots) else len(lines)
    ls = lines[idx:nxt]
    start = ls[0]["start"] - 0.25
    scenes.append({"start": start, "lines": ls, "visual": v, "stepBase": step_base, "idx": idx})
# nối liền các cảnh, chèn thẻ chương / tựa đề vào giữa
out_scenes = []
cards = [e for e in events if e[0] == "card"]
items = [("shot", s["start"], s) for s in scenes] + [("card", c[1], c) for c in cards]
items.sort(key=lambda x: x[1])
for j, (kind, st, obj) in enumerate(items):
    en = items[j + 1][1] if j + 1 < len(items) else END_SPEECH + 0.5
    f0, f1 = round(st * FPS), round(en * FPS)
    if kind == "card":
        out_scenes.append({"id": f"c{j:03d}", "from": f0, "duration": f1 - f0, "visual": obj[3], "marks": [0]})
    else:
        marks = [max(0, round(l["start"] * FPS) - f0) for l in obj["lines"]]
        vis = obj["visual"]; vis["stepBase"] = obj["stepBase"]
        out_scenes.append({"id": f"s{obj['idx']:03d}", "from": f0, "duration": f1 - f0, "visual": vis, "marks": marks})
end_f = out_scenes[-1]["from"] + out_scenes[-1]["duration"]
out_scenes.append({"id": "credits", "from": end_f, "duration": round(OUTRO_CREDITS * FPS), "visual": {"type": "credits"}, "marks": [0]})
total_f = end_f + round(OUTRO_CREDITS * FPS)
# phụ đề + nhãn
def split_sub(text, maxchars=78):
    if len(text) <= maxchars: return [text]
    best = None
    for i, ch in enumerate(text):
        if ch in ",.;:" and 20 < i < len(text) - 15:
            sc = abs(i - len(text) / 2)
            if best is None or sc < best[0]: best = (sc, i)
    if best is None:
        w = text.split(); h = len(w) // 2; a, b = " ".join(w[:h]), " ".join(w[h:])
    else: a, b = text[:best[1] + 1].strip(), text[best[1] + 1:].strip()
    return split_sub(a, maxchars) + split_sub(b, maxchars)
subs, badges, srt = [], [], []
BADGE = {"Dữ kiện:": ("DỮ KIỆN", "#2e8b57"), "Tranh luận:": ("TRANH LUẬN", "#cd7828"), "Suy luận:": ("SUY LUẬN", "#3c6ebe")}
for l in lines:
    ch = split_sub(l["display"]); tot = sum(len(c) for c in ch); cs = l["start"]
    for c in ch:
        ce = cs + l["dur"] * len(c) / tot
        subs.append({"from": round(cs * FPS), "to": round(ce * FPS), "text": c}); srt.append((cs, ce, c)); cs = ce
    for pre, (txt, col) in BADGE.items():
        if l["display"].startswith(pre): badges.append({"from": round(l["start"] * FPS), "to": round((l["end"] + 0.3) * FPS), "text": txt, "color": col})
# chương cho mô tả YouTube
chap_times = []
prev = None
for l in lines:
    if l["chapter"] != prev: chap_times.append((l["chapter"], l["start"])); prev = l["chapter"]
tl = {"fps": FPS, "durationInFrames": total_f, "scenes": out_scenes, "subs": subs, "badges": badges}
json.dump(tl, open(os.path.join(ROOT, "src/video09/timeline.json"), "w"), ensure_ascii=False)
B = os.path.join(ROOT, "build/video09"); os.makedirs(B, exist_ok=True)
def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"
with open(os.path.join(B, "phu_de.srt"), "w") as f:
    for k, (a, b, c) in enumerate(srt, 1): f.write(f"{k}\n{ts(a)} --> {ts(b)}\n{c}\n\n")
json.dump({"chapters": chap_times, "duration": total_f / FPS, "speech_end": END_SPEECH}, open(os.path.join(B, "chapters.json"), "w"), ensure_ascii=False)
# giọng đọc
if "--novoice" not in sys.argv:
    buf = np.zeros(int(total_f / FPS * SR) + SR, np.float32)
    for p, st in voice:
        a = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]), np.float32)
        i0 = int(st * SR); buf[i0:i0 + len(a)] += a[:len(buf) - i0]
    import wave
    pcm = (np.clip(buf, -1, 1) * 32767).astype(np.int16)
    with wave.open(os.path.join(B, "voice.wav"), "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("frames", total_f, "sec", round(total_f / FPS, 1), "scenes", len(out_scenes))
# sự kiện âm thanh cho bộ trộn (mix_audio9.py): lời đọc, nhạc theo chương, hiệu ứng
ev = []
for l in lines:
    ev.append({"type": "voice", "path": l["audio"], "t": l["start"]})
    if "còi báo động" in l["display"]: ev.append({"type": "sfx", "name": "siren", "t": max(0, l["start"] - 0.8), "gain": 0.45})
    if "bom rơi" in l["display"]: ev.append({"type": "sfx", "name": "boom", "t": l["start"] + l["dur"] * 0.6, "gain": 0.7})
for c in cards:
    ev.append({"type": "sfx", "name": "whoosh", "t": c[1] - 0.3, "gain": 0.5})
    ev.append({"type": "sfx", "name": "boom", "t": c[1] + 0.1, "gain": 0.8 if c[3]["type"] == "maintitle" else 0.45})
chs = [[n, t] for n, t in chap_times]
for i, (n, t0) in enumerate(chs):  # nhạc chương bắt đầu từ thẻ chương nếu có
    for c in cards:
        if abs(c[2] + 0.15 - t0) < 0.05: chs[i][1] = c[1]
chs.append(["END", total_f / FPS])
json.dump({"duration": total_f / FPS, "chapters": chs, "events": ev}, open(os.path.join(B, "events.json"), "w"), ensure_ascii=False)
