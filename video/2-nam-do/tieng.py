# python3 tieng.py <thư mục scripts của nghiem-thu-video> <giá chốt năm> [--mau]
# Ghép giọng theo giá chốt, lấy mốc từng chữ từ tiếng thật, ghi lam/tl.json, giao/loi.txt, giao/phu-de.srt
import sys, json, os, re, subprocess, wave, numpy as np
sys.path.insert(0, sys.argv[1])
import nghe as N
GIA = float(sys.argv[2]); MAU = '--mau' in sys.argv
MO = 87648.0            # giá mở năm 2026 trên Binance, cũng là giá đóng năm 2025
SR = 48000
if GIA >= MO: sys.exit('DỪNG: giá chốt không thấp hơn giá mở năm, bài "2 năm đỏ" không còn đúng.')
PT = round((1 - GIA / MO) * 100); K = round(GIA / 1000)
print(f'giá chốt {GIA:,.0f}  giảm {(1-GIA/MO)*100:.1f}%  -> đọc {PT} phần trăm, {K} nghìn đô')
CANH = [
    [('1', 'Bitcoin chưa bao giờ đỏ hai năm liền. Sáng nay, câu đó hết đúng rồi.')],
    [('2a', 'Năm 2025, bitcoin giảm 6 phẩy 3 phần trăm.'),
     (f'2b-{PT}', f'Năm 2026, giảm khoảng {PT} phần trăm.'),
     (f'2c-{K}', f'Mở năm gần 87 nghìn 6 trăm đô, đóng năm còn khoảng {K} nghìn đô.')],
    [('3', 'Trước đây có ba năm đỏ: 2014, 2018 và 2022. Cả ba lần, năm sau đều xanh. Nên nhiều người tin là đỏ một năm rồi sẽ xanh.')],
    [('4', 'Lần này quy luật đó gãy. Vậy 2027 thì sao? Nói thật, dữ liệu không trả lời được. Mới có ba lần thì chưa gọi là quy luật, và một lần gãy cũng vậy.')],
    [('5', 'Cây nến năm 2026 đóng lúc 7 giờ sáng nay, giờ Việt Nam. Theo anh em, 2027 xanh hay đỏ, và vì sao? Viết xuống dưới nhé. Video chỉ để cung cấp thông tin, không phải lời khuyên đầu tư. Đây là Nhịp Đập Crypto.')],
]
thieu = [f for c in CANH for f, _ in c if not os.path.exists(f'giong/{f}.mp3')]
if thieu: sys.exit('THIẾU GIỌNG: ' + ', '.join(thieu))
def doc(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()
def ghi(f, x):
    with wave.open(f, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
os.makedirs('lam', exist_ok=True); os.makedirs('giao', exist_ok=True)
dau_doan = set(); ra = [np.zeros(int(.12 * SR))]; pos = .12; tl = []; loi = []; goc_all = []; cau_all = []
for i, c in enumerate(CANH):
    t0 = pos; chu = []
    for j, (f, loi_f) in enumerate(c):
        x = doc(f'giong/{f}.mp3'); on = np.where(np.abs(x) > .012)[0]
        x = x[max(0, on[0] - int(.04 * SR)):on[-1] + int(.09 * SR)]
        x = x * (.12 / np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)))
        n = int(.012 * SR); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
        ghi('lam/_.wav', x)
        cau = [q for q in re.split(r'(?<=[.?!])\s+', loi_f) if q]
        ng, dai = N.nghe('lam/_.wav'); lech, goc, ti = N.so_khop(cau, ng, {})
        lech = [z for z in N.nghe_lai('lam/_.wav', lech) if z['muc'] == 'nặng']
        if lech: sys.exit(f'GIỌNG LỆCH ở {f}: {lech}')
        ts = [g[2] for g in goc]
        for k, t in enumerate(ts):   # chữ không bắt được mốc thì nội suy
            if t is None:
                p = next((ts[q] for q in range(k - 1, -1, -1) if ts[q] is not None), 0)
                s = next((q for q in range(k + 1, len(ts)) if ts[q] is not None), None)
                ts[k] = p + .2 if s is None else p + (ts[s] - p) / (s - k + 1)
        dau_doan.add(round(pos + ts[0], 3))
        for g, t in zip(goc, ts):
            chu.append([g[1], round(pos + t, 3)]); goc_all.append([len(cau_all) + g[0], g[1], pos + t])
        cau_all += cau
        nghi = .30 if j < len(c) - 1 else (.85 if i == 0 else .42)   # sau câu móc nghỉ lâu hơn cho kịp đọc dấu LẦN ĐẦU TIÊN
        ra += [x, np.zeros(int(nghi * SR))]; pos += len(x) / SR + int(nghi * SR) / SR
    tl.append({'t0': round(t0, 3), 't1': round(pos, 3), 'chu': chu}); loi.append(' '.join(q for _, q in c))
ra.append(np.zeros(int(1.0 * SR))); v = np.concatenate(ra); ghi('lam/giong.wav', v); T = len(v) / SR
# phụ đề: ngắt dòng theo ý (dấu | là chỗ ngắt), mốc lấy từ tiếng thật của từng chữ
NGAT = f"""Bitcoin chưa bao giờ|đỏ hai năm liền.|Sáng nay,|câu đó hết đúng rồi.|Năm 2025,|bitcoin giảm|6 phẩy 3 phần trăm.|Năm 2026,|giảm khoảng {PT} phần trăm.|Mở năm gần 87 nghìn 6 trăm đô,|đóng năm còn khoảng|{K} nghìn đô.|Trước đây có ba năm đỏ:|2014, 2018 và 2022.|Cả ba lần, năm sau đều xanh.|Nên nhiều người tin là|đỏ một năm rồi sẽ xanh.|Lần này quy luật đó gãy.|Vậy 2027 thì sao?|Nói thật,|dữ liệu không trả lời được.|Mới có ba lần|thì chưa gọi là quy luật,|và một lần gãy cũng vậy.|Cây nến năm 2026|đóng lúc 7 giờ sáng nay,|giờ Việt Nam.|Theo anh em,|2027 xanh hay đỏ, và vì sao?|Viết xuống dưới nhé.|Video chỉ để|cung cấp thông tin,|không phải lời khuyên đầu tư.|Đây là Nhịp Đập Crypto.""".split('|')
moi = [(w, t) for c in tl for w, t in c['chu']]; assert ' '.join(NGAT).split() == ' '.join(w for w, _ in moi).split(), 'phụ đề lệch lời'
pd = []; q = 0
for d in NGAT:
    n = len(d.split()); m = [t for _, t in moi[q:q + n]]; q += n
    het_canh = next(c['t1'] for c in tl if c['t1'] > m[0]) - .24   # không để phụ đề lấn sang cảnh sau
    het = min(het_canh, m[-1] + 1.0, moi[q][1] - (.23 if moi[q][1] in dau_doan else .02) if q < len(moi) else T - .2); som = .2 if m[0] in dau_doan and m[0] > .5 else 0   # dòng đầu đoạn hiện sớm chút cho dễ đọc
    pd.append((max(0, m[0] - som), max(het, m[0] + .4), d, m))
N.ghi_srt([p[:3] for p in pd], 'giao/phu-de.srt')
open('giao/loi.txt', 'w', encoding='utf-8').write('\n'.join(loi) + '\n')
json.dump({'T': T, 'canh': tl, 'pd': [[round(a, 3), round(b, 3), c, m] for a, b, c, m in pd], 'gia': GIA, 'mo': MO, 'pt': PT, 'mau': MAU},
          open('lam/tl.json', 'w', encoding='utf-8'), ensure_ascii=False)
ty = lambda n: f'{round(n / 100) * 100:,.0f}'.replace(',', '.')
open('giao/dang.txt', 'w', encoding='utf-8').write(f'''Bitcoin 2 Năm Đỏ Liên Tiếp: Chuyện Chưa Từng Có

Cây nến năm 2026 của bitcoin đóng lúc 7 giờ sáng 1/1/2027, giờ Việt Nam. Mở năm 87.648 đô, đóng năm khoảng {ty(GIA)} đô, giảm khoảng {PT}%. Năm 2025 cũng giảm 6,3%. Đây là lần đầu tiên bitcoin đỏ hai năm liền.

Trước đây có ba năm đỏ là 2014, 2018 và 2022, và cả ba lần năm sau đều xanh. Lần này quy luật đó gãy. Vậy 2027 thì sao? Theo anh em, xanh hay đỏ, và vì sao? Viết xuống dưới nhé.

Nguồn: giá mở và đóng năm trên Binance (lấy sáng 1/1/2027), đường giá theo CoinGecko, dữ liệu các năm trước theo StalkChain.
Ảnh: Pexels. Biểu tượng: Fluent Emoji.

Video chỉ để cung cấp thông tin, không phải lời khuyên đầu tư.

#Bitcoin #NhipDapCrypto #Crypto #Shorts
''')
print('dài', round(T, 1), 'giây; cảnh bắt đầu', [c['t0'] for c in tl])
