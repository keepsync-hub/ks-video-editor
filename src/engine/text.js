// Tipografía cinética: reparto palabra a palabra y negritas selectivas.
// Convención: en el guion, *palabra* marca la palabra-ancla (negrita + tinta plena).
import { clamp, mix, ease, at } from './timeline.js';
import { P, font, card, roundRect } from './draw.js';

/** "Te cree por lo que *haces*" → [{w:'Te',hi:false}, ..., {w:'haces',hi:true}] */
export function parseWords(text) {
  return text.split(/\s+/).filter(Boolean).map((raw) => {
    const hi = raw.startsWith('*') || raw.endsWith('*') || /\*/.test(raw);
    return { w: raw.replace(/\*/g, ''), hi };
  });
}

/** Reparte palabras en líneas que quepan en `maxW`. Devuelve [[{w,hi}...], ...] */
export function wrapWords(ctx, words, maxW, size, spaceScale = 1) {
  const lines = [];
  let line = [];
  ctx.font = font('bold', size);
  const spaceW = ctx.measureText(' ').width * spaceScale;
  let w = 0;
  for (const item of words) {
    ctx.font = font(item.hi ? 'display' : 'body', size);
    const iw = ctx.measureText(item.w).width;
    if (line.length && w + spaceW + iw > maxW) {
      lines.push(line); line = []; w = 0;
    }
    if (line.length) w += spaceW;
    line.push({ ...item, width: iw });
    w += iw;
  }
  if (line.length) lines.push(line);
  return lines;
}

function lineWidth(ctx, line, size, spaceScale = 1) {
  ctx.font = font('bold', size);
  const spaceW = ctx.measureText(' ').width * spaceScale;
  let w = 0;
  line.forEach((it, i) => {
    ctx.font = font(it.hi ? 'display' : 'body', size);
    if (i) w += spaceW;
    w += ctx.measureText(it.w).width;
  });
  return w;
}

/**
 * Dibuja líneas centradas revelando palabra a palabra.
 * `revealed` = cuántas palabras (con decimales) están visibles.
 */
export function drawWords(ctx, lines, cx, top, size, revealed, {
  lineGap = 1.26, softColor = '#5A6270', inkColor = P.ink, hiColor = P.ink, alpha = 1,
} = {}) {
  let idx = 0;
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  lines.forEach((line, li) => {
    const lw = lineWidth(ctx, line, size);
    let x = cx - lw / 2;
    const y = top + li * size * lineGap;
    ctx.font = font('bold', size);
    const spaceW = ctx.measureText(' ').width;
    line.forEach((it, i) => {
      const k = clamp(revealed - idx);              // 0 = aún no, 1 = del todo
      idx++;
      if (i) x += spaceW;
      if (k > 0) {
        const pop = ease.outCubic(k);
        ctx.save();
        ctx.globalAlpha *= alpha * pop;
        ctx.font = font(it.hi ? 'display' : 'body', size);
        ctx.fillStyle = it.hi ? hiColor : softColor;
        // Micro-empuje vertical al aparecer: el "pop" de estos montajes.
        ctx.fillText(it.w, x, y + (1 - pop) * size * 0.16);
        ctx.restore();
      }
      ctx.font = font(it.hi ? 'display' : 'body', size);
      x += ctx.measureText(it.w).width;
    });
  });
  ctx.restore();
}

/**
 * Subtítulo en píldora blanca, abajo y centrado — como el de la referencia.
 * La píldora se dimensiona con la frase completa para que no baile de tamaño.
 */
export function captionPill(ctx, W, H, cue, t, { size = 44, maxW = 1180, bottom = 118, dark = false } = {}) {
  if (!cue || t < cue.start || t > cue.end) return;
  const words = cue.words || (cue.words = parseWords(cue.text));
  const lines = wrapWords(ctx, words, maxW, size);
  const revealWindow = Math.min((cue.end - cue.start) * 0.55, words.length * 0.19);
  const revealed = words.length * ease.outQuad(at(t, cue.start, revealWindow));

  const inK = ease.outCubic(at(t, cue.start, 0.26));
  const outK = 1 - ease.inCubic(clamp((t - (cue.end - 0.3)) / 0.3));
  const alpha = clamp(inK * outK);
  if (alpha <= 0.01) return;

  const padX = 40, padY = 26;
  const boxW = Math.max(...lines.map((l) => lineWidth(ctx, l, size))) + padX * 2;
  const boxH = lines.length * size * 1.26 + padY * 1.5;
  const x = (W - boxW) / 2;
  const y = H - bottom - boxH;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(0, (1 - inK) * 16);
  card(ctx, x, y, boxW, boxH, {
    r: 22,
    fill: dark ? 'rgba(10,10,12,0.82)' : 'rgba(255,255,255,0.94)',
    shadow: true,
  });
  drawWords(ctx, lines, W / 2, y + padY + size * 0.82, size, revealed, {
    softColor: dark ? '#C9CDD6' : '#5A6270',
    hiColor: dark ? '#FFFFFF' : P.ink,
  });
  ctx.restore();
}

/** Título manuscrito con subrayado a mano (mide para devolver el ancho). */
export function handTitle(ctx, text, cx, y, size, { alpha = 1, color = P.ink } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = font('hand', size);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(text, cx, y);
  const w = ctx.measureText(text).width;
  ctx.restore();
  return w;
}

/** Palabra-concepto en script caligráfico, sobre imagen (registro dramático). */
export function scriptWord(ctx, text, cx, y, size, { alpha = 1, color = '#FFFFFF' } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = font('script', size);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 26;
  ctx.fillStyle = color;
  ctx.fillText(text, cx, y);
  ctx.restore();
}

/** Titular grande en Inter Black, centrado y con reparto por palabras. */
export function displayLines(ctx, text, cx, top, size, revealed, opts = {}) {
  const words = parseWords(text);
  const lines = wrapWords(ctx, words, opts.maxW || 1500, size);
  drawWords(ctx, lines, cx, top, size, revealed, {
    softColor: opts.softColor || P.ink,
    hiColor: opts.hiColor || P.blueDeep,
    alpha: opts.alpha ?? 1,
    lineGap: opts.lineGap || 1.18,
  });
  return lines.length;
}
