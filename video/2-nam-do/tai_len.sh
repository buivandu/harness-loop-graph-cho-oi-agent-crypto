#!/bin/bash
# ./tai_len.sh <file> <đường dẫn ký sẵn trong lệnh vidiq_video_upload trả về> : đẩy video lên kho tạm của vidIQ
set -e; F=$1; U=$(printf '%b' "$2"); N=$(stat -c %s "$F")
X=$(curl -sS -g -m 60 -o /dev/null -D - -X POST -H "x-goog-resumable: start" -H "x-upload-content-type: video/mp4" -H "x-upload-content-length: $N" -H "Content-Length: 0" "$U" | tr -d '\r' | sed -n 's/^[Ll]ocation: //p')
[ -n "$X" ] || { echo "kho từ chối đường dẫn"; exit 1; }
curl -sS -g -o /dev/null -w 'tải lên: %{http_code}, %{time_total} giây\n' -X PUT -H "Content-Type: video/mp4" -T "$F" "$X"
