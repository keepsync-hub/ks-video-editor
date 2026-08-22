// Primitivas de dibujo. Todas puras respecto a sus argumentos: nada de estado entre frames.
import { clamp, mix, ease, rng } from './timeline.js';

/** Paleta: formas del video de referencia, color del diagrama de conceptos. */
export const P = {
  paper:      '#F7F5F0',
  paperEdge:  '#EDE8DE',
  ink:        '#1B2A4A',
  inkSoft:    '#98A0B0',
  navy:       '#1B2A4A',
  navyMid:    '#2C4370',
  navyLite:   '#4A6699',
  gold:       '#C2A366',
  goldLite:   '#DCC48E',
  goldDeep:   '#9C7F44',
  circuit:    'rgba(178, 158, 118, 0.30)',
  white:      '#FFFFFF',
  redCore:    '#7E1220',
  redMid:     '#4A0A13',
  redEdge:    '#1A0206',
  shadow:     'rgba(40, 34, 20, 0.14)',
  // Alias heredados: las cintas del visualizador ahora son doradas.
  ribbon:     '#CDAE74',
  ribbonDeep: '#C2A366',
  blue:       '#C2A366',
  blueDeep:   '#9C7F44',
};

export const FONT = {
  display: '900 {S}px Inter, system-ui, sans-serif',
  bold:    '700 {S}px Inter, system-ui, sans-serif',
  body:    '400 {S}px Inter, system-ui, sans-serif',
  hand:    '700 {S}px Caveat, cursive',
  script:  '400 {S}px Parisienne, cursive',
};
export const font = (kind, size) => FONT[kind].replace('{S}', String(Math.round(size)));

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** Fondo del registro claro: papel con un halo blanco al centro. */
export function paperBg(ctx, W, H) {
  ctx.fillStyle = P.paperEdge;
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W * 0.5, H * 0.46, 0, W * 0.5, H * 0.46, W * 0.62);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.55, P.paper);
  g.addColorStop(1, P.paperEdge);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/**
 * Cinta azul: la forma de fondo característica del canal y, aquí, el visualizador.
 * `amp` y `phase` los modula el espectro del audio.
 */
export function ribbon(ctx, W, H, { y, amp = 60, phase = 0, freq = 1.35, width = 46,
                                    color = P.ribbon, alpha = 0.9, tilt = 0, seed = 1 }) {
  const pts = [];
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const x = -160 + ((W + 320) * i) / steps;
    const u = x / W;
    const wave =
      Math.sin(u * Math.PI * 2 * freq + phase) * amp +
      Math.sin(u * Math.PI * 2 * freq * 2.3 + phase * 1.7 + seed) * amp * 0.22;
    pts.push([x, y + wave + u * tilt]);
  }
  // Tres pasadas: ancha y translúcida abajo, nítida arriba → el difuminado del original.
  const passes = [[1.95, 0.10], [1.35, 0.22], [1.0, 0.95]];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [wm, am] of passes) {
    ctx.globalAlpha *= alpha * am;
    ctx.strokeStyle = color;
    ctx.lineWidth = width * wm;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      ctx.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Tarjeta blanca con borde azul y sombra suave. */
export function card(ctx, x, y, w, h, {
  r = 34, fill = P.white, border = null, lw = 5, shadow = true, alpha = 1,
} = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (shadow) {
    ctx.shadowColor = P.shadow;
    ctx.shadowBlur = 50;
    ctx.shadowOffsetY = 18;
  }
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = lw;
    roundRect(ctx, x + lw / 2, y + lw / 2, w - lw, h - lw, r - lw / 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Círculo azul numerado, como la lista del original. */
export function numberBadge(ctx, cx, cy, r, label, { alpha = 1, scale = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = P.blue;
  ctx.fill();
  ctx.fillStyle = P.white;
  ctx.font = font('display', r * 1.15);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(label), 0, r * 0.04);
  ctx.restore();
}

/** Subrayado dibujado a mano: se traza progresivamente y va tembloroso. */
export function handUnderline(ctx, x, y, w, progress = 1, { color = P.ink, lw = 5, seed = 7 } = {}) {
  const k = clamp(progress);
  if (k <= 0) return;
  const rand = rng(seed);
  const steps = 40;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= steps * k; i++) {
    const u = i / steps;
    const px = x + w * u;
    const py = y + Math.sin(u * 5.2) * 3.2 + (rand() - 0.5) * 2.6 - u * 2.5;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

/** Flecha vertical fina, el conector de mapa mental del original. */
export function arrowDown(ctx, x, y0, y1, progress = 1, { color = P.ink, lw = 4 } = {}) {
  const k = clamp(progress);
  if (k <= 0) return;
  const yEnd = mix(y0, y1, k);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y0);
  ctx.lineTo(x, yEnd);
  ctx.stroke();
  if (k > 0.75) {
    const a = (k - 0.75) / 0.25, s = 15 * a;
    ctx.beginPath();
    ctx.moveTo(x, yEnd + 3);
    ctx.lineTo(x - s, yEnd - s);
    ctx.lineTo(x + s, yEnd - s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** Escenario rojo: el registro dramático de la referencia (siluetas a contraluz). */
export function redStage(ctx, W, H, { glow = 1 } = {}) {
  ctx.fillStyle = P.redEdge;
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W * 0.5, H * 0.58, 0, W * 0.5, H * 0.58, W * 0.66);
  g.addColorStop(0, P.redCore);
  g.addColorStop(0.42, P.redMid);
  g.addColorStop(1, P.redEdge);
  ctx.save();
  ctx.globalAlpha *= clamp(glow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/** Busto humano en silueta, con filo de luz roja. */
export function silhouette(ctx, x, baseY, h, { flip = false, alpha = 1, rim = 0.5 } = {}) {
  const s = h / 460;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, baseY);
  ctx.scale(flip ? -s : s, s);
  const body = new Path2D();
  body.moveTo(-268, 0);
  body.bezierCurveTo(-262, -84, -172, -140, -92, -170);   // hombro izquierdo
  body.lineTo(-48, -182);
  body.bezierCurveTo(-40, -198, -38, -216, -38, -246);     // cuello izquierdo
  body.bezierCurveTo(-88, -266, -92, -342, -56, -382);     // mandíbula izquierda
  body.bezierCurveTo(-28, -418, 28, -418, 56, -382);       // cráneo
  body.bezierCurveTo(92, -342, 88, -266, 38, -246);        // mandíbula derecha
  body.bezierCurveTo(38, -216, 40, -198, 46, -184);
  body.lineTo(92, -170);
  body.bezierCurveTo(172, -140, 262, -84, 268, 0);        // hombro derecho
  body.closePath();
  if (rim > 0) {
    ctx.strokeStyle = `rgba(255, 96, 96, ${0.75 * rim})`;
    ctx.lineWidth = 7;
    ctx.stroke(body);
  }
  ctx.fillStyle = '#080204';
  ctx.fill(body);
  ctx.restore();
}

/** Barras negras arriba y abajo. `frac` = altura de cada barra respecto a H. */
export function letterbox(ctx, W, H, frac = 0.085) {
  if (frac <= 0) return;
  const b = H * frac;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, b);
  ctx.fillRect(0, H - b, W, b);
}

export function vignette(ctx, W, H, strength = 0.4) {
  if (strength <= 0) return;
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.92);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

// Mosaicos de ruido pregenerados: el grano debe ser determinista y barato.
let GRAIN = null;
function grainTiles(doc) {
  if (GRAIN) return GRAIN;
  GRAIN = [];
  const N = 6, S = 256;
  for (let n = 0; n < N; n++) {
    const c = doc.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    const img = g.createImageData(S, S);
    const rand = rng(1000 + n * 77);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (rand() - 0.5) * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    GRAIN.push(c);
  }
  return GRAIN;
}

/** Grano de película. `frameIndex` elige el mosaico → mismo frame, mismo grano. */
export function grain(ctx, W, H, frameIndex, amount = 0.05, doc = document) {
  if (amount <= 0) return;
  const tiles = grainTiles(doc);
  const tile = tiles[Math.abs(frameIndex) % tiles.length];
  ctx.save();
  ctx.globalAlpha *= amount;
  ctx.globalCompositeOperation = 'overlay';
  const p = ctx.createPattern(tile, 'repeat');
  ctx.fillStyle = p;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/** Motivo de circuito del diagrama: trazas finas con nodos, en las esquinas. */
export function circuitBg(ctx, W, H, { alpha = 1, seed = 5 } = {}) {
  if (alpha <= 0) return;
  const rand = rng(seed);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = P.circuit;
  ctx.fillStyle = P.circuit;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  const corners = [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]];
  for (const [ox, oy, sx, sy] of corners) {
    for (let n = 0; n < 7; n++) {
      let x = ox + sx * (30 + rand() * 300);
      let y = oy + sy * (20 + rand() * 260);
      ctx.beginPath();
      ctx.moveTo(x, y);
      const segs = 2 + Math.floor(rand() * 3);
      for (let i = 0; i < segs; i++) {
        const horiz = rand() > 0.5;
        const d = 60 + rand() * 190;
        if (horiz) x += sx * d; else y += sy * d;
        ctx.lineTo(x, y);
        // Diagonal a 45°, como en el diagrama.
        if (rand() > 0.55) {
          const dd = 30 + rand() * 70;
          x += sx * dd; y += sy * dd;
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Rótulo en versalitas espaciadas, como los del diagrama. */
export function label(ctx, text, x, y, size, {
  color = P.ink, align = 'center', tracking = 5, alpha = 1, weight = 'bold',
} = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = font(weight, size);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = `${tracking}px`;
  ctx.fillText(text.toUpperCase(), x, y);
  const w = ctx.measureText(text.toUpperCase()).width;
  ctx.letterSpacing = '0px';
  ctx.restore();
  return w;
}

/** Anillo del diagrama: círculo grueso con hueco, para los pasos. */
export function ring(ctx, cx, cy, r, { color = P.navy, lw = 14, alpha = 1, sweep = 1, glow = 0 } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (glow > 0) {
    ctx.shadowColor = `rgba(214, 180, 110, ${0.85 * glow})`;
    ctx.shadowBlur = 46;
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(sweep));
  ctx.stroke();
  ctx.restore();
}

/** Halo cálido detrás de un elemento destacado (el resplandor dorado del diagrama). */
export function glowSpot(ctx, cx, cy, r, alpha = 0.5) {
  if (alpha <= 0) return;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, `rgba(226, 198, 140, ${0.85 * alpha})`);
  g.addColorStop(0.5, `rgba(214, 180, 110, ${0.30 * alpha})`);
  g.addColorStop(1, 'rgba(214, 180, 110, 0)');
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
}

/** Flecha vertical con cabeza, en cualquier sentido (el eje DISCIPLINA). */
export function arrowV(ctx, x, yFrom, yTo, progress = 1, { color = P.gold, lw = 4, head = 16 } = {}) {
  const k = clamp(progress);
  if (k <= 0) return;
  const yEnd = mix(yFrom, yTo, k);
  const dir = Math.sign(yTo - yFrom);
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, yFrom); ctx.lineTo(x, yEnd); ctx.stroke();
  if (k > 0.7) {
    const a = (k - 0.7) / 0.3, s = head * a;
    ctx.beginPath();
    ctx.moveTo(x, yEnd + dir * 3);
    ctx.lineTo(x - s, yEnd - dir * s);
    ctx.lineTo(x + s, yEnd - dir * s);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

/** Velo superior: garantiza contraste del titular sobre el registro dramático. */
export function topScrim(ctx, W, H, strength = 0.5) {
  if (strength <= 0) return;
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  g.addColorStop(0, `rgba(0,0,0,${strength})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H * 0.62);
}
