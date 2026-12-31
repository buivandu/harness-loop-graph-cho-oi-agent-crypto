// Chạy trong trình duyệt. TL: mốc từng chữ; GIA: giá bitcoin từng ngày năm 2026.
const Y = '#FFC928', G = '#36D399', R = '#FF4D5E', W = '#F4F7FF', D = '#0B1230', M = '#A9B8DC';
const SK = {};   // tiếng động: "giây|loại" -> loại
const kep = x => Math.max(0, Math.min(1, x)), em = x => 1 - Math.pow(1 - kep(x), 3);
const nay = x => { x = kep(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const sach = s => s.toLowerCase().replace(/[.,:?!]/g, '');
// mốc của một cụm chữ trong cảnh c; n: lần xuất hiện thứ mấy
function luc(c, cum, n = 0) {
  const a = TL.canh[c].chu, b = cum.toLowerCase().split(' ');
  for (let i = 0; i + b.length <= a.length; i++) if (b.every((w, j) => sach(a[i + j][0]) === w) && n-- === 0) return a[i][1];
  throw new Error('không thấy cụm: ' + cum);
}
let t = 0, S = '';
const o = s => { S += s; };
const tieng = (t0, loai) => { if (loai) SK[t0.toFixed(2) + '|' + loai] = loai; };
// khối hiện ra ở t0 (nảy), mất ở t1
function khoi(x, y, t0, ve, { t1 = 1e9, kieu = 'nay', sfx = 'ting' } = {}) {
  tieng(t0, sfx); if (t < t0 || t > t1 + .25) return;
  const d = t - t0, mo = kep(d / .18) * (1 - kep((t - t1) / .25)); let sc = 1, dy = 0, dx = 0;
  if (kieu === 'nay') sc = .5 + .5 * nay(d / .4); if (kieu === 'len') dy = (1 - em(d / .4)) * 60; if (kieu === 'ngang') dx = (1 - em(d / .4)) * -160;
  o(`<g opacity="${mo}" transform="translate(${x + dx},${y + dy}) scale(${sc})">`); ve(d); o('</g>');
}
const chu = (s, x, y, co, mau = W, { neo = 'middle', vien = 10, w = 900 } = {}) =>
  o(`<text x="${x}" y="${y}" font-size="${co}" style="font-weight:${w}" text-anchor="${neo}" fill="${mau}" ${vien ? `stroke="${D}" stroke-opacity=".85" stroke-width="${vien}" stroke-linejoin="round" paint-order="stroke"` : ''}>${s}</text>`);
const ic = (n, x, y, s) => o(`<use href="#i-${n}" x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}"/>`);
const hop = (x, y, w, h, mau, { r = 30, vien = '', dv = 0, mo = 1, dut = '' } = {}) =>
  o(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${mau}" fill-opacity="${mo}" ${vien ? `stroke="${vien}" stroke-width="${dv || 6}"` : ''} ${dut ? `stroke-dasharray="${dut}"` : ''}/>`);
const nhan = (s, co, nen = Y, mau = D, w) => { const l = w || s.length * co * .64 + 70; hop(-l / 2, -co * .85, l, co * 1.7, nen, { r: co * .85 }); chu(s, 0, co * .36, co, mau, { vien: 0 }); };
// cây nến: tâm x, đỉnh y, rộng w, cao h, dài dần theo k
function nen(x, y, w, h, mau, k = 1, { mo = 1, dut = false } = {}) {
  const hh = Math.max(4, h * k); o(`<g opacity="${mo}">`);
  o(`<rect x="${x - 6}" y="${y - 46}" width="12" height="${46 + hh + 46 * k}" rx="6" fill="${mau}"/>`);
  if (dut) hop(x - w / 2, y, w, hh, D, { r: 16, vien: mau, dv: 7, dut: '20 16' }); else hop(x - w / 2, y, w, hh, mau, { r: 16 });
  o('</g>');
}
const xu = (x, y, s) => o(`<g transform="translate(${x - s / 2},${y - s / 2}) scale(${s / 100})"><circle cx="50" cy="50" r="48" fill="#F7931A"/><circle cx="50" cy="50" r="39" fill="none" stroke="#FFD18A" stroke-width="3"/><text x="51" y="72" font-size="62" text-anchor="middle" fill="#fff">₿</text></g>`);
const logo = (x, y, s, k = 1) => o(`<g transform="translate(${x},${y}) scale(${s / 100})"><rect width="100" height="100" rx="22" fill="${Y}"/><text x="50" y="60" font-size="56" text-anchor="middle" fill="${D}">₿</text><path d="M8 80 H32 L40 68 L50 92 L58 74 L64 80 H92" fill="none" stroke="${D}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - k}"/></g>`);
const co = (x, y, w) => { const h = w * 2 / 3, r = h * .3; let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .382 : r; p += `${x + q * Math.cos(a)},${y + q * Math.sin(a)} `; } hop(x - w / 2, y - h / 2, w, h, '#DA251D', { r: 8 }); o(`<polygon points="${p}" fill="#FFFF00"/>`); };
const so = (n, le = 0) => n.toLocaleString('vi-VN', { minimumFractionDigits: le, maximumFractionDigits: le });
const lam_tron = n => '≈ ' + so(Math.round(n / 100) * 100);
const nguon = (s, t0, t1 = 1e9) => khoi(520, 1345, t0, () => chu(s, 0, 0, 26, M, { vien: 6, w: 700 }), { t1, kieu: 'len', sfx: null });

const C = TL.canh, B = i => C[i].t0 - .18;
// ---------- CẢNH 1: móc
function canh1() {
  const s2 = luc(0, 'sáng nay'), gach = luc(0, 'câu đó');
  khoi(520, 370, -1, () => chu('BITCOIN', 0, 0, 170, Y), { sfx: null });
  khoi(520, 510, luc(0, 'chưa bao'), () => {
    chu('CHƯA BAO GIỜ', 0, 0, 104, t > gach ? M : W);
    if (t > gach) o(`<line x1="-400" y1="-34" x2="${-400 + 800 * em((t - gach) / .3)}" y2="-34" stroke="${R}" stroke-width="18" stroke-linecap="round"/>`);
  });
  tieng(gach, 'xoet');
  khoi(520, 630, luc(0, 'đỏ hai'), () => chu('đỏ 2 năm liền', 0, 0, 72, W), { kieu: 'len', sfx: null });
  const d1 = luc(0, 'hai năm'), d2 = luc(0, 'năm liền');
  [[330, d1, '2025'], [710, d2, '2026']].forEach(([x, m, nam], i) => {
    tieng(m, 'tut'); if (t < m) return; const that = t >= s2 + i * .25;
    nen(x, 780, 190, 330, R, em((t - m) / .5), { dut: !that, mo: that ? 1 : .8 });
    if (that) khoi(x, 965, s2 + i * .25, () => chu(nam, 0, 0, 60, W, { vien: 0 }), { sfx: 'ting' }); else chu('?', x, 970, 110, R, { vien: 0 });
  });
  khoi(520, 1270, luc(0, 'hết đúng'), () => { o('<g transform="rotate(-4)">'); nhan('LẦN ĐẦU TIÊN', 84); o('</g>'); }, { sfx: 'dam' });
}
// ---------- CẢNH 2: con số
function canh2() {
  const t26 = luc(1, 'năm 2026'), tb = luc(1, 'mở năm'), ra = tb - .15, z = 470, tl = 13.2;
  const cot = (x, nam, pt, m, le) => {
    tieng(m, 'tut'); if (t < m || t > ra + .25) return; const k = em((t - m) / 1.1); o(`<g opacity="${kep((t - m) / .2) * (1 - kep((t - ra) / .25))}">`);
    chu(nam, x, z - 32, 74, W); hop(x - 115, z, 230, pt * tl * k, R, { r: 14 });
    chu('−' + so(pt * k, le) + '%', x, z + pt * tl * k + 112, 100, R); o('</g>');
  };
  khoi(520, 310, B(1) + .1, () => chu('CẢ NĂM GIẢM BAO NHIÊU?', 0, 0, 60, Y), { t1: ra, kieu: 'len', sfx: 'giay' });
  if (t < ra + .25) o(`<line x1="110" x2="${110 + 820 * em((t - B(1)) / .5)}" y1="${z}" y2="${z}" stroke="${W}" stroke-width="7" opacity="${1 - kep((t - ra) / .25)}"/>`);
  cot(310, '2025', 6.3, luc(1, 'năm 2025') + .1, 1); cot(735, '2026', TL.pt, t26 + .1, 0);
  khoi(310, 800, luc(1, 'bitcoin giảm') + .2, () => { ic('chart-decreasing', 0, 0, 170); }, { t1: ra, sfx: null });
  nguon('Nguồn: StalkChain (2025), giá Binance và CoinGecko (2026)', t26, ra);
  // đường giá thật của năm 2026
  if (t < tb - .1) return;
  const x0 = 100, x1 = 930, y0 = 560, y1 = 1170, mx = 100000, mn = 40000, X = i => x0 + (x1 - x0) * i / (GIA.length - 1), Yy = v => y0 + (y1 - y0) * (mx - v) / (mx - mn);
  const dong = luc(1, 'đóng năm'), k = em((t - tb) / .3), chay = kep((t - tb - .35) / (dong + .55 - tb - .35)), n = Math.max(1, Math.floor(chay * (GIA.length - 1)));
  o(`<g opacity="${k}">`); hop(50, 520, 940, 740, D, { mo: .78, r: 36, vien: 'rgba(255,255,255,.18)', dv: 3 });
  chu('BITCOIN NĂM 2026', 520, 320, 74, Y); tieng(tb - .1, 'giay');
  ['T1', 'T3', 'T5', 'T7', 'T9', 'T11'].forEach((m, i) => chu(m, x0 + 20 + i * 140, 1228, 30, M, { vien: 0, w: 700 }));
  o(`<line x1="${x0}" x2="${x1}" y1="${Yy(TL.mo)}" y2="${Yy(TL.mo)}" stroke="${W}" stroke-width="4" stroke-dasharray="14 12" opacity=".7"/>`);
  const d = GIA.slice(0, n + 1).map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Yy(v).toFixed(1)).join('');
  o(`<path d="${d}L${X(n)} ${y1}L${x0} ${y1}Z" fill="${R}" opacity=".16"/><path d="${d}" fill="none" stroke="${R}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(n)}" cy="${Yy(GIA[n])}" r="15" fill="${W}"/></g>`);
  khoi(300, 425, tb + .1, () => { chu('Mở năm', 0, 0, 44, W); chu(so(TL.mo) + ' đô', 0, 66, 62, W); }, { kieu: 'len' });
  khoi(745, 425, dong, () => { chu('Đóng năm', 0, 0, 44, R); chu(lam_tron(TL.gia) + ' đô', 0, 66, 62, R); }, { kieu: 'len' });
  khoi(690, 1090, luc(1, 'còn khoảng'), () => nhan('−' + TL.pt + '%', 84, R, W), { sfx: 'dam' });
  nguon('Nguồn: Binance (giá mở và đóng năm), CoinGecko (đường giá)', tb);
}
// ---------- CẢNH 3: lịch sử
const NAM = [2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];
function canh3() {
  const do_ = { 2014: luc(2, '2014'), 2018: luc(2, '2018'), 2022: luc(2, '2022') }, xanh = luc(2, 'năm sau'), het = luc(2, 'đều xanh'), tin = luc(2, 'nên nhiều');
  khoi(520, 310, B(2) + .1, () => chu('3 NĂM ĐỎ TRƯỚC ĐÂY', 0, 0, 72, Y), { t1: tin - .1, kieu: 'len', sfx: 'giay' });
  const mo = t < tin ? 1 : 1 - .82 * em((t - tin) / .4); o(`<g opacity="${mo}">`);
  NAM.forEach((n, i) => {
    const x = 150 + (i % 6) * 148, y = i < 6 ? 490 : 930, vao = B(2) + .15 + i * .05; if (t < vao) return; const k = em((t - vao) / .35);
    let mau = '#4A5A8C', len = 1; const d = do_[n], s = do_[n - 1];
    if (d && t > d) { mau = R; len = 1 + .12 * Math.sin(Math.PI * kep((t - d) / .4)); } if (s) { const m = xanh + (n - 2015) / 4 * .3; tieng(m, 'ting'); if (t > m) { mau = G; len = 1 + .12 * Math.sin(Math.PI * kep((t - m) / .4)); } }
    if (!d && !s && t > het) mau = '#2A8F6C'; if (d) tieng(d, 'tut');
    o(`<g transform="translate(${x},${y + 110}) scale(${len})">`); nen(0, -110, 96, 220, mau, k); o('</g>'); chu(n, x, y + 330, 42, d && t > d ? R : s && t > xanh ? G : W, { vien: 6 });
  });
  [2014, 2018, 2022].forEach((n, i) => { const m = xanh + i * .3 + .1; if (t < m) return; const j = NAM.indexOf(n), x = 150 + (j % 6) * 148, y = (j < 6 ? 490 : 930) - 62, k = em((t - m) / .35);
    o(`<path d="M${x + 10} ${y} Q ${x + 74} ${y - 70} ${x + 10 + 124 * k} ${y - 4}" fill="none" stroke="${Y}" stroke-width="10" stroke-linecap="round" opacity="${k}"/><polygon points="${x + 134},${y + 14} ${x + 112},${y - 12} ${x + 146},${y - 16}" fill="${Y}" opacity="${k}"/>`); });
  o('</g>'); nguon('Xanh: năm tăng. Đỏ: năm giảm. Nguồn: StalkChain', B(2) + .4, tin - .1);
  khoi(520, 800, tin, () => {
    hop(-430, -330, 860, 740, D, { mo: .92, r: 48, vien: Y, dv: 6 }); ic('thinking-face', 0, -210, 190); chu('Nhiều người tin:', 0, -50, 56, W, { vien: 0 });
  }, { sfx: 'giay' });
  const a = luc(2, 'đỏ một'), b = luc(2, 'sẽ xanh');
  khoi(300, 1000, a, () => { nen(0, -170, 130, 230, R); chu('đỏ 1 năm', 0, 140, 46, R, { vien: 0 }); }, { sfx: 'tut' });
  khoi(520, 960, a + .45, () => chu('→', 0, 24, 120, Y, { vien: 0 }), { sfx: null });
  khoi(740, 1000, b, () => { nen(0, -170, 130, 230, G); chu('rồi sẽ xanh', 0, 140, 46, G, { vien: 0 }); });
}
// ---------- CẢNH 4: quy luật gãy
function canh4() {
  const gay = luc(3, 'gãy'), hoi = luc(3, 'vậy 2027'), that = luc(3, 'nói thật'), ko = luc(3, 'không trả'), ba = luc(3, 'mới có'), chua = luc(3, 'chưa gọi'), mot = luc(3, 'và một');
  const a1 = that - .15, a2 = ba - .15;
  khoi(520, 340, B(3) + .1, () => chu('QUY LUẬT', 0, 0, 130, Y), { t1: a1, kieu: 'len', sfx: 'giay' });
  khoi(520, 535, gay, () => { o(`<g transform="rotate(${-5 * nay((t - gay) / .4)})">`); chu('GÃY RỒI', 0, 0, 140, R); o('</g>'); }, { t1: a1, sfx: 'dam' });
  khoi(250, 900, B(3) + .25, () => { nen(0, -210, 170, 330, R); chu('2025', 0, 215, 60, W); }, { t1: a1, sfx: 'tut' });
  khoi(520, 900, luc(3, 'quy luật'), d => { ic(t > gay ? 'broken-chain' : 'chains', 0, -40, 170 + (t > gay ? 30 * Math.sin(Math.PI * kep((t - gay) / .35)) : 0)); }, { t1: hoi - .1 });
  khoi(t > hoi ? 520 : 790, 900, B(3) + .45, () => { nen(0, -210, 170, 330, R); chu('2026', 0, 215, 60, W); }, { t1: a1, sfx: null });
  khoi(790, 900, hoi + .1, () => { nen(0, -210, 170, 330, Y, 1, { dut: true }); chu('?', 0, 20, 170, Y, { vien: 0 }); chu('2027', 0, 215, 60, Y); }, { t1: a1 });
  khoi(520, 720, that, () => { ic('bar-chart', 0, 0, 420); }, { t1: a2, sfx: 'giay' });
  if (t > that + .3 && t < a2 + .25) khoi(520 + 130 * Math.sin((t - that) * 2.4), 700 + 60 * Math.cos((t - that) * 2.4), that + .3, () => ic('magnifying-glass-tilted-left', 0, 0, 300), { t1: a2, sfx: null });
  khoi(740, 900, ko, () => ic('cross-mark', 0, 0, 190), { t1: a2, sfx: 'dam' });
  khoi(520, 1110, luc(3, 'dữ liệu'), () => { chu('DỮ LIỆU KHÔNG', 0, 0, 84, W); chu('TRẢ LỜI ĐƯỢC', 0, 104, 84, R); }, { t1: a2, kieu: 'len', sfx: null });
  khoi(520, 400, ba, () => chu('3 LẦN', 0, 0, 190, Y), { sfx: 'dam' });
  khoi(520, 520, chua, () => chu('CHƯA PHẢI QUY LUẬT', 0, 0, 78, W), { kieu: 'len', sfx: 'giay' });
  [[2014, 2015], [2018, 2019], [2022, 2023]].forEach(([p, q], i) => khoi(230 + i * 290, 760, luc(3, 'ba lần') + .15 + i * .2, () => {
    hop(-130, -150, 260, 320, D, { mo: .8, r: 28, vien: 'rgba(255,255,255,.25)', dv: 3 }); nen(-56, -70, 64, 130, R); nen(56, -70, 64, 130, G); chu(p, -58, 146, 36, R, { vien: 0 }); chu(q, 58, 146, 36, G, { vien: 0 });
  }));
  khoi(520, 1130, mot, () => { hop(-420, -140, 840, 300, D, { mo: .85, r: 32, vien: R, dv: 5 }); nen(-320, -62, 70, 130, R); nen(-220, -62, 70, 130, R); chu('2025', -322, 142, 34, R, { vien: 0 }); chu('2026', -218, 142, 34, R, { vien: 0 }); chu('1 LẦN GÃY', 120, -4, 78, W, { vien: 0 }); chu('CŨNG VẬY', 120, 84, 78, Y, { vien: 0 }); }, { sfx: 'tut' });
  nguon('Dữ liệu năm: StalkChain', ba);
}
// ---------- CẢNH 5: chốt
function canh5() {
  const gio = luc(4, 'đóng lúc'), vn = luc(4, 'giờ việt'), theo = luc(4, 'theo anh'), viet = luc(4, 'viết xuống'), vid = luc(4, 'video chỉ'), day = luc(4, 'đây là');
  const a1 = theo - .15, a2 = vid - .15, a3 = day - .12;
  khoi(520, 340, B(4) + .1, () => chu('NẾN NĂM 2026 ĐÃ ĐÓNG', 0, 0, 68, Y), { t1: a1, kieu: 'len', sfx: 'giay' });
  khoi(520, 720, B(4) + .3, () => {
    const k = em((t - B(4) - .4) / Math.max(.8, luc(4, '7 giờ') - B(4))), gph = -360 * 2 * (1 - k), gg = 210 - 60 * (1 - k);
    o(`<circle r="270" fill="${D}" fill-opacity=".85" stroke="${Y}" stroke-width="18"/>`);
    for (let i = 0; i < 12; i++) o(`<line y1="-238" y2="${i % 3 ? -218 : -200}" stroke="${W}" stroke-width="${i % 3 ? 8 : 14}" stroke-linecap="round" transform="rotate(${i * 30})"/>`);
    o(`<line y2="-130" stroke="${W}" stroke-width="24" stroke-linecap="round" transform="rotate(${gg})"/><line y2="-190" stroke="${Y}" stroke-width="14" stroke-linecap="round" transform="rotate(${gph})"/><circle r="20" fill="${Y}"/>`);
  }, { t1: a1 });
  khoi(520, 1110, luc(4, '7 giờ'), () => chu('7:00 sáng 1/1/2027', 0, 0, 80, W), { t1: a1, sfx: 'dam' });
  khoi(520, 1225, vn, () => { co(-190, -14, 96); chu('giờ Việt Nam', 60, 6, 56, W); }, { t1: a1, kieu: 'len' });
  const x = luc(4, 'xanh hay'), d = luc(4, 'đỏ và'), vs = luc(4, 'vì sao');
  khoi(520, 700, theo - .1, () => { ic('person-raising-hand', -230, 20, 250); ic('person-raising-hand', 230, 20, 250); ic('person-raising-hand', 0, -20, 320); chu('ANH EM NGHĨ SAO?', 0, 270, 84, W); }, { t1: luc(4, '2027') - .12, sfx: 'giay' });
  khoi(520, 440, luc(4, '2027'), () => chu('2027?', 0, 0, 230, Y), { t1: a2, sfx: 'dam' });
  khoi(300, 780, x, () => { nen(0, -190, 200, 330, G); chu('XANH', 0, 262, 84, G); }, { t1: a2 });
  khoi(740, 780, d, () => { nen(0, -190, 200, 330, R); chu('ĐỎ', 0, 262, 84, R); }, { t1: a2, sfx: 'tut' });
  khoi(520, 740, luc(4, 'hay đỏ'), () => chu('hay', 0, 0, 70, W), { t1: a2, sfx: null });
  khoi(520, 1170, vs, () => nhan('VÌ SAO?', 76), { t1: viet - .1, sfx: 'dam' });
  khoi(520, 1190, viet, () => { ic('speech-balloon', -345, 0, 150); chu('Viết xuống dưới', 10, 22, 66, W); ic('backhand-index-pointing-down', 355, 14 + 16 * Math.sin((t - viet) * 9), 130); }, { t1: a2 });
  khoi(520, 760, vid, () => {
    hop(-430, -300, 860, 620, D, { mo: .92, r: 48, vien: Y, dv: 6 }); ic('information', 0, -175, 170); chu('Chỉ để cung cấp thông tin', 0, 0, 58, W, { vien: 0 });
  }, { t1: a3, sfx: 'giay' });
  khoi(520, 890, luc(4, 'không phải'), () => { chu('KHÔNG PHẢI', 0, 0, 88, R, { vien: 0 }); chu('LỜI KHUYÊN ĐẦU TƯ', 0, 100, 72, W, { vien: 0 }); }, { t1: a3, sfx: null });
  khoi(520, 640, day, () => logo(-170, -170, 340, em((t - day - .2) / .9)), { sfx: 'dam' });
  khoi(520, 960, luc(4, 'nhịp đập'), () => { chu('NHỊP ĐẬP', 0, 0, 130, Y); chu('CRYPTO', 0, 140, 130, W); }, { kieu: 'len' });
}
const VE = [canh1, canh2, canh3, canh4, canh5];
// nền ảnh: [ảnh, từ, tới, độ sáng]
function nenAnh() {
  const theo = luc(4, 'theo anh') - .15, vid = luc(4, 'video chỉ') - .15;
  return [['do', -1, B(1), .8], ['bang', B(1), B(2), .3], ['xu', B(2), B(3), .28], ['tay', B(3), B(4), .32], ['sang', B(4), theo, .75], ['phaohoa', theo, vid, .85], ['xu', vid, 1e9, .22]];
}
function nenVe() {
  const mo = {}; let sang = 0;
  nenAnh().forEach(([a, x, y, s]) => { const k = kep((t - x) / .3) * (1 - kep((t - y) / .3)); if (k > 0) mo[a] = [Math.max(k * s, (mo[a] || [0])[0]), 1.04 + .09 * kep((t - x) / 14)]; });
  document.querySelectorAll('.bg').forEach(e => { const m = mo[e.id.slice(3)]; e.style.opacity = m ? m[0] : 0; if (m) e.style.transform = `scale(${m[1]})`; });
  document.getElementById('phu').style.background = 'linear-gradient(180deg,rgba(11,18,48,.72) 0%,rgba(11,18,48,.32) 34%,rgba(11,18,48,.42) 62%,rgba(11,18,48,.9) 82%)';
}
function phuDe() {
  const p = TL.pd.find(q => t >= q[0] - .03 && t < q[1] + .02); if (!p) return;
  const w = p[2].split(' '), tong = p[2].length, moc = p[3];
  const rong = tong * 33 + 90; hop(520 - rong / 2, 1420, rong, 108, '#030718', { mo: .82, r: 26 });
  o(`<text x="520" y="1494" font-size="58" text-anchor="middle" style="white-space:pre">${w.map((x, i) => `<tspan fill="${t >= moc[i] && (i === w.length - 1 || t < moc[i + 1]) ? Y : W}">${x}${i < w.length - 1 ? ' ' : ''}</tspan>`).join('')}</text>`);
}
function ve(x) {
  t = x; S = ''; nenVe(); let i = 0; while (i + 1 < C.length && t >= B(i + 1)) i++;
  C.slice(1).forEach((c, j) => tieng(B(j + 1), 'vut'));
  VE[i]();
  // chưa tới cảnh cuối thì hiện logo nhỏ trên góc
  if (!(i === 4 && t > luc(4, 'đây là') - .1)) { logo(60, 110, 74); chu('Nhịp Đập Crypto', 152, 162, 40, W, { neo: 'start', vien: 8 }); }
  if (TL.mau) { hop(700, 112, 320, 70, R, { r: 35 }); chu('BẢN MẪU', 860, 161, 42, W, { vien: 0 }); }
  phuDe(); hop(0, 1908, 1080 * t / TL.T, 12, Y, { r: 0 });
  document.getElementById('s').innerHTML = S;
}
function veBia() {
  t = 1e6; S = ''; document.querySelectorAll('.bg').forEach(e => { e.style.opacity = e.id === 'bg-do' ? 1 : 0; e.style.transform = 'scale(1.02)'; });
  document.getElementById('phu').style.background = 'linear-gradient(180deg,rgba(11,18,48,.88) 0%,rgba(11,18,48,.45) 45%,rgba(11,18,48,.25) 65%,rgba(11,18,48,.9) 100%)';
  logo(70, 150, 92); chu('Nhịp Đập Crypto', 186, 214, 50, W, { neo: 'start' });
  chu('BITCOIN', 540, 460, 150, W, { vien: 16 }); chu('2 NĂM ĐỎ', 540, 680, 180, Y, { vien: 18 });
  nen(330, 830, 230, 190, R); chu('2025', 330, 950, 70, W, { vien: 0 }); chu('−6,3%', 330, 1150, 78, R, { vien: 14 });
  nen(750, 830, 230, 440, R); chu('2026', 750, 1070, 70, W, { vien: 0 }); chu('−' + TL.pt + '%', 750, 1410, 110, R, { vien: 16 });
  o('<g transform="translate(540,1600) rotate(-3)">'); nhan('LẦN ĐẦU TIÊN', 100); o('</g>'); document.getElementById('s').innerHTML = S;
}
