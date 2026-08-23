// Comprobaciones de entrega: el reproductor sirve el MP4, no hay errores ni 404,
// y ningún subtítulo se desborda del cuadro.
import { chromium } from 'playwright';

const BASE = process.env.KS_BASE || 'http://127.0.0.1:8080';
const browser = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium',
  args: ['--autoplay-policy=no-user-gesture-required', '--disable-gpu'],
});
let fail = 0;
const ok = (c, msg) => { console.log(`${c ? '  ✓' : '  ✗'} ${msg}`); if (!c) fail++; };

const VIDEOS = [
  { name: 'coherencia', videoSel: '#v', chaptersSel: '#chapters', chapters: 9, dur: 60,
    live: 'live.html', projectPath: './src/projects/coherencia.js' },
  { name: 'accion-estacionaria', videoSel: '#v2', chaptersSel: '#chapters2', chapters: 9, dur: 60,
    live: 'live-accion.html', projectPath: './src/projects/accion-estacionaria.js' },
  { name: 'ikigai', videoSel: '#v3', chaptersSel: '#chapters3', chapters: 10, dur: 60,
    live: 'live-ikigai.html', projectPath: './src/projects/ikigai.js' },
  { name: 'vida-ninos', videoSel: '#v4', chaptersSel: '#chapters4', chapters: 15, dur: 120,
    live: 'live-vida.html', projectPath: './src/projects/vida-ninos.js' },
];

// --- 1. index.html: los cuatro reproductores ---
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = [], bad = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  await page.goto(`${BASE}/index.html`, { waitUntil: 'domcontentloaded' });

  for (const { name, videoSel, chaptersSel, chapters, dur } of VIDEOS) {
    const v = await page.evaluate(async ([vs, cs]) => {
      const el = document.querySelector(vs);
      await new Promise((r) => {
        if (el.readyState >= 1) return r();
        el.addEventListener('loadedmetadata', r, { once: true });
        el.addEventListener('error', r, { once: true });
        setTimeout(r, 20000);                       // nunca colgarse
      });
      if (el.readyState < 1) {
        const can = el.canPlayType('video/mp4; codecs="avc1.640028, mp4a.40.2"');
        return { failed: true, canH264: can || '(vacío)' };
      }
      el.currentTime = 20;
      await new Promise((r) => el.addEventListener('seeked', r, { once: true }));
      await el.play().catch(() => {});
      await new Promise((r) => setTimeout(r, 700));
      return { dur: +el.duration.toFixed(2), w: el.videoWidth, h: el.videoHeight,
               advanced: el.currentTime > 20, caps: document.querySelectorAll(`${cs} button`).length };
    }, [videoSel, chaptersSel]);
    console.log(`index.html — ${name}`);
    ok(!v.failed, v.failed ? `el navegador no cargó el vídeo (canPlayType H.264 = ${v.canH264})` : 'el vídeo carga');
    if (v.failed) { await page.close(); await browser.close(); process.exit(1); }
    ok(Math.abs(v.dur - dur) < 0.1, `duración ${dur} s (${v.dur})`);
    ok(v.w === 1920 && v.h === 1080, `resolución 1920×1080 (${v.w}×${v.h})`);
    ok(v.advanced, 'el vídeo reproduce de verdad');
    ok(v.caps === chapters, `${chapters} capítulos navegables (${v.caps})`);
  }
  ok(errs.length === 0, `sin errores JS${errs.length ? ': ' + errs[0] : ''}`);
  ok(bad.length === 0, `sin recursos fallidos${bad.length ? ': ' + bad[0] : ''}`);
  await page.close();
}

// --- 2. las páginas en vivo: el motor y el encaje de los subtítulos ---
for (const { name, live, projectPath, dur } of VIDEOS) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(`${BASE}/${live}?render=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.KS?.ready, null, { timeout: 180000 });
  await page.evaluate(() => window.KS.ready);
  const r = await page.evaluate(async (pp) => {
    const { project } = await import(pp);
    const { parseWords, wrapWords } = await import('./src/engine/text.js');
    const ctx = window.KS.canvas.getContext('2d');
    const over = [];
    for (const c of project.captions) {
      const lines = wrapWords(ctx, parseWords(c.text), 1140, 42);
      if (lines.length > 2) over.push(`${c.start}s → ${lines.length} líneas`);
      if (c.end <= c.start) over.push(`${c.start}s → duración inválida`);
    }
    // ninguna escena puede quedar sin cubrir
    let prev = 0, gaps = 0;
    for (const s of project.scenes) { if (s.start !== prev) gaps++; prev = s.end; }
    return { over, gaps, end: prev, nCaptions: project.captions.length };
  }, projectPath);
  console.log(`${live} — ${name}`);
  ok(errs.length === 0, `motor sin errores JS${errs.length ? ': ' + errs[0] : ''}`);
  ok(r.gaps === 0, 'timeline continua, sin huecos ni solapes');
  ok(r.end === dur, `la timeline cubre ${dur} s (${r.end})`);
  ok(r.over.length === 0, `los ${r.nCaptions} subtítulos caben en 2 líneas${r.over.length ? ': ' + r.over[0] : ''}`);
  await page.close();
}

await browser.close();
console.log(fail ? `\n${fail} comprobación(es) fallidas` : '\nTodo correcto');
process.exit(fail ? 1 : 0);
