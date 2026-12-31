# python3 nhac.py : nhạc nền đổi theo cảnh và tiếng động, tự tổng hợp nên không dính bản quyền; trộn với giọng -> lam/tron.wav
import json, wave, numpy as np
SR = 48000; rng = np.random.default_rng(3)
with wave.open('lam/giong.wav') as w: v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32767
TL = json.load(open('lam/tl.json')); N = len(v); T = N / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def bao(n, a, r):
    e = np.ones(n); a = min(n, int(a * SR)); r = min(n, int(r * SR)); e[:a] *= np.linspace(0, 1, a); e[n - r:] *= np.linspace(1, 0, r); return e
def dat(b, x, t, g):
    i = max(0, int(t * SR)); x = x[:max(0, len(b) - i)]; b[i:i + len(x)] += g * x
tg = lambda d: np.arange(int(d * SR)) / SR
def dem(m, d): t = tg(d); return sum(np.sin(2 * np.pi * hz(m) * k * t + rng.random() * 6) for k in (.996, 1, 1.004)) / 3 * bao(len(t), d * .25, d * .3)
def gay(m, d=.7): t = tg(d); return (np.sin(2 * np.pi * hz(m) * t) + .4 * np.sin(4 * np.pi * hz(m) * t) * np.exp(-9 * t)) * np.exp(-6 * t) * bao(len(t), .004, .08)
def trong(): t = tg(.28); return np.sin(2 * np.pi * (48 * t + 14 * (1 - np.exp(-t * 28)) / 2)) * np.exp(-13 * t)
def lac(): n = int(.05 * SR); return np.diff(rng.standard_normal(n), prepend=0) * np.exp(-np.arange(n) / SR * 80)
# (nhịp, hợp âm, mẫu rải, trống): căng ở đầu, kể chuyện ở giữa, nhẹ và sáng ở cuối
DOAN = [(112, [[45, 52, 57], [43, 50, 55], [41, 48, 53], [40, 47, 52]], [0, 2, 1, 2], 1), (88, [[50, 53, 57], [46, 50, 53], [41, 45, 48], [48, 52, 55]], [0, 1, 2, 1], 0), (76, [[45, 48, 52], [41, 45, 48], [43, 47, 50], [40, 43, 47]], [2, 1, 0, 1], 0), (104, [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]], [0, 1, 2, 1], 1)]
c = [x['t0'] for x in TL['canh']]; moc = [0, c[2], c[3], c[4], T]; nhac = np.zeros(N + SR * 8)
for (bpm, ha, mau, tr), a, b in zip(DOAN, moc, moc[1:]):
    L = b - a + 1.2; s = np.zeros(int((L + 6) * SR)); n = 60 / bpm; i = 0
    while i * 4 * n < L:
        h = ha[i % 4]
        for m in h: dat(s, dem(m + 12, 4.6 * n), i * 4 * n, .10)
        dat(s, dem(h[0] - 12, 4 * n), i * 4 * n, .16)
        for j in range(8): dat(s, gay(h[mau[j % 4]] + 24), (i * 4 + j / 2) * n, .15 if j % 2 == 0 else .09)
        if tr:
            for j in range(4): dat(s, trong(), (i * 4 + j) * n, .34 if j % 2 == 0 else .2); dat(s, lac(), (i * 4 + j + .5) * n, .1)
        i += 1
    s = s[:int(L * SR)] * bao(int(L * SR), .05 if a == 0 else .9, 1.2 if b < T else 1.0); dat(nhac, s, max(0, a - .6) if a else 0, 1)
nhac = nhac[:N]
def quet(d, lo, hi):
    n = int(d * SR); x = rng.standard_normal(n); f = 1 - np.exp(-2 * np.pi * np.linspace(lo, hi, n) / SR); y = np.zeros(n); s = 0.
    for i in range(n): s += f[i] * (x[i] - s); y[i] = s
    return y * np.sin(np.linspace(0, np.pi, n)) ** 2
ch = lambda x: x / np.max(np.abs(x))
def ting(): t = tg(.45); return (np.sin(2 * np.pi * 1568 * t) + .6 * np.sin(2 * np.pi * 2349 * t)) * np.exp(-11 * t)
def tut(): t = tg(.4); return np.sin(2 * np.pi * (520 * t - 420 * t * t)) * np.exp(-6 * t)      # trượt xuống, cho nến đỏ
def dam_(): t = tg(.5); return np.sin(2 * np.pi * (70 * t + 9 * (1 - np.exp(-30 * t)))) * np.exp(-8 * t) + .25 * ch(quet(.5, 900, 200)) * np.exp(-14 * t)
def giay(): n = int(.26 * SR); return np.diff(rng.standard_normal(n), prepend=0) * np.repeat(rng.random(n // 400 + 1) ** 2, 400)[:n] * bao(n, .02, .14)
TK = {'ting': (ch(ting()), .085), 'tut': (ch(tut()), .11), 'dam': (ch(dam_()), .26), 'giay': (ch(giay()), .09), 'vut': (ch(quet(.55, 200, 3500)), .15), 'xoet': (ch(quet(.3, 900, 6000)), .16)}
hu = np.zeros(N); cuoi = -9; dem_ = 0
for t, k in sorted(json.load(open('lam/tieng-dong.json'))):
    if t < 0 or t - cuoi < .16 and k in ('ting', 'giay'): continue
    x, g = TK[k]; dat(hu, x, t - (.2 if k == 'vut' else 0), g); cuoi = t; dem_ += 1
rms = lambda x, n: np.sqrt(np.mean(x[np.abs(x) > n] ** 2))
nhac *= rms(v, .02) * 10 ** (-20 / 20) / rms(nhac, .001)
tron = np.tanh((v + nhac + hu) * 1.05) / 1.05
with wave.open('lam/tron.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(tron, -1, 1) * 32767).astype(np.int16).tobytes())
print('nhạc', len(DOAN), 'đoạn,', dem_, 'tiếng động')
