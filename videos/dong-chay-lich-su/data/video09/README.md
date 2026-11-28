# Video 9: Điện Biên Phủ trên không 1972 (bản dựng lại bằng Remotion, 28/11/2026)

Toàn bộ hình là đồ họa động Remotion (composition `Video09`), ảnh tư liệu chỉ dùng khi có file trong `public/video09/img/<khóa>.jpg` (thiếu thì `build_timeline.py` tự thay bằng cảnh đồ họa trong trường `alt`).

1. Giọng đọc: `tts_build9.py script_video9.txt <tts_dir> +15%` (pipeline cũ ở /mnt/project-files/video9_dbp_tren_khong/pipeline/).
2. Nền bản đồ + đường vector: `python3 data/video09/geo_prep.py public/video09/maps src/video09/geo.json` (AWS Terrain Tiles, Natural Earth 10m, cần file geojson trong /tmp/w9/geo).
3. Kế hoạch hình theo từng câu: `data/video09/shots.py`. Timeline: `python3 data/video09/build_timeline.py <tts_dir> public/video09/img` → `src/video09/timeline.json`, `build/video09/{voice.wav,phu_de.srt,events.json,chapters.json}`.
4. Trộn tiếng: `mix_audio9.py` (pipeline cũ) với `events.json` → mix.m4a, -14 LUFS.
5. Render: `npx remotion render src/index.ts Video09 out.mp4 --concurrency=4 --crf=18`, rồi ghép tiếng bằng ffmpeg.
