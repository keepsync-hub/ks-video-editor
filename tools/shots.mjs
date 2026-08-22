// Capturas de control: una por escena, para revisar el estilo a ojo.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const OUT = process.argv[2] || '/tmp/shots';
const TIMES = (process.argv[3] || '2,9,17,24,31,39,46,52,58')
  .split(',').map(Number);
const URL = process.env.KS_URL || 'http://127.0.0.1:8080/live.html?render=1';

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium',
  args: ['--autoplay-policy=no-user-gesture-required', '--disable-gpu'],
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('pageerror', (e) => console.error('PAGE ERROR:', e.message));
page.on('console', (m) => m.type() === 'error' && console.error('CONSOLE:', m.text()));

await page.goto(URL, { waitUntil: 'load' });
await page.waitForFunction(() => window.KS?.ready, null, { timeout: 120000 });
await page.evaluate(() => window.KS.ready);
console.log('motor listo');

for (const t of TIMES) {
  await page.evaluate((tt) => window.KS.renderFrame(tt), t);
  const el = await page.$('#cv');
  await el.screenshot({ path: `${OUT}/t${String(t).padStart(2, '0')}.png` });
  console.log('  capturado t=' + t + 's');
}
await browser.close();
console.log('OK →', OUT);
