// node hinh.js video | anh 1.2 5 9 | bia   (đọc lam/tl.json do tieng.py ghi ra)
// Mỗi khung hình tính thẳng từ thời gian t, mốc hiện hình lấy theo đúng chữ đang đọc.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { chromium } = require('playwright');
process.chdir(__dirname);
const TL = JSON.parse(fs.readFileSync('lam/tl.json')), FPS = 30;
const bo = require('@iconify-json/fluent-emoji-flat/icons.json');
const src = fs.readFileSync('canh.js', 'utf8');
const ICONS = [...new Set([...src.matchAll(/ic\('([a-z0-9-]+)'/g)].map(m => m[1]))];
const sym = ICONS.map(n => {
  const d = bo.icons[n] || (bo.aliases[n] && bo.icons[bo.aliases[n].parent]); if (!d) throw new Error('thiếu icon ' + n);
  return `<symbol id="i-${n}" viewBox="0 0 ${d.width || bo.width || 32} ${d.height || bo.height || 32}">${d.body}</symbol>`;
}).join('');
const phong = path.dirname(require.resolve('@fontsource/be-vietnam-pro/package.json'));
const font = ['700', '900'].flatMap(w => ['latin', 'vietnamese'].map(s =>
  `@font-face{font-family:BVP;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${phong}/files/be-vietnam-pro-${s}-${w}-normal.woff2`).toString('base64')}) format('woff2');unicode-range:${s === 'vietnamese'
    ? 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'
    : 'U+0000-00FF,U+2000-206F,U+20AC,U+2212,U+2248'}}`)).join('');
const gia = [...Object.values(JSON.parse(fs.readFileSync('gia-2026.json'))), TL.gia];   // điểm cuối là giá chốt năm
const anh = {}; for (const f of fs.readdirSync('anh')) anh[f.replace('.jpg', '')] = 'data:image/jpeg;base64,' + fs.readFileSync('anh/' + f).toString('base64');
const html = `<!doctype html><meta charset="utf-8"><style>${font}*{margin:0;padding:0}body{width:1080px;height:1920px;overflow:hidden;background:#0B1230;font-family:BVP,'DejaVu Sans'}
.bg{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;opacity:0}#phu{position:absolute;inset:0}svg.main{position:absolute;left:0;top:0}svg text{font-family:BVP,'DejaVu Sans';font-weight:900}</style>
${Object.entries(anh).map(([k, v]) => `<img class="bg" id="bg-${k}" src="${v}">`).join('')}<div id="phu"></div>
<svg width="0" height="0" style="position:absolute">${sym}</svg><svg class="main" id="s" width="1080" height="1920" viewBox="0 0 1080 1920"></svg>
<script>const TL=${JSON.stringify(TL)},GIA=${JSON.stringify(gia)};</script><script>${src}</script>`;
async function mo(b) {
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); const loi = []; p.on('pageerror', e => loi.push(e.message));
  await p.goto('file://' + __dirname + '/lam/trang.html'); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  if (loi.length) throw new Error(loi.join('\n')); return p;
}
(async () => {
  fs.writeFileSync('lam/trang.html', html);
  const b = await chromium.launch(), che = process.argv[2], p = await mo(b);
  if (che === 'bia') {
    await p.evaluate(() => veBia()); await p.screenshot({ path: 'giao/bia.jpg', type: 'jpeg', quality: 92 });
  } else if (che === 'anh') {
    for (const t of process.argv.slice(3)) { await p.evaluate(x => ve(x), +t); await p.screenshot({ path: `lam/a_${(+t).toFixed(1).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 80 }); }
  } else {
    await p.evaluate(T => { for (let t = 0; t < T; t += .1) ve(t); }, TL.T);
    fs.writeFileSync('lam/tieng-dong.json', JSON.stringify(await p.evaluate(() => Object.entries(SK).map(([k, v]) => [+k.split('|')[0], v]))));
    const tong = Math.ceil(TL.T * FPS), N = 4, co = Math.ceil(tong / N);
    await Promise.all([...Array(N).keys()].map(async w => {
      const rieng = await chromium.launch(), q = await mo(rieng);   // mỗi luồng một trình duyệt, không phải chờ nhau chụp
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', `lam/phan${w}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let f = w * co; f < Math.min(tong, (w + 1) * co); f++) {
        await q.evaluate(t => ve(t), f / FPS);
        if (!ff.stdin.write(await q.screenshot({ type: 'jpeg', quality: 90 }))) await new Promise(r => ff.stdin.once('drain', r));
      }
      ff.stdin.end(); await new Promise(r => ff.on('close', r)); await rieng.close();
    }));
    fs.writeFileSync('lam/phan.txt', [...Array(N).keys()].map(w => `file phan${w}.mp4`).join('\n'));
  }
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
