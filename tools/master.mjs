// Masterizado: frames JPEG + WAV → MP4 (H.264/AAC) y póster.
// ffmpeg estático vía imageio-ffmpeg: un wheel de pip, sin tocar apt.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const FRAMES = process.env.FRAMES_DIR || '/tmp/ks-frames';
const OUT = 'media';
const NAME = process.env.OUT_NAME || 'coherencia-60s';
const FPS = Number(process.env.FPS || 30);
const CRF = Number(process.env.CRF || 21);
const POSTER_AT = process.env.POSTER_AT || '20';

function ffmpegPath() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  return execFileSync('python3', ['-c', 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'])
    .toString().trim();
}
const FF = ffmpegPath();
const run = (args) => execFileSync(FF, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });

if (!existsSync(FRAMES)) throw new Error(`No hay frames en ${FRAMES}. Ejecuta antes: npm run render`);
const n = readdirSync(FRAMES).filter((f) => f.endsWith('.jpg')).length;
if (!n) throw new Error(`${FRAMES} no contiene frames .jpg`);
mkdirSync(OUT, { recursive: true });
console.log(`→ ${n} frames · ffmpeg ${FF.split('-').pop()}`);

const mp4 = join(OUT, `${NAME}.mp4`);
run([
  '-framerate', String(FPS), '-i', join(FRAMES, 'f%05d.jpg'),
  '-i', join(FRAMES, 'score.wav'),
  '-c:v', 'libx264', '-preset', 'slow', '-crf', String(CRF),
  '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.0',
  '-c:a', 'aac', '-b:a', '160k', '-ac', '2',
  '-movflags', '+faststart', '-shortest', mp4,
]);

// WebM VP9/Opus como fuente alternativa. No es redundante: los builds de Chromium
// sin códecs propietarios (varias distros Linux, algunos webviews) no reproducen H.264.
const webm = join(OUT, `${NAME}.webm`);
if (process.env.SKIP_WEBM !== '1') {
  run([
    '-framerate', String(FPS), '-i', join(FRAMES, 'f%05d.jpg'),
    '-i', join(FRAMES, 'score.wav'),
    '-c:v', 'libvpx-vp9', '-crf', '34', '-b:v', '0', '-row-mt', '1',
    '-deadline', 'good', '-cpu-used', '3', '-pix_fmt', 'yuv420p',
    '-c:a', 'libopus', '-b:a', '128k', '-shortest', webm,
  ]);
}

// Póster: un frame representativo del registro claro (POSTER_AT elige el instante).
const poster = join(OUT, `${NAME}.jpg`);
run(['-i', mp4, '-ss', POSTER_AT, '-frames:v', '1', '-q:v', '3', poster]);

const mb = (p) => (statSync(p).size / 1048576).toFixed(2);
console.log(`✓ ${mp4}  ${mb(mp4)} MB`);
if (existsSync(webm)) console.log(`✓ ${webm}  ${mb(webm)} MB`);
console.log(`✓ ${poster}  ${mb(poster)} MB`);

// Verificación: duración, fps y presencia de pista de audio.
let info = '';
try { execFileSync(FF, ['-hide_banner', '-i', mp4], { stdio: ['ignore', 'ignore', 'pipe'] }); }
catch (e) { info = (e.stderr || '').toString(); }   // ffmpeg sale ≠0 con -i a secas
const dur = info.match(/Duration: ([0-9:.]+)/)?.[1];
const vid = info.match(/Video: ([^\n]+)/)?.[1];
const aud = info.match(/Audio: ([^\n]+)/)?.[1];
console.log(`  duración: ${dur}`);
console.log(`  vídeo:    ${vid}`);
console.log(`  audio:    ${aud ?? 'NINGUNA — revisar'}`);
if (!aud) process.exitCode = 1;
