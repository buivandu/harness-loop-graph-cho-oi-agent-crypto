#!/usr/bin/env python3
"""Canh kênh: đọc RSS công khai của YouTube, bắt lỗi trên video ĐÃ ĐĂNG. Miễn phí, không cần đăng nhập.
Dùng: canh_kenh.py [CHANNEL_ID | file.xml]   Thoát 1 nếu có lỗi, 2 nếu không đọc được kênh."""
import json, os, re, sys, urllib.request
import xml.etree.ElementTree as ET
KENH = "UCsFySgAs_Z7Ssq4h_NYxAWA"
N = {"a": "http://www.w3.org/2005/Atom", "m": "http://search.yahoo.com/mrss/", "y": "http://www.youtube.com/xml/schemas/2015"}
DAU = re.compile(r"[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]", re.I)
TEN_FILE = re.compile(r"\btap\s?\d+\b|_|\.(mp4|mov|mkv)\b|\b(final|export|render|ban \d+)\b", re.I)

def doc(nguon):
    if os.path.exists(nguon):
        return open(nguon, "rb").read()
    return urllib.request.urlopen("https://www.youtube.com/feeds/videos.xml?channel_id=" + nguon, timeout=30).read()

def soat(v):
    loi = []
    if TEN_FILE.search(v["tieu_de"]): loi.append("tiêu đề giống tên file")
    if not DAU.search(v["tieu_de"]): loi.append("tiêu đề không có dấu tiếng Việt")
    if len(v["tieu_de"]) > 100: loi.append("tiêu đề quá 100 ký tự")
    if len(v["mo_ta"]) < 150: loi.append("mô tả trống hoặc quá ngắn")
    if not re.search(r"không phải (là )?lời khuyên", v["mo_ta"], re.I): loi.append("mô tả thiếu câu không phải lời khuyên")
    return loi

def main(nguon):
    try:
        goc = ET.fromstring(doc(nguon))
    except Exception as e:
        print(json.dumps({"loi_doc_kenh": str(e)}, ensure_ascii=False)); return 2
    ds = []
    for e in goc.findall("a:entry", N):
        st = e.find(".//m:statistics", N)
        v = {"id": e.findtext("y:videoId", "", N), "tieu_de": e.findtext("a:title", "", N),
             "dang_luc": e.findtext("a:published", "", N), "xem": int(st.get("views", 0)) if st is not None else None,
             "mo_ta": e.findtext(".//m:description", "", N) or ""}
        v["loi"] = soat(v); del v["mo_ta"]; ds.append(v)
    if not ds:
        print(json.dumps({"loi_doc_kenh": "không có video nào"}, ensure_ascii=False)); return 2
    print(json.dumps({"so_video": len(ds), "co_loi": sum(bool(v["loi"]) for v in ds), "video": ds}, ensure_ascii=False, indent=1))
    return 1 if any(v["loi"] for v in ds) else 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else KENH))
