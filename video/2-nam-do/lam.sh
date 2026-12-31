#!/bin/bash
# ./lam.sh <thư mục scripts của nghiem-thu-video> <giá chốt năm> [--mau]  -> giao/video.mp4, bia.jpg, phu-de.srt, loi.txt
set -e; cd "$(dirname "$0")"; export NODE_PATH=${NODE_PATH:-$(npm root -g)}; rm -rf lam giao
python3 tieng.py "$@"; node hinh.js bia & BIA=$!; node hinh.js video; wait $BIA; python3 nhac.py
ffmpeg -nostdin -v error -y -f concat -safe 0 -i lam/phan.txt -i lam/tron.wav -c:v copy -c:a aac -b:a 192k -ar 48000 -af loudnorm=I=-14:TP=-2:LRA=11 -movflags +faststart -shortest giao/video.mp4
ffprobe -v error -show_entries format=duration,size -of csv=p=0 giao/video.mp4
