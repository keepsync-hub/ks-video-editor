// Modelo de tiempo del motor. Todo aquí es puro: mismas entradas, mismo resultado.

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, k) => a + (b - a) * k;
export const mix = (a, b, k) => lerp(a, b, clamp(k));

export const ease = {
  linear: (k) => k,
  inQuad: (k) => k * k,
  outQuad: (k) => k * (2 - k),
  inOutQuad: (k) => (k < 0.5 ? 2 * k * k : -1 + (4 - 2 * k) * k),
  outCubic: (k) => 1 - Math.pow(1 - k, 3),
  inCubic: (k) => k * k * k,
  inOutCubic: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  outQuart: (k) => 1 - Math.pow(1 - k, 4),
  outExpo: (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k)),
  inOutExpo: (k) =>
    k === 0 ? 0 : k === 1 ? 1 : k < 0.5
      ? Math.pow(2, 20 * k - 10) / 2
      : (2 - Math.pow(2, -20 * k + 10)) / 2,
  // Rebote corto de entrada de tarjeta, como en la referencia.
  outBack: (k, s = 1.7) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2),
  outElastic: (k) =>
    k === 0 ? 0 : k === 1 ? 1
      : Math.pow(2, -9 * k) * Math.sin((k * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1,
};

/** Progreso 0..1 de `t` dentro de [start, end], recortado. */
export const span = (t, start, end) => clamp((t - start) / (end - start));

/** Progreso 0..1 de `t` en una ventana que empieza en `start` y dura `dur`. */
export const at = (t, start, dur) => clamp((t - start) / dur);

/** Entra y sale: 0 → 1 → 0 dentro de [start, start+dur]. */
export function pulse(t, start, dur, rise = 0.25, fall = 0.25) {
  const k = at(t, start, dur);
  if (k <= 0 || k >= 1) return 0;
  if (k < rise) return ease.outCubic(k / rise);
  if (k > 1 - fall) return ease.outCubic((1 - k) / fall);
  return 1;
}

/** Entrada con rebote + desplazamiento vertical: devuelve {k, scale, dy, alpha}. */
export function popIn(t, start, dur = 0.55, lift = 34) {
  const k = at(t, start, dur);
  const e = ease.outBack(k, 1.35);
  return { k, scale: mix(0.9, 1, e), dy: mix(lift, 0, ease.outCubic(k)), alpha: ease.outQuad(clamp(k / 0.5)) };
}

/**
 * Zoom-punch: el golpe de escala en cada corte, firma de este estilo de edición.
 * Devuelve el factor de escala en `t` para un corte en `cut`.
 */
export function zoomPunch(t, cut, amount = 0.03, dur = 0.42) {
  const k = at(t, cut, dur);
  if (k <= 0 || k >= 1) return 1;
  return 1 + amount * (1 - ease.outExpo(k));
}

/** PRNG determinista (xorshift32): el grano debe depender solo del nº de frame. */
export function rng(seed) {
  let s = (seed | 0) || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

/**
 * Timeline: lista de escenas ordenadas con {id, start, end, type, ...props}.
 * No guarda estado; solo responde consultas sobre un instante.
 */
export class Timeline {
  constructor({ duration, fps = 30, scenes = [] }) {
    this.duration = duration;
    this.fps = fps;
    this.scenes = [...scenes].sort((a, b) => a.start - b.start);
  }
  /** Escena activa en `t` (la última que ha empezado). */
  sceneAt(t) {
    let found = this.scenes[0];
    for (const s of this.scenes) if (t >= s.start) found = s; else break;
    return found;
  }
  /** Instantes de corte, para el zoom-punch y los whooshes del score. */
  get cuts() { return this.scenes.map((s) => s.start).filter((v) => v > 0); }
  frameCount() { return Math.round(this.duration * this.fps); }
}
