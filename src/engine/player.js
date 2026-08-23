// Transport y bucle de dibujo.
// La pieza central es renderFrame(ctx, t): función pura de `t`, sin estado entre frames.
import { Timeline, zoomPunch } from './timeline.js';
import { drawScene } from './scenes.js';
import { captionPill } from './text.js';
import { grain } from './draw.js';
import { specAt } from './audio.js';

/** Escenas con titular propio: no llevan subtítulo en píldora. */
const SIN_SUBTITULO = new Set(['hook', 'payoff', 'outro', 'asHook', 'asOutro', 'ikHook', 'ikOutro', 'niHook', 'niOutro']);
/** Escenas del registro dramático: más grano. */
const DRAMATICAS = new Set(['hook', 'payoff', 'outro', 'asHook', 'asOutro', 'ikHook', 'ikOutro', 'niHook', 'niOutro']);

export function createRenderer({ project, spectrum, alignAt, captionAt }) {
  const tl = new Timeline({ duration: project.duration, fps: project.fps, scenes: project.scenes });
  const W = project.width, H = project.height;

  return function renderFrame(ctx, t, { doc = document } = {}) {
    const tt = Math.max(0, Math.min(project.duration, t));
    const frameIndex = Math.round(tt * project.fps);
    const scene = tl.sceneAt(tt);
    const state = { spec: specAt(spectrum, frameIndex), align: alignAt(tt), t: tt, frameIndex };

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // Zoom-punch en cada corte: la firma rítmica de este estilo de montaje.
    const z = zoomPunch(tt, scene.start, 0.028, 0.45);
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    drawScene(ctx, W, H, scene, tt, state);
    if (!SIN_SUBTITULO.has(scene.type)) {
      captionPill(ctx, W, H, captionAt(tt), tt, { size: 42, maxW: 1140, bottom: 92 });
    }
    ctx.restore();
    grain(ctx, W, H, frameIndex, DRAMATICAS.has(scene.type) ? 0.075 : 0.032, doc);
  };
}

/** Reproductor en vivo: reloj anclado al AudioContext para que audio e imagen no se separen. */
export function createPlayer({ canvas, project, renderFrame, audioBuffer }) {
  const ctx2d = canvas.getContext('2d', { alpha: false });
  let actx = null, src = null, startedAt = 0, offset = 0, playing = false, raf = 0;
  const listeners = new Set();

  const now = () => (playing ? actx.currentTime - startedAt + offset : offset);
  const emit = () => listeners.forEach((f) => f(now(), playing));

  function frame() {
    const t = now();
    renderFrame(ctx2d, t);
    emit();
    if (t >= project.duration) { pause(); seek(0); return; }
    if (playing) raf = requestAnimationFrame(frame);
  }

  async function play() {
    if (playing) return;
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    await actx.resume();
    if (offset >= project.duration) offset = 0;
    src = actx.createBufferSource();
    src.buffer = audioBuffer;
    src.connect(actx.destination);
    startedAt = actx.currentTime;
    src.start(0, offset);
    playing = true;
    frame();
  }
  function pause() {
    if (!playing) return;
    offset = now();
    try { src.stop(); } catch {}
    src = null; playing = false;
    cancelAnimationFrame(raf);
    emit();
  }
  function seek(t) {
    const was = playing;
    if (was) pause();
    offset = Math.max(0, Math.min(project.duration, t));
    renderFrame(ctx2d, offset);
    emit();
    if (was) play();
  }
  return {
    play, pause, seek,
    toggle: () => (playing ? pause() : play()),
    get playing() { return playing; },
    get time() { return now(); },
    onUpdate: (f) => { listeners.add(f); return () => listeners.delete(f); },
    draw: (t) => renderFrame(ctx2d, t),
  };
}
