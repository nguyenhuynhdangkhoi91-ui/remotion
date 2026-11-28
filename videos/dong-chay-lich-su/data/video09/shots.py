# Kế hoạch hình cho video 9: chỉ số câu (theo thứ tự trong script_video9.txt) -> cảnh.
# Câu không có trong SHOTS nối tiếp cảnh trước; cảnh nhận "marks" (khung hình bắt đầu từng câu) để hiện dần theo lời đọc.
# Mọi con số lấy từ kịch bản / claim ledger video 9; vị trí trên bản đồ là xấp xỉ.
HANOI = (105.852, 21.028)
HAIPHONG = (106.68, 20.86)
VINH = (105.69, 18.68)
GUAM = (144.80, 13.58)
UTAPAO = (101.00, 12.68)
DBP = (103.02, 21.39)
KEP, PHUCYEN, HOALAC, YENVIEN = (106.39, 21.39), (105.807, 21.221), (105.505, 21.03), (105.915, 21.083)
KINHNO, GIALAM = (105.840, 21.140), (105.886, 21.040)
BACHMAI_HOSP, BACHMAI_AF = (105.8410, 21.0013), (105.8315, 21.0035)
KHAMTHIEN, HUUTIEP = (105.8360, 21.0190), (105.8170, 21.0405)

def pt(at, ll, label, icon="city", c="gold", sub=None):
    return {"k": "pt", "at": at, "lon": ll[0], "lat": ll[1], "label": label, "icon": icon, "c": c, "sub": sub}

def photo(img, caption, tag, kb="in", focus=(0.5, 0.5), alt=None):
    return {"type": "photo", "img": img, "caption": caption, "tag": tag, "kb": kb, "focus": list(focus), "alt": alt}

B52_ALT = {"type": "b52", "mode": "hero", "title": "B-52 Stratofortress", "sub": "Máy bay ném bom chiến lược tầm xa của Không quân Mỹ"}

NIGHTS_US = {"18": 3, "19": 0, "20": 6, "21": 2, "22": 0, "23": 0, "24": 0, "26": 2, "27": 2, "28": 0, "29": 0}
NIGHTS_VN = {"18": 3, "19": 1, "20": 7}

def nights(step_show, title, highlight, vn=True, plan3=False, note=None, total=False):
    return {"type": "nights", "title": title, "us": NIGHTS_US, "vn": NIGHTS_VN if vn else {}, "show": step_show, "highlight": highlight,
            "plan3": plan3, "note": note, "total": total,
            "source": "Phía Mỹ: Air & Space Forces Magazine (Boyne), Wikipedia · Phía Việt Nam: báo Nhân Dân, VOV"}

SHOTS = {
 # ───────── HOOK
 0: {"type": "map", "view": "hanoi", "night": True, "title": "HÀ NỘI", "sub": "Tối 18/12/1972",
     "cam": [[0, 105.848, 21.040, 0.72]], "drift": [105.850, 21.030, 0.86],
     "layers": [{"k": "siren", "at": 0, "lon": HANOI[0], "lat": HANOI[1]}, pt(0, HANOI, "Hà Nội", "city", "gold")]},
 1: photo("b52d_55_0100_lb2", "B-52D thả bom; chiếc này bay trận cuối ngày 29/12/1972", "B-52", "in", (0.45, 0.5), B52_ALT),
 2: {"type": "count", "title": "18 – 29/12/1972", "items": [{"v": 12, "label": "ngày đêm", "c": "gold"}, {"v": 700, "pre": "hơn ", "label": "lần xuất kích của B-52", "c": "us"}],
     "source": "Wikipedia, dẫn Tilford (729 lần hoàn thành)"},
 3: {"type": "versus", "title": "Bao nhiêu B-52 bị bắn rơi?", "rows": [{"label": "B-52 bị bắn rơi", "vn": 34, "us": 15}],
     "source": "Phía Việt Nam: Pribbenow dẫn, VOV · Phía Mỹ: Boyne, Michel (Wikipedia mục đầu ghi 16)", "steps": [0, 0]},
 5: {"type": "treaty", "mode": "hook", "title": "Hai văn bản gần như giống nhau",
     "cols": [{"h": "Dự thảo", "d": "10/1972"}, {"h": "Hiệp định Paris", "d": "27/1/1973"}],
     "source": "Wikipedia, dẫn Lipsman & Weiss; Langguth"},
 6: photo("b52d_tha_bom_52_669", "B-52D số hiệu 52-669 thả bom ở Việt Nam", "Câu hỏi", "in", (0.5, 0.45), {"type": "bigq", "big": "?", "title": "Những trận bom ấy đổi được gì?"}),
 # ───────── BỐI CẢNH
 7: {"type": "timeline", "title": "Từ bàn đàm phán đến Linebacker II", "range": ["1972-10-01", "1973-02-05"],
     "events": [
        {"d": "1972-10-08", "t": "Paris: vòng gặp mới,\nđi đến bản dự thảo", "c": "gold", "at": 1},
        {"d": "1972-10-26", "t": "Kissinger: “hòa bình\nđã trong tầm tay”", "c": "gold", "at": 2},
        {"d": "1972-11-20", "t": "Mỹ mang thêm\nyêu cầu sửa", "c": "us", "at": 3},
        {"d": "1972-12-16", "t": "Đàm phán\nđổ vỡ", "c": "vn", "at": 4},
        {"d": "1972-12-18", "t": "B-52 cất cánh", "c": "vn", "at": 5},
        {"d": "1973-01-03", "t": "Quốc hội Mỹ\nkhóa mới họp", "c": "us", "at": 6},
        {"d": "1973-01-27", "t": "Ký Hiệp định\nParis", "c": "gold", "at": 7}],
     "stepmap": [0, 1]},
 9: {"type": "treaty", "mode": "draft", "title": "Dự thảo tháng 10/1972",
     "items": [{"t": "Ngừng bắn", "s": "ok"}, {"t": "Mỹ rút hết quân", "s": "ok"}, {"t": "Trao trả tù binh", "s": "ok"}, {"t": "Quân đội các bên giữ nguyên vị trí", "s": "ok"}],
     "source": "Wikipedia, dẫn Lipsman & Weiss"},
 10: {"type": "quote", "text": "Hòa bình đã trong tầm tay.", "who": "Henry Kissinger, họp báo 26/10/1972", "src": "“Peace is at hand”"},
 11: {"type": "count", "title": "Yêu cầu sửa bản dự thảo", "items": [{"v": 129, "label": "chỗ sửa · Sài Gòn (Nguyễn Văn Thiệu)", "c": "gold", "at": 0},
                                                                   {"v": 44, "pre": "+", "label": "yêu cầu · chính quyền Nixon, 20/11", "c": "us", "at": 1}],
      "source": "Wikipedia, dẫn Lipsman & Weiss; Karnow"},
 13: {"type": "treaty", "mode": "demands", "title": "Yêu cầu thêm của Mỹ, 20/11/1972",
      "items": [{"t": "Khu phi quân sự thành biên giới quốc tế", "s": "new"}, {"t": "Quân miền Bắc rút một phần khỏi miền Nam", "s": "new"}],
      "stamp": {"at": 1, "t": "KHÔNG CHẤP NHẬN", "sub": "Đàm phán đổ vỡ 16/12/1972"}, "source": "Wikipedia, dẫn Lipsman & Weiss"},
 15: {"type": "timeline", "title": "Nixon chạy đua với thời gian", "range": ["1972-12-10", "1973-01-08"], "countdown": ["1972-12-16", "1973-01-03"],
      "events": [{"d": "1972-12-16", "t": "Đàm phán\nđổ vỡ", "c": "vn", "at": 0}, {"d": "1973-01-03", "t": "Quốc hội Mỹ khóa mới họp:\ncó thể cắt chiến tranh bằng luật", "c": "us", "at": 1}],
      "stepmap": [0, 1]},
 17: {"type": "clock", "mode": "countdown", "hours": 72, "title": "TỐI HẬU THƯ", "sub": "Hà Nội phải quay lại bàn đàm phán trong 72 giờ"},
 18: photo("andersen_b52d_cat_15_12", "B-52D chờ cất cánh ở căn cứ Andersen, Guam, 12/1972", "Linebacker II", "right", (0.5, 0.5),
           {"type": "map", "view": "region", "title": "TỐI 18/12/1972", "sub": "B-52 cất cánh từ Guam và U-Tapao · sơ đồ minh họa", "cam": [[0, 124.0, 16.2, 0.7]],
            "layers": [pt(0, HANOI, "Hà Nội", "city", "vn"), pt(0, GUAM, "Andersen · Guam", "base", "us"), pt(0, UTAPAO, "U-Tapao", "base", "us"),
                       {"k": "stream", "at": 0, "a": GUAM, "b": HANOI, "n": 24, "c": "us", "bend": 0.12, "nocount": True},
                       {"k": "stream", "at": 0, "a": UTAPAO, "b": HANOI, "n": 12, "c": "us", "bend": 0.25, "nocount": True}]}),
 # ───────── P1
 19: {"type": "fleet", "total": 207, "split": [153, 54], "labels": ["Andersen, Guam", "U-Tapao, Thái Lan"],
      "note": "≈ một nửa phi đội máy bay ném bom có người lái của Không quân Mỹ", "source": "Wikipedia, dẫn Tilford"},
 22: {"type": "map", "view": "region", "title": "HAI ĐƯỜNG BAY CỦA B-52", "sub": "Khoảng cách đường chim bay (tự tính)",
      "cam": [[0, 124.0, 16.2, 0.7]],
      "layers": [pt(0, HANOI, "Hà Nội", "city", "vn"), pt(0, GUAM, "Andersen · Guam", "base", "us"), pt(0, UTAPAO, "U-Tapao · Thái Lan", "base", "us"),
                 {"k": "route", "at": 0, "a": GUAM, "b": HANOI, "c": "us", "km": 4220, "bend": 0.12},
                 {"k": "route", "at": 0, "a": UTAPAO, "b": HANOI, "c": "us", "km": 1062, "bend": 0.25, "delay": 0.45}]},
 23: {"type": "b52", "mode": "crew", "title": "Mất một chiếc là mất hẳn", "sub": "Dây chuyền sản xuất B-52 khi ấy đã đóng", "source": "Wikipedia, dẫn Michel"},
 25: photo("andersen_briefing_lb2", "Tổ bay B-52 ở Guam nghe phổ biến nhiệm vụ Linebacker II", "Bộ Tư lệnh Không quân Chiến lược", "in", (0.5, 0.45),
           {"type": "b52", "mode": "hero", "title": "Bộ Tư lệnh Không quân Chiến lược (SAC)", "sub": "Lúc đầu đã có người ngần ngại"}),
 26: {"type": "count", "title": "Trước tháng 11/1972", "items": [{"v": 0, "label": "B-52 bị hỏa lực đối phương phá hủy", "c": "us"}], "source": "Theo Không quân Mỹ"},
 27: {"type": "map", "view": "north", "title": "MIỀN BẮC VIỆT NAM", "sub": "Vị trí xấp xỉ",
      "cam": [[0, 105.9, 19.2, 1.15], [1, 105.85, 20.9, 1.05]],
      "layers": [pt(0, VINH, "Vinh", "boom", "vn", "22/11/1972: B-52 đầu tiên bị tên lửa bắn trúng"), pt(0, HANOI, "Hà Nội", "city", "gold"),
                 pt(0, HAIPHONG, "Hải Phòng", "city", "gold"), {"k": "sams", "at": 1, "pts": [[105.75, 21.12], [105.98, 21.05], [105.80, 20.93], [106.02, 21.18], [105.66, 21.0]], "r": 30}]},
 29: {"type": "redbook", "title": "“Sách đỏ”", "sub": "Tài liệu nghiên cứu cách đánh B-52 (theo báo Nhân Dân)",
      "stamp": {"at": 1, "t": "ĐÃ DUYỆT", "d": "24/11/1972", "who": "Đại tướng Võ Nguyên Giáp phê duyệt kế hoạch"}},
 31: {"type": "map", "view": "north", "title": "LỆNH SƠ TÁN · 18/12/1972", "sub": "Văn phòng Chính phủ yêu cầu sơ tán dân",
      "cam": [[0, 106.2, 21.0, 1.25]], "layers": [pt(0, HANOI, "Hà Nội", "city", "gold"), pt(0, HAIPHONG, "Hải Phòng", "city", "gold"),
      {"k": "evac", "at": 0, "lon": HANOI[0], "lat": HANOI[1]}, {"k": "evac", "at": 0, "lon": HAIPHONG[0], "lat": HAIPHONG[1]}]},
 32: photo("sa2_kep_1965_70", "Tên lửa SA-2 (SAM-2) trên sân bay Kép, khoảng 1965–1970", "SAM-2 · Liên Xô", "in", (0.5, 0.5),
           {"type": "sam", "title": "Tên lửa SAM-2 (S-75)", "sub": "Do Liên Xô sản xuất · có từ cuối thập niên 1950"}),
 # ───────── P2
 33: {"type": "clock", "mode": "time", "time": "19:25", "title": "TỐI 18/12/1972", "sub": "Những trận đầu bắt đầu (theo báo Nhân Dân)"},
 34: {"type": "count", "title": "Đêm 18/12/1972", "items": [{"v": 129, "label": "B-52 cất cánh", "c": "us"}], "sub": "87 từ Guam · 42 từ U-Tapao", "source": "Wikipedia, dẫn McCarthy & Allison"},
 35: {"type": "map", "view": "north", "title": "MỤC TIÊU ĐÊM ĐẦU", "sub": "Vị trí xấp xỉ",
      "cam": [[0, 105.95, 21.18, 2.6]],
      "layers": [pt(0, HANOI, "Hà Nội", "city", "gold"), pt(0, KEP, "Sân bay Kép", "target", "us"), pt(0, PHUCYEN, "Sân bay Phúc Yên", "target", "us"),
                 pt(0, HOALAC, "Sân bay Hòa Lạc", "target", "us"), pt(0, YENVIEN, "Kho Yên Viên", "target", "us")], "seq": True},
 36: nights(1, "B-52 bị bắn rơi từng đêm", ["18"]),
 37: {"type": "split", "title": "Một chiếc MiG-21, hai lời kể", "left": {"h": "Phía Mỹ", "c": "us", "t": "Xạ thủ đuôi B-52 Samuel Turner bắn rơi một MiG-21"},
      "right": {"h": "Phía Việt Nam", "c": "vn", "t": "Không xác nhận chi tiết này"}, "badge": "TRANH LUẬN"},
 38: nights(2, "B-52 bị bắn rơi từng đêm", ["19"]),
 39: nights(3, "B-52 bị bắn rơi từng đêm", ["20"], note="Có nguồn Mỹ ghi 7"),
 42: {"type": "map", "view": "hanoi", "night": True, "title": "BA ĐÊM ĐẦU · 18–20/12", "sub": "Theo các nguồn Mỹ · sơ đồ minh họa",
      "cam": [[0, 105.80, 21.10, 0.62], [2, 105.80, 21.07, 0.75], [3, 105.78, 21.06, 0.8]],
      "layers": [pt(0, HANOI, "Hà Nội", "city", "gold"), {"k": "tactic1", "at": 0}, {"k": "ptt", "at": 2}, {"k": "sams", "at": 4, "pts": [[105.70, 21.05], [105.76, 21.00], [105.66, 21.12]], "r": 6, "fire": True}]},
 45: {"type": "quote", "text": "Vòng quay sau mục tiêu là điểm giết chóc.", "who": "Tướng Glenn Sullivan, chỉ huy Sư đoàn 17 ở U-Tapao", "src": "thư riêng · theo Harder, HistoryNet"},
 46: {"type": "map", "view": "hanoi", "night": True, "title": "MỘT ĐƯỜNG BAY LẶP LẠI", "sub": "Sơ đồ minh họa", "badge": "SUY LUẬN",
      "cam": [[0, 105.77, 21.07, 0.78]],
      "layers": [pt(0, HANOI, "Hà Nội", "city", "gold"), {"k": "tactic1", "at": 0, "fast": True}, {"k": "ptt", "at": 0},
                 {"k": "sams", "at": 0, "pts": [[105.70, 21.05], [105.76, 21.00], [105.66, 21.12]], "r": 6, "fire": True}]},
 # ───────── P3
 47: nights(4, "Kế hoạch ban đầu: ba đêm", [], plan3=True),
 48: {"type": "versus", "mode": "scale", "title": "Mỹ giảm quy mô", "rows": [{"label": "Đêm 18/12", "us": 129}, {"label": "Mỗi đợt, đêm 21–24/12", "us": 30, "pre": "≈ "}],
      "sub": "Chỉ dùng B-52 từ Thái Lan, có thiết bị gây nhiễu mạnh hơn", "source": "Wikipedia, dẫn McCarthy & Allison"},
 49: nights(5, "B-52 bị bắn rơi từng đêm", ["21"], vn=False),
 50: {"type": "map", "view": "hanoi", "title": "RẠNG SÁNG 22/12/1972", "sub": "Bệnh viện Bạch Mai · vị trí xấp xỉ",
      "cam": [[0, 105.838, 21.006, 2.4], [1, 105.836, 21.003, 3.2]],
      "layers": [pt(0, HANOI, "Trung tâm Hà Nội", "city", "gold"), pt(0, BACHMAI_HOSP, "Bệnh viện Bạch Mai", "cross", "vn"),
                 pt(1, BACHMAI_AF, "Sân bay Bạch Mai", "target", "us"), {"k": "ruler", "at": 1, "a": BACHMAI_AF, "b": BACHMAI_HOSP, "label": "≈ 1 km"}]},
 51: {"type": "count", "title": "Bệnh viện Bạch Mai, 22/12/1972", "items": [{"v": 28, "label": "y bác sĩ, dược sĩ thiệt mạng", "c": "vn"}, {"v": 22, "label": "người bị thương", "c": "gold"}],
      "source": "Wikipedia, dẫn VnExpress", "solemn": True},
 52: "cont50",
 53: {"type": "clock", "mode": "pause", "hours": 36, "title": "TẠM NGỪNG DỊP GIÁNG SINH", "sub": "Các nhà hoạch định Mỹ viết lại toàn bộ cách đánh"},
 # ───────── P4
 54: {"type": "count", "title": "Tối 26/12/1972", "items": [{"v": 120, "label": "B-52 tham gia", "c": "us"}], "source": "Wikipedia, dẫn McCarthy & Allison"},
 55: {"type": "map", "view": "region", "title": "78 CHIẾC TỪ GUAM", "sub": "Cất cánh trong một khung giờ · lần xuất kích chiến đấu lớn nhất lịch sử SAC",
      "cam": [[0, 124.0, 16.2, 0.7]], "layers": [pt(0, GUAM, "Andersen · Guam", "base", "us"), pt(0, HANOI, "Hà Nội", "city", "vn"),
      {"k": "stream", "at": 0, "a": GUAM, "b": HANOI, "n": 78, "c": "us", "bend": 0.12}]},
 56: {"type": "map", "view": "hanoi", "night": True, "title": "ĐÊM 26/12", "sub": "Nhiều hướng, nhiều độ cao · sơ đồ minh họa",
      "cam": [[0, 105.85, 21.05, 0.62]], "layers": [pt(0, HANOI, "Hà Nội", "city", "gold"), {"k": "tactic2", "at": 0}, {"k": "clock15", "at": 1}]},
 58: nights(6, "B-52 bị bắn rơi từng đêm", ["26"], vn=False, note="Phía Việt Nam ghi con số cao hơn nhiều"),
 59: {"type": "map", "view": "hanoi", "night": True, "title": "PHỐ KHÂM THIÊN", "sub": "22 giờ 47, đêm 26/12/1972 · vị trí xấp xỉ",
      "cam": [[0, 105.840, 21.022, 2.6]], "layers": [pt(0, HANOI, "Hồ Hoàn Kiếm", "city", "gold"), pt(0, KHAMTHIEN, "Khâm Thiên", "boom", "vn", "22:47")]},
 60: {"type": "versus", "mode": "sources", "title": "Phố Khâm Thiên, 26/12/1972", "rows": [
        {"label": "Người chết · sách NXB Quân đội Nhân dân", "vn": 278, "note": "trong đó 55 trẻ em"},
        {"label": "Người chết · báo Nhân Dân, VOV", "vn": 287},
        {"label": "Người bị thương", "vn": 290, "pre": "≈ "}], "steps": [0, 1, 1], "solemn": True, "source": "Wikipedia dẫn sách NXB QĐND; báo Nhân Dân; VOV"},
 62: {"type": "memorial", "title": "51 Khâm Thiên", "sub": "Đài tưởng niệm: tượng người mẹ bế đứa con đã mất"},
 63: {"type": "map", "view": "hanoi", "night": True, "title": "ĐÊM 27/12/1972", "sub": "Hồ Hữu Tiệp, làng hoa Ngọc Hà · vị trí xấp xỉ",
      "cam": [[0, 105.822, 21.045, 2.8]], "layers": [pt(0, HUUTIEP, "Hồ Hữu Tiệp", "crash", "vn", "Xác B-52 vẫn nằm giữa lòng hồ")]},
 65: {"type": "split", "title": "Không chiến: còn tranh luận", "badge": "TRANH LUẬN",
      "left": {"h": "Phía Việt Nam", "c": "vn", "t": "27/12: Phạm Tuân lái MiG-21 bắn rơi một B-52\n28/12: Vũ Xuân Thiều hy sinh khi lao máy bay vào B-52", "lines": True},
      "right": {"h": "Phía Mỹ", "c": "us", "t": "Không ghi nhận B-52 nào bị MiG bắn rơi\nTổn thất đêm 27/12 quy cho tên lửa", "at": 2}},
 68: nights(7, "Hai đêm cuối", ["28", "29"], vn=False),
 # ───────── P5
 69: {"type": "bigq", "big": "?", "title": "Bao nhiêu B-52 bị bắn rơi?"},
 70: {"type": "versus", "title": "Một chiến dịch, hai bộ số", "rows": [{"label": "B-52", "vn": 34, "us": 15, "usNote": "có chỗ ghi 16"}, {"label": "Máy bay các loại", "vn": 81, "us": 27, "usNote": "15 B-52 + 12 máy bay chiến thuật"}],
      "sideSteps": {"vn": 0, "us": 1}, "source": "Phía Việt Nam: Pribbenow dẫn (Wikipedia) · Phía Mỹ: Boyne, Michel"},
 72: {"type": "iconsplit", "total": 15, "groups": [{"n": 10, "label": "rơi tại miền Bắc", "c": "vn"}, {"n": 5, "label": "gắng bay sang Lào hoặc Thái Lan rồi mới rơi", "c": "gold"}],
      "title": "15 B-52 theo Marshall Michel", "source": "Michel (2002), dựa trên hồ sơ nhiệm vụ"},
 73: photo("b52_da_nang_hu", "Một chiếc B-52 hư hại phải hạ cánh ở Đà Nẵng, 4/1972 (trước Linebacker II)", "Hư hại nhưng về được", "in", (0.5, 0.5),
           {"type": "b52", "mode": "damaged", "title": "Hư hại nặng", "sub": "nhưng vẫn về được căn cứ"}),
 74: {"type": "ledger", "title": "Hai cách đếm", "badge": "SUY LUẬN"},
 77: {"type": "map", "view": "hanoi", "night": True, "title": "NHIỀU TRẬN ĐỊA, MỘT MỤC TIÊU", "sub": "Sơ đồ minh họa", "badge": "SUY LUẬN",
      "cam": [[0, 105.84, 21.06, 1.1]], "layers": [{"k": "crossfire", "at": 0, "lon": 105.845, "lat": 21.075}]},
 78: {"type": "versus", "title": "Cả hai phía đều có lý do", "rows": [{"label": "B-52 bị bắn rơi", "vn": 34, "us": 15}], "tilt": True, "source": "Mỗi con số đều cần chữ “theo”"},
 79: {"type": "versus", "mode": "sources", "title": "Số tên lửa SAM-2 phóng ra", "rows": [{"label": "Wikipedia dẫn", "vn": 266, "c": "gold"}, {"label": "Walter Boyne", "vn": 1240, "pre": "≈ ", "c": "gold"}],
      "steps": [0, 0], "source": "Wikipedia; Air & Space Forces Magazine (Boyne)"},
 80: {"type": "word", "big": "THEO …", "small": "Mỗi con số trong video đều đi kèm nguồn"},
 81: {"type": "count", "title": "Dân thường thiệt mạng", "items": [{"v": 1624, "pre": "ít nhất ", "label": "nguồn chính thức Việt Nam (Wikipedia dẫn)", "c": "vn", "at": 0},
                                                              {"v": 2368, "label": "sách NXB Quân đội Nhân dân", "c": "vn", "at": 1}], "solemn": True, "stepOffset": 1},
 # ───────── P6
 84: {"type": "bigq", "big": "", "title": "Vì sao B-52 không khuất phục được Hà Nội?"},
 85: {"type": "map", "view": "north", "title": "LÝ LẼ PHÍA MỸ", "sub": "Vị trí xấp xỉ",
      "cam": [[0, 105.8, 20.6, 0.95]],
      "layers": [pt(0, HANOI, "Hà Nội", "city", "gold", "26/12: báo sẵn sàng nối lại đàm phán kỹ thuật"), {"k": "lat", "at": 0, "lat": 20.0, "label": "Vĩ tuyến 20 · 30/12: Nixon ngừng ném bom phía bắc", "delay": 0.5}]},
 86: {"type": "split", "title": "Tên lửa gần cạn?", "left": {"h": "Một số tác giả Mỹ", "c": "us", "t": "Cuối chiến dịch, lực lượng tên lửa gần cạn đạn"},
      "right": {"h": "Nhà sử học Herman Gilster", "c": "gold", "t": "Tổn thất giảm chủ yếu vì Mỹ đổi chiến thuật sau đêm thứ ba", "at": 1}},
 88: {"type": "reasons", "active": 0},
 89: {"type": "treaty", "mode": "compare", "title": "Văn bản ký tháng 1/1973",
      "rows": [{"t": "Ngừng bắn, Mỹ rút quân, trao trả tù binh", "oct": "ok", "nov": "", "jan": "ok"},
               {"t": "Khu phi quân sự là biên giới quốc tế", "oct": "", "nov": "new", "jan": "no", "j": "Vẫn là ranh giới quân sự tạm thời như Genève 1954", "at": 1},
               {"t": "Quân miền Bắc rút khỏi miền Nam", "oct": "", "nov": "new", "jan": "no", "j": "Không có điều khoản · chỉ một thỏa thuận miệng rút tượng trưng", "at": 2}],
      "source": "Wikipedia, dẫn Lipsman & Weiss"},
 92: {"type": "quote", "text": "Vô ích: hiệp định cuối cùng về cơ bản giống bản tháng 10.", "who": "A. J. Langguth, nhà sử học Mỹ", "src": "ý chính, theo Wikipedia"},
 93: {"type": "quote", "text": "Chúng ta ném bom họ để họ chấp nhận những nhượng bộ của chính chúng ta.", "who": "John Negroponte, trợ lý của Kissinger", "src": "phim tài liệu, 2017"},
 94: {"type": "reasons", "active": 1},
 95: {"type": "versus", "mode": "scale", "title": "Cái giá theo chính số liệu Mỹ", "rows": [{"label": "Trước 11/1972", "us": 0}, {"label": "18–29/12/1972", "us": 15}],
      "sub": "B-52 bị hỏa lực đối phương phá hủy / bắn rơi", "source": "Không quân Mỹ; Boyne, Michel"},
 96: {"type": "b52", "mode": "crew", "title": "Không còn sản xuất", "sub": "Mỗi chiếc mất là một tổn thất không bù được", "quick": True},
 97: {"type": "reasons", "active": 2, "items": ["Tài liệu nghiên cứu B-52", "Kế hoạch duyệt 24/11/1972", "Lệnh sơ tán 18/12", "Đoán ra đường bay lặp lại"]},
 98: {"type": "split", "title": "Một góc nhìn khác", "left": {"h": "Pierre Asselin", "c": "gold", "t": "Chiến dịch gây thiệt hại nặng: một lý do Hà Nội đồng ý quay lại bàn", "at": 1},
      "right": {"h": "Một số nhà nghiên cứu", "c": "us", "t": "Mục tiêu thật của Nixon: trấn an Sài Gòn rằng Mỹ sẵn sàng dùng sức mạnh", "at": 2}},
 101: {"type": "goals", "badge": "SUY LUẬN", "items": [{"t": "Đưa Hà Nội trở lại bàn đàm phán", "s": "ok"}, {"t": "Buộc Hà Nội nhượng bộ những điều cốt lõi", "s": "no"}]},
 102: {"type": "word", "big": "ĐIỆN BIÊN PHỦ\nTRÊN KHÔNG", "small": "Hà Nội · 18–29/12/1972"},
 # ───────── KẾT
 103: photo("paris_ky_hiep_dinh_pd_1", "Lễ ký Hiệp định Paris, 27/1/1973", "Paris · 27/1/1973", "in", (0.5, 0.45),
            {"type": "treaty", "mode": "signed", "title": "Hiệp định Paris", "cols": [{"h": "Ký kết", "d": "27/1/1973"}]}),
 104: {"type": "count", "title": "Trong 60 ngày sau lễ ký", "items": [{"v": 591, "label": "tù binh Mỹ được trả tự do", "c": "us"}], "source": "Air & Space Forces Magazine", "bg": "pow_gia_lam_cho"},
 105: {"type": "timeline", "title": "Hơn hai năm sau", "range": ["1972-12-01", "1975-06-30"], "events": [
        {"d": "1972-12-18", "t": "Linebacker II", "c": "vn", "at": 0}, {"d": "1973-01-27", "t": "Hiệp định Paris", "c": "gold", "at": 0}, {"d": "1975-04-30", "t": "Chiến tranh\nkết thúc", "c": "vn", "at": 0}],
      "stepmap": [0], "fast": True},
 106: {"type": "map", "view": "north", "title": "18 NĂM TRƯỚC ĐÓ", "sub": "Điện Biên Phủ, 1954 · Hội nghị Genève",
       "cam": [[0, 105.0, 21.0, 0.9]], "drift": [103.9, 21.2, 1.05], "layers": [pt(0, HANOI, "Hà Nội", "city", "gold"), pt(0, DBP, "Điện Biên Phủ · 1954", "star", "vn")]},
 107: {"type": "outro"},
}
