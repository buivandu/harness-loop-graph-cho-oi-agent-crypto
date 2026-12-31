#!/bin/bash
# Tải ảnh nền miễn phí từ Pexels rồi cắt dọc 1080x1920 vào anh/
cd "$(dirname "$0")"; mkdir -p anh tam
for l in "do 14354110 0.52" "bang 29822158 0.5" "tay 6770513 0.5" "sang 5808809 0.52" "phaohoa 6128407 0.42" "xu 7267611 0.6"; do set -- $l
  curl -sSL -m 60 -o tam/$1.jpg "https://images.pexels.com/photos/$2/pexels-photo-$2.jpeg?auto=compress&cs=tinysrgb&h=1920"
  ffmpeg -nostdin -v error -y -i tam/$1.jpg -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920:(iw-1080)*$3:(ih-1920)/2" -q:v 4 anh/$1.jpg
done; rm -rf tam; ls anh
