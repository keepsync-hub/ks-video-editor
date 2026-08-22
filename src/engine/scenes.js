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

  /** Los tres pasos del diagrama, con el activo destacado. */
  pasos(ctx, W, H, s, lt, st) {
    lightBase(ctx, W, H, s, st);
    const R = 148, overlap = 0.80;
    const cy = H * 0.40;
    const step = R * 2 * overlap;
    const cx0 = W / 2 - s.active * step;   // el paso activo queda centrado
    PASOS.forEach((p, i) => {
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
};

export function drawScene(ctx, W, H, scene, t, state) {
  const fn = SCENES[scene.type];
  if (!fn) throw new Error(`Tipo de escena desconocido: ${scene.type}`);
  fn(ctx, W, H, scene, t - scene.start, state);
}

export { SCENES };
