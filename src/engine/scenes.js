// Registro de tipos de escena. Cada una dibuja un instante `t` y nada más.
import { clamp, mix, ease, at, popIn } from './timeline.js';
import {
  P, font, paperBg, ribbon, card, handUnderline, redStage, silhouette,
  letterbox, vignette, circuitBg, label, ring, glowSpot, arrowV, topScrim, roundRect,
} from './draw.js';
import { drawIcon } from './icons.js';
import { captionPill, scriptWord, displayLines, parseWords, wrapWords, drawWords } from './text.js';

export const EJES = [
  { key: 'mind',   label: 'LO QUE PIENSO' },
  { key: 'speech', label: 'LO QUE DIGO' },
  { key: 'action', label: 'LO QUE HAGO' },
];

export const PASOS = [
  { key: 'meditate', title: 'INTROSPECCIÓN', sub: 'Identificar el problema' },
  { key: 'map',      title: 'RETROSPECCIÓN', sub: 'Entender el problema' },
  { key: 'compass',  title: 'RESOLVER',      sub: 'Encontrar la salida' },
];

// ACCIÓN ESTACIONARIA — segundo video. Datos y helpers propios; no tocan la narrativa de Coherencia.
export const PASOS_ACCION = [
  { key: 'pendulum', title: 'EL PÉNDULO',       sub: 'Oscila por el camino de acción estacionaria' },
  { key: 'lightray', title: 'LA LUZ AL DOBLARSE', sub: 'Se dobla por el camino de acción estacionaria' },
  { key: 'orbit',     title: 'LOS PLANETAS',     sub: 'Orbitan por el camino de acción estacionaria' },
];

// Siete caminos candidatos entre dos instantes: curvas cuadráticas con un punto de control
// desplazado (bow = altura, skew = deriva horizontal). AS_REAL es el camino estacionario.
const AS_PATHS = [
  { bow: -190, skew: -30 },
  { bow: -120, skew: 40 },
  { bow: -55,  skew: -18 },
  { bow: -14,  skew: 8 },
  { bow: 70,   skew: -26 },
  { bow: 150,  skew: 22 },
  { bow: 220,  skew: -12 },
];
const AS_REAL = 3;
const AS_ACTION = [9.8, 7.9, 6.9, 6.0, 6.6, 8.4, 11.2];

function asPathPoint(u, A, B, cfg) {
  const mx = (A[0] + B[0]) / 2 + cfg.skew;
  const my = (A[1] + B[1]) / 2 + cfg.bow;
  const x = (1 - u) * (1 - u) * A[0] + 2 * (1 - u) * u * mx + u * u * B[0];
  const y = (1 - u) * (1 - u) * A[1] + 2 * (1 - u) * u * my + u * u * B[1];
  return [x, y];
}

function asDrawPath(ctx, A, B, cfg, progress, {
  color = P.navyLite, lw = 3, alpha = 1, glow = 0, steps = 48,
} = {}) {
  const k = clamp(progress);
  if (k <= 0) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (glow > 0) { ctx.shadowColor = 'rgba(226,198,140,0.85)'; ctx.shadowBlur = 34 * glow; }
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const n = Math.max(1, Math.round(steps * k));
  for (let i = 0; i <= n; i++) {
    const [x, y] = asPathPoint(i / steps, A, B, cfg);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * EL VISUALIZADOR. Tres cintas — pensar, decir, hacer — moduladas por el espectro.
 * `align` 0 = desfasadas (incoherencia), 1 = una sola línea.
 */
export function ribbonField(ctx, W, H, { spec, align = 0, t = 0, intensity = 1, cy = 0.52, fade = 1 }) {
  const a = clamp(align);
  const bands = [spec.low, spec.mid, spec.high];
  const restY = [H * 0.24, H * 0.52, H * 0.80];
  const target = H * cy;
  const restPhase = [0.0, 2.3, 4.4];
  const restFreq = [1.15, 1.45, 1.75];
  for (let i = 0; i < 3; i++) {
    ribbon(ctx, W, H, {
      y: mix(restY[i], target, a),
      phase: mix(restPhase[i], 0, a) + t * 0.5,
      freq: mix(restFreq[i], 1.3, a),
      amp: mix(34 + bands[i] * 110, 22 + bands[i] * 62, a) * intensity,
      width: mix(40, 54, a),
      color: a > 0.6 ? P.ribbonDeep : P.ribbon,
      alpha: mix(0.80, 0.86, a) * fade,
      tilt: mix(-38 + i * 38, 0, a),
      seed: i * 3 + 1,
    });
  }
}

/** Fondo del registro claro: papel + circuito + visualizador. */
function lightBase(ctx, W, H, s, st) {
  paperBg(ctx, W, H);
  ribbonField(ctx, W, H, {
    spec: st.spec, align: st.align, t: st.t,
    intensity: s.ribbonIntensity ?? 1, cy: s.ribbonY ?? 0.52, fade: s.ribbonFade ?? 1,
  });
  circuitBg(ctx, W, H, { alpha: 0.85, seed: s.circuitSeed ?? 5 });
}

/** La columna de los tres ejes. Devuelve las Y usadas, para que otras escenas se cuelguen. */
function columna(ctx, W, H, { cx, top, gap, size, appear = [1, 1, 1], glow = 0, labels = true, drift = [0, 0, 0], driftX = [0, 0, 0] }) {
  const ys = [0, 1, 2].map((i) => top + i * gap);
  if (glow > 0) {
    ctx.save();
    ctx.globalAlpha *= glow;
    const g = ctx.createLinearGradient(0, ys[0] - size, 0, ys[2] + size);
    g.addColorStop(0, 'rgba(226, 198, 140, 0)');
    g.addColorStop(0.5, 'rgba(232, 208, 154, 0.55)');
    g.addColorStop(1, 'rgba(226, 198, 140, 0)');
    ctx.fillStyle = g;
    const bw = size * 0.78, bx = cx - bw / 2, by = ys[0] - size * 0.85;
    const bh = ys[2] - ys[0] + size * 1.7;
    roundRect(ctx, bx, by, bw, bh, bw / 2);
    ctx.fill();
    ctx.restore();
  }
  EJES.forEach((e, i) => {
    const a = clamp(appear[i]);
    if (a <= 0) return;
    const y = ys[i] + drift[i];
    const x = cx + driftX[i];
    drawIcon(ctx, e.key, x, y, size, { alpha: a, scale: mix(0.82, 1, ease.outBack(a, 1.2)) });
    if (labels) {
      label(ctx, e.label, x - size * 0.86, y, 27, {
        align: 'right', color: P.ink, tracking: 3, alpha: a * 0.95,
      });
      ctx.save();
      ctx.globalAlpha *= a * 0.4;
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - size * 0.80, y);
      ctx.lineTo(x - size * 0.60, y);
      ctx.stroke();
      ctx.restore();
    }
  });
  return ys;
}

const SCENES = {
  /** Apertura dramática: los tres ejes enunciados sobre el registro rojo. */
  hook(ctx, W, H, s, lt, st) {
    redStage(ctx, W, H, { glow: ease.outCubic(at(lt, 0, 1.1)) });
    const rise = ease.outCubic(at(lt, 0.1, 1.3));
    silhouette(ctx, W * 0.5, H * 1.10, H * 0.70, { alpha: rise * 0.95, rim: 0.5 });
    topScrim(ctx, W, H, 0.55);
    vignette(ctx, W, H, 0.55);

    EJES.forEach((e, i) => {
      const k = ease.outCubic(at(lt, 0.45 + i * 0.62, 0.55));
      if (k <= 0) return;
      const out = 1 - ease.inCubic(clamp((lt - 3.5) / 0.6));
      const y = H * (0.195 + i * 0.098);
      ctx.save();
      ctx.globalAlpha *= k * out;
      ctx.translate(0, (1 - k) * 22);
      label(ctx, e.label, W / 2, y, 54, { color: '#FFFFFF', tracking: 8, weight: 'display' });
      ctx.restore();
    });

    const q = ease.outCubic(at(lt, 4.25, 0.6));
    if (q > 0) {
      ctx.save();
      ctx.globalAlpha *= q;
      ctx.font = font('display', 66);
      ctx.fillStyle = P.goldLite;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('¿Apuntan al mismo sitio?', W / 2, H * 0.255);
      ctx.restore();
    }
    letterbox(ctx, W, H, 0.085);
  },

  /** La fractura: los tres ejes desalineados y a la deriva. */
  fracture(ctx, W, H, s, lt, st) {
    lightBase(ctx, W, H, s, st);
    const d = ease.outCubic(at(lt, 0.3, 2.2));
    const drift = [-54 * d, 20 * d, 66 * d];
    const driftX = [-210 * d, 130 * d, -95 * d];
    columna(ctx, W, H, {
      cx: W * 0.52, top: H * 0.235, gap: H * 0.185, size: 132,
      appear: [1, 1, 1], drift, driftX, labels: true,
    });
    // Los ejes se desplazan también en horizontal: la fractura se ve.
    const k = at(lt, 4.9, 1.0);
    if (k > 0) {
      const p = popIn(lt, 4.9, 0.7, 24);
      ctx.save();
      ctx.globalAlpha *= p.alpha;
      ctx.translate(W / 2, H * 0.095 + p.dy);
      ctx.scale(p.scale, p.scale);
      label(ctx, 'INCOHERENCIA', 0, 0, 58, { color: P.redCore, tracking: 10, weight: 'display' });
      ctx.restore();
    }
  },

  /** La definición: los tres se alinean en una columna y nace COHERENCIA. */
  coherencia(ctx, W, H, s, lt, st) {
    lightBase(ctx, W, H, s, st);
    const snap = ease.inOutCubic(at(lt, 0.35, 1.5));
    const drift = [mix(-54, 0, snap), mix(20, 0, snap), mix(66, 0, snap)];
    const driftX = [mix(-210, 0, snap), mix(130, 0, snap), mix(-95, 0, snap)];
    const glow = ease.outCubic(at(lt, 1.5, 1.2));
    columna(ctx, W, H, {
      cx: W * 0.52, top: H * 0.20, gap: H * 0.168, size: 126,
      appear: [1, 1, 1], drift, driftX, glow: glow * 0.9, labels: true,
    });
    const k = ease.outCubic(at(lt, 2.4, 0.8));
    if (k > 0) {
      glowSpot(ctx, W / 2, H * 0.725, 250, k * 0.55);
      ctx.save();
      ctx.globalAlpha *= k;
      ctx.translate(0, (1 - k) * 18);
      const w = label(ctx, 'COHERENCIA', W / 2, H * 0.725, 68, {
        color: P.navy, tracking: 12, weight: 'display',
      });
      handUnderline(ctx, W / 2 - w / 2, H * 0.725 + 48, w, ease.outCubic(at(lt, 3.0, 0.6)),
        { color: P.gold, lw: 6, seed: 31 });
      ctx.restore();
    }
  },

  /** DISCIPLINA: el eje vertical que sostiene la alineación. */
  disciplina(ctx, W, H, s, lt, st) {
    lightBase(ctx, W, H, s, st);
    const cx = W * 0.42;
    columna(ctx, W, H, {
      cx, top: H * 0.225, gap: H * 0.168, size: 118,
      appear: [1, 1, 1], glow: 0.8, labels: true,
    });
    const ax = cx + 250;
    const k = ease.outCubic(at(lt, 0.5, 1.0));
    if (k > 0) {
      ctx.save();
      ctx.globalAlpha *= k;
      arrowV(ctx, ax, H * 0.46, H * 0.17, ease.outCubic(at(lt, 0.6, 0.7)), { color: P.goldDeep, lw: 7, head: 21 });
      arrowV(ctx, ax, H * 0.54, H * 0.83, ease.outCubic(at(lt, 0.9, 0.7)), { color: P.goldDeep, lw: 7, head: 21 });
      ctx.translate(ax + 54, H * 0.50);
      ctx.rotate(-Math.PI / 2);
      label(ctx, 'DISCIPLINA', 0, 0, 54, { color: P.navy, tracking: 13, weight: 'display' });
      ctx.restore();
    }
  },

  /** Los tres pasos del diagrama, con el activo destacado. `s.steps` permite reutilizarlo en otro video. */
  pasos(ctx, W, H, s, lt, st) {
    lightBase(ctx, W, H, s, st);
    const R = 148, overlap = 0.80;
    const cy = H * 0.40;
    const step = R * 2 * overlap;
    const cx0 = W / 2 - s.active * step;   // el paso activo queda centrado
    const STEPS = s.steps || PASOS;
    STEPS.forEach((p, i) => {
      const active = i === s.active;
      const seen = i <= s.active;
      const app = seen ? ease.outCubic(at(lt, i === s.active ? 0.2 : 0, 0.6)) : 0;
      if (app <= 0) return;
      const cx = cx0 + i * step;
      const scale = active ? mix(0.92, 1.06, ease.outBack(app, 1.1)) : 0.9;
      const dim = active ? 1 : 0.34;
      ctx.save();
      ctx.globalAlpha *= app;
      if (active) glowSpot(ctx, cx, cy, R * 1.5, 0.55 * app);
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ring(ctx, 0, 0, R, {
        color: active ? P.navy : P.navyLite, lw: 15,
        alpha: dim, sweep: active ? ease.outCubic(at(lt, 0.25, 0.9)) : 1,
        glow: active ? 0.9 : 0,
      });
      ring(ctx, 0, 0, R - 26, { color: P.gold, lw: 4, alpha: dim * 0.8, sweep: 1 });
      drawIcon(ctx, p.key, 0, 0, 150, { alpha: dim, accent: P.gold });
      ctx.restore();

      if (!active) return;
      ctx.save();
      ctx.globalAlpha *= app;
      label(ctx, p.title, W / 2, cy + R + 96, 40, { color: P.navy, tracking: 7, weight: 'display' });
      ctx.font = font('body', 29);
      ctx.fillStyle = P.inkSoft;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.sub, W / 2, cy + R + 144);
      ctx.restore();
    });
  },

  /** El remate: de vuelta al registro dramático. */
  payoff(ctx, W, H, s, lt, st) {
    const fade = ease.inOutCubic(at(lt, 0, 0.75));
    lightBase(ctx, W, H, s, st);
    ctx.save();
    ctx.globalAlpha *= fade;
    redStage(ctx, W, H, { glow: 1 });
    const rise = ease.outCubic(at(lt, 0.25, 1.2));
    silhouette(ctx, W * 0.5, H * 1.05, H * 0.78, { alpha: rise * fade, rim: 0.6 });
    topScrim(ctx, W, H, 0.55 * fade);
    vignette(ctx, W, H, 0.55);
    ctx.restore();
    for (const line of s.lines) {
      const k = at(lt, line.at, 0.9);
      if (k <= 0) continue;
      const out = 1 - ease.inCubic(clamp((lt - line.until) / 0.45));
      if (out <= 0) continue;
      const words = parseWords(line.text);
      displayLines(ctx, line.text, W / 2, H * line.y, 70, words.length * ease.outQuad(k), {
        maxW: W * 0.72, softColor: '#FFFFFF', hiColor: P.goldLite, alpha: out * fade, lineGap: 1.22,
      });
    }
    letterbox(ctx, W, H, 0.085);
  },

  /** Cierre en script caligráfico, como el del video de referencia. */
  outro(ctx, W, H, s, lt, st) {
    redStage(ctx, W, H, { glow: 1 - ease.inQuad(at(lt, 0.25, 1.5)) });
    ctx.fillStyle = `rgba(0,0,0,${ease.inQuad(at(lt, 0.25, 1.5))})`;
    ctx.fillRect(0, 0, W, H);
    vignette(ctx, W, H, 0.5);
    const k = ease.outCubic(at(lt, 0.05, 0.9));
    glowSpot(ctx, W / 2, H * 0.45, 380, k * 0.30);
    scriptWord(ctx, 'Coherencia', W / 2, H * 0.45, 126, { alpha: k, color: P.goldLite });
    ctx.save();
    ctx.globalAlpha *= ease.outCubic(at(lt, 0.55, 0.7)) * 0.85;
    label(ctx, 'PENSAR · DECIR · HACER', W / 2, H * 0.58, 26, { color: '#FFFFFF', tracking: 8 });
    ctx.restore();
    letterbox(ctx, W, H, 0.085);
  },

  /** ACCIÓN ESTACIONARIA — apertura: entre dos instantes, infinitos caminos posibles. */
  asHook(ctx, W, H, s, lt, st) {
    redStage(ctx, W, H, { glow: ease.outCubic(at(lt, 0, 1.1)) });
    topScrim(ctx, W, H, 0.5);
    vignette(ctx, W, H, 0.55);

    const A = [W * 0.5 - 300, H * 0.62], B = [W * 0.5 + 300, H * 0.62];
    const pk = ease.outCubic(at(lt, 0.15, 1.2));
    if (pk > 0) {
      ctx.save();
      ctx.globalAlpha *= pk * 0.8;
      AS_PATHS.forEach((cfg, i) => {
        asDrawPath(ctx, A, B, cfg, 1, {
          color: i === AS_REAL ? P.goldLite : 'rgba(255,255,255,0.55)',
          lw: i === AS_REAL ? 4 : 1.8,
          alpha: i === AS_REAL ? 0.85 : 0.4,
        });
      });
      [A, B].forEach((pt) => {
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 8, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
      });
      ctx.restore();
    }

    const l1 = ease.outCubic(at(lt, 0.9, 0.55));
    if (l1 > 0) {
      ctx.save();
      ctx.globalAlpha *= l1;
      ctx.translate(0, (1 - l1) * 20);
      label(ctx, 'ENTRE DOS INSTANTES', W / 2, H * 0.20, 50, { color: '#FFFFFF', tracking: 7, weight: 'display' });
      ctx.restore();
    }
    const l2 = ease.outCubic(at(lt, 1.7, 0.6));
    if (l2 > 0) {
      ctx.save();
      ctx.globalAlpha *= l2;
      ctx.translate(0, (1 - l2) * 20);
      label(ctx, 'HAY INFINITOS CAMINOS POSIBLES', W / 2, H * 0.285, 50, { color: '#FFFFFF', tracking: 5, weight: 'display' });
      ctx.restore();
    }
    const q = ease.outCubic(at(lt, 3.2, 0.7));
    if (q > 0) {
      ctx.save();
      ctx.globalAlpha *= q;
      ctx.font = font('display', 62);
      ctx.fillStyle = P.goldLite;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('¿Cuál elige la naturaleza?', W / 2, H * 0.815);
      ctx.restore();
    }
    letterbox(ctx, W, H, 0.085);
  },

  /** Muchos caminos posibles entre dos instantes. */
  asCaminos(ctx, W, H, s, lt, st) {
    lightBase(ctx, W, H, s, st);
    const A = [W * 0.20, H * 0.58], B = [W * 0.80, H * 0.58];
    const ak = ease.outCubic(at(lt, 0.1, 0.6));
    if (ak > 0) {
      [[A, 'AHORA'], [B, 'DESPUÉS']].forEach(([pt, txt]) => {
        ctx.save();
        ctx.globalAlpha *= ak;
        glowSpot(ctx, pt[0], pt[1], 60, 0.7);
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 11, 0, Math.PI * 2);
        ctx.fillStyle = P.navy;
        ctx.fill();
        label(ctx, txt, pt[0], pt[1] + 54, 24, { color: P.inkSoft, tracking: 4 });
        ctx.restore();
      });
    }
    AS_PATHS.forEach((cfg, i) => {
      const start = 0.5 + i * 0.42;
      const prog = ease.outCubic(at(lt, start, 1.0));
      asDrawPath(ctx, A, B, cfg, prog, {
        color: i === AS_REAL ? P.gold : P.navyLite,
        lw: i === AS_REAL ? 5 : 2.6,
        alpha: i === AS_REAL ? 0.95 : 0.55,
      });
    });
    const tk = ease.outCubic(at(lt, 0.3, 0.7));
    if (tk > 0) {
      ctx.save();
      ctx.globalAlpha *= tk;
      label(ctx, 'MUCHOS CAMINOS POSIBLES', W / 2, H * 0.145, 46, { color: P.navy, tracking: 8, weight: 'display' });
      ctx.restore();
    }
  },

  /** A cada camino le corresponde un número: su acción. */
  asAccion(ctx, W, H, s, lt, st) {
    lightBase(ctx, W, H, s, st);
    const A = [W * 0.20, H * 0.58], B = [W * 0.80, H * 0.58];
    AS_PATHS.forEach((cfg, i) => {
      asDrawPath(ctx, A, B, cfg, 1, {
        color: i === AS_REAL ? P.gold : P.navyLite,
        lw: i === AS_REAL ? 5 : 2.4,
        alpha: i === AS_REAL ? 0.9 : 0.4,
      });
    });
    AS_PATHS.forEach((cfg, i) => {
      const start = 0.6 + i * 0.42;
      const p = popIn(lt, start, 0.5, 18);
      if (p.k <= 0) return;
      // Y forzada y equiespaciada: si siguiera la curva, las del centro se pisarían.
      const [x] = asPathPoint(0.5, A, B, cfg);
      const y = (A[1] + B[1]) / 2 + (i - AS_REAL) * 46;
      ctx.save();
      ctx.globalAlpha *= p.alpha;
      ctx.translate(x, y + p.dy);
      ctx.scale(p.scale, p.scale);
      const txt = `S = ${AS_ACTION[i].toFixed(1)}`;
      ctx.font = font('bold', 25);
      const w = ctx.measureText(txt).width + 30;
      card(ctx, -w / 2, -22, w, 44, { r: 20, fill: i === AS_REAL ? P.gold : P.white, shadow: true });
      ctx.fillStyle = i === AS_REAL ? P.navy : P.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, 0, 1);
      ctx.restore();
    });
    const tk = ease.outCubic(at(lt, 0.1, 0.6));
    if (tk > 0) {
      ctx.save();
      ctx.globalAlpha *= tk;
      label(ctx, 'A CADA CAMINO, UN NÚMERO', W / 2, H * 0.145, 44, { color: P.navy, tracking: 7, weight: 'display' });
      ctx.restore();
    }
    const k = ease.outCubic(at(lt, 5.6, 0.8));
    if (k > 0) {
      glowSpot(ctx, W / 2, H * 0.775, 180, k * 0.5);
      ctx.save();
      ctx.globalAlpha *= k;
      const w = label(ctx, 'SU ACCIÓN', W / 2, H * 0.775, 48, { color: P.navy, tracking: 9, weight: 'display' });
      handUnderline(ctx, W / 2 - w / 2, H * 0.775 + 30, w, ease.outCubic(at(lt, 6.1, 0.6)), { color: P.gold, lw: 5, seed: 47 });
      ctx.restore();
    }
  },

  /** El camino real es el estacionario: la acción casi no cambia al variarlo un poco. */
  asEstacionaria(ctx, W, H, s, lt, st) {
    lightBase(ctx, W, H, s, st);
    const A = [W * 0.20, H * 0.60], B = [W * 0.80, H * 0.60];
    const fade = 1 - ease.outCubic(at(lt, 0.2, 1.2)) * 0.82;
    AS_PATHS.forEach((cfg, i) => {
      if (i === AS_REAL) return;
      asDrawPath(ctx, A, B, cfg, 1, { color: P.navyLite, lw: 2.2, alpha: 0.32 * fade });
    });
    const glow = ease.outCubic(at(lt, 0.2, 1.0));
    asDrawPath(ctx, A, B, AS_PATHS[AS_REAL], 1, { color: P.gold, lw: 6, alpha: 0.98, glow: glow * 0.9 });

    const wob = Math.sin(st.t * 2.6) * 10;
    const ghostAlpha = ease.outCubic(at(lt, 1.4, 1.0)) * 0.55;
    [1, -1].forEach((dir) => {
      const cfg = { bow: AS_PATHS[AS_REAL].bow + dir * (22 + wob), skew: AS_PATHS[AS_REAL].skew + dir * 6 };
      asDrawPath(ctx, A, B, cfg, 1, { color: P.goldLite, lw: 2.4, alpha: ghostAlpha });
    });

    const bk = popIn(lt, 2.2, 0.6, 16);
    if (bk.k > 0) {
      const [x, y] = asPathPoint(0.5, A, B, AS_PATHS[AS_REAL]);
      ctx.save();
      ctx.globalAlpha *= bk.alpha;
      ctx.translate(x, y - 46 + bk.dy);
      ctx.scale(bk.scale, bk.scale);
      const txt = 'S ≈ 6.0 · casi no cambia';
      ctx.font = font('bold', 24);
      const w = ctx.measureText(txt).width + 34;
      card(ctx, -w / 2, -22, w, 44, { r: 20, fill: P.gold, shadow: true });
      ctx.fillStyle = P.navy;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, 0, 1);
      ctx.restore();
    }

    const tk = ease.outCubic(at(lt, 0.05, 0.6));
    if (tk > 0) {
      ctx.save();
      ctx.globalAlpha *= tk;
      label(ctx, 'ASÍ SE LLAMA EL CAMINO REAL', W / 2, H * 0.145, 40, { color: P.navy, tracking: 6, weight: 'display' });
      ctx.restore();
    }
    const k = ease.outCubic(at(lt, 4.6, 1.0));
    if (k > 0) {
      glowSpot(ctx, W / 2, H * 0.735, 260, k * 0.55);
      ctx.save();
      ctx.globalAlpha *= k;
      const w = label(ctx, 'ESTACIONARIA', W / 2, H * 0.735, 66, { color: P.navy, tracking: 11, weight: 'display' });
      handUnderline(ctx, W / 2 - w / 2, H * 0.735 + 44, w, ease.outCubic(at(lt, 5.2, 0.6)), { color: P.gold, lw: 6, seed: 63 });
      ctx.restore();
    }
    const fk = ease.outCubic(at(lt, 8.6, 0.7));
    if (fk > 0) {
      ctx.save();
      ctx.globalAlpha *= fk;
      ctx.translate(W / 2, H * 0.30);
      const txt = 'δS = 0';
      ctx.font = font('display', 46);
      const tw = ctx.measureText(txt).width + 56;
      card(ctx, -tw / 2, -34, tw, 68, { r: 24, fill: P.navy, shadow: true });
      ctx.fillStyle = P.goldLite;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, 0, 2);
      ctx.restore();
    }
  },

  /** Cierre de "Acción estacionaria", en script caligráfico. */
  asOutro(ctx, W, H, s, lt, st) {
    redStage(ctx, W, H, { glow: 1 - ease.inQuad(at(lt, 0.25, 1.5)) });
    ctx.fillStyle = `rgba(0,0,0,${ease.inQuad(at(lt, 0.25, 1.5))})`;
    ctx.fillRect(0, 0, W, H);
    vignette(ctx, W, H, 0.5);
    const k = ease.outCubic(at(lt, 0.05, 0.9));
    glowSpot(ctx, W / 2, H * 0.42, 380, k * 0.30);
    scriptWord(ctx, 'Acción estacionaria', W / 2, H * 0.42, 86, { alpha: k, color: P.goldLite });
    ctx.save();
    // Directo, sin pasar por label(): "δ" (variación) no es "Δ", y label() mayusculiza todo.
    ctx.globalAlpha *= ease.outCubic(at(lt, 0.55, 0.7)) * 0.85;
    ctx.font = font('bold', 26);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.letterSpacing = '6px';
    ctx.fillText('δS = 0 · EL CAMINO REAL', W / 2, H * 0.56);
    ctx.letterSpacing = '0px';
    ctx.restore();
    letterbox(ctx, W, H, 0.085);
  },
};

export function drawScene(ctx, W, H, scene, t, state) {
  const fn = SCENES[scene.type];
  if (!fn) throw new Error(`Tipo de escena desconocido: ${scene.type}`);
  fn(ctx, W, H, scene, t - scene.start, state);
}

export { SCENES };
