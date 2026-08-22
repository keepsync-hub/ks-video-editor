// Render determinista: recorre la timeline frame a frame y vuelca JPEG + WAV.
// No usa MediaRecorder: nada depende del reloj de pared, así que no se pierde ni un frame.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.env.FRAMES_DIR || '/tmp/ks-frames';
const URL = process.env.KS_URL || 'http://127.0.0.1:8080/live.html?render=1';
const QUALITY = Number(process.env.JPEG_QUALITY || 0.95);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const t0 = Date.now();
const browser = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium',
  args: ['--autoplay-policy=no-user-gesture-required', '--disable-gpu', '--force-device-scale-factor=1'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
page.on('pageerror', (e) => { console.error('PAGE ERROR:', e.message); process.exitCode = 1; });

console.log('→ cargando motor…');
await page.goto(URL, { waitUntil: 'load' });
await page.waitForFunction(() => window.KS?.ready, null, { timeout: 180000 });
await page.evaluate(() => window.KS.ready);

const { fps, duration, width, height } = await page.evaluate(() => {
  const p = window.KS.project;
  return { fps: p.fps, duration: p.duration, width: p.width, height: p.height };
});
const total = Math.round(fps * duration);
console.log(`→ ${total} frames a ${fps}fps · ${width}×${height}`);

// El WAV del score, para que ffmpeg lo muxee.
const wavB64 = await page.evaluate(async () => {
  const { bufferToWav } = await import('./src/engine/audio.js');
  const ab = bufferToWav(window.KS.audioBuffer);
  let bin = '';
  const bytes = new Uint8Array(ab);
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) bin += String.fromCharCode(...bytes.subarray(i, i + CH));
  return btoa(bin);
});
writeFileSync(join(OUT, 'score.wav'), Buffer.from(wavB64, 'base64'));
console.log(`→ score.wav (${(Buffer.from(wavB64, 'base64').length / 1e6).toFixed(1)} MB)`);

for (let i = 0; i < total; i++) {
  const dataUrl = await page.evaluate(([n, f, q]) => {
    window.KS.renderFrame(n / f);
    return window.KS.canvas.toDataURL('image/jpeg', q);
  }, [i, fps, QUALITY]);
  writeFileSync(join(OUT, `f${String(i).padStart(5, '0')}.jpg`), Buffer.from(dataUrl.slice(23), 'base64'));
  if (i % 150 === 0 || i === total - 1) {
    const pct = (((i + 1) / total) * 100).toFixed(0);
    process.stdout.write(`\r   ${pct}%  (${i + 1}/${total})   `);
  }
}
process.stdout.write('\n');
await browser.close();
console.log(`✓ frames en ${OUT} — ${((Date.now() - t0) / 1000).toFixed(0)}s`);
