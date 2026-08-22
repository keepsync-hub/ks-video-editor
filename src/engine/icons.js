// Iconos del diagrama de conceptos, dibujados a mano en canvas.
// Cada uno vive en una caja de 100×100 centrada en el origen; drawIcon lo escala.
import { P } from './draw.js';

function gear(ctx, r, teeth = 8, toothLen = 6, toothW = 0.30) {
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = a0 + (Math.PI * 2 * toothW) / teeth;
    const a2 = ((i + 1) / teeth) * Math.PI * 2;
    ctx.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
    ctx.lineTo(Math.cos(a0) * (r + toothLen), Math.sin(a0) * (r + toothLen));
    ctx.lineTo(Math.cos(a1) * (r + toothLen), Math.sin(a1) * (r + toothLen));
    ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
    ctx.arc(0, 0, r, a1, a2);
  }
  ctx.closePath();
}

const ICONS = {
  /** LO QUE PIENSO — cabeza de perfil con un engranaje dentro. */
  mind(ctx, c) {
    ctx.fillStyle = c.solid;
    ctx.beginPath();
    ctx.moveTo(-30, 46);
    ctx.lineTo(-30, 8);
    ctx.bezierCurveTo(-46, 0, -46, -34, -26, -44);
    ctx.bezierCurveTo(-8, -54, 24, -52, 34, -34);
    ctx.bezierCurveTo(42, -20, 40, -6, 44, 2);
    ctx.bezierCurveTo(47, 8, 40, 10, 33, 10);
    ctx.lineTo(33, 22);
    ctx.bezierCurveTo(33, 30, 28, 34, 18, 34);
    ctx.lineTo(8, 34);
    ctx.lineTo(8, 46);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.translate(-2, -16);
    ctx.fillStyle = c.bg;
    gear(ctx, 15, 8, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = c.solid;
    ctx.fill();
    ctx.restore();
  },

  /** LO QUE DIGO — bocadillo de diálogo. */
  speech(ctx, c) {
    ctx.fillStyle = c.solid;
    ctx.beginPath();
    const x = -42, y = -36, w = 84, h = 62, r = 16;
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.lineTo(x + 34, y + h);
    ctx.lineTo(x + 22, y + h + 22);
    ctx.lineTo(x + 18, y + h);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = c.bg;
    ctx.lineCap = 'round';
    ctx.lineWidth = 7;
    [-14, 2].forEach((dy, i) => {
      ctx.beginPath();
      ctx.moveTo(-24, dy);
      ctx.lineTo(i === 0 ? 24 : 8, dy);
      ctx.stroke();
    });
  },

  /** LO QUE HAGO — brazo flexionado. */
  action(ctx, c) {
    ctx.fillStyle = c.solid;
    ctx.beginPath();
    ctx.moveTo(-44, 30);
    ctx.bezierCurveTo(-46, 6, -34, -12, -12, -18);
    ctx.bezierCurveTo(4, -22, 16, -16, 20, -4);
    ctx.lineTo(20, -30);
    ctx.bezierCurveTo(20, -42, 38, -42, 38, -30);
    ctx.lineTo(38, 16);
    ctx.bezierCurveTo(38, 34, 26, 44, 8, 44);
    ctx.lineTo(-30, 44);
    ctx.bezierCurveTo(-40, 44, -44, 38, -44, 30);
    ctx.closePath();
    ctx.fill();
    // Bíceps marcado.
    ctx.strokeStyle = c.bg;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-30, 6);
    ctx.bezierCurveTo(-18, -6, -2, -6, 4, 6);
    ctx.stroke();
  },

  /** INTROSPECCIÓN — figura sentada con halos. */
  meditate(ctx, c) {
    ctx.fillStyle = c.solid;
    ctx.beginPath();
    ctx.arc(0, -30, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.bezierCurveTo(14, -14, 20, 2, 20, 14);
    ctx.bezierCurveTo(20, 20, 14, 22, 0, 22);
    ctx.bezierCurveTo(-14, 22, -20, 20, -20, 14);
    ctx.bezierCurveTo(-20, 2, -14, -14, 0, -14);
    ctx.closePath();
    ctx.fill();
    // Piernas cruzadas.
    ctx.beginPath();
    ctx.moveTo(-38, 26);
    ctx.bezierCurveTo(-24, 14, 24, 14, 38, 26);
    ctx.bezierCurveTo(38, 38, -38, 38, -38, 26);
    ctx.closePath();
    ctx.fill();
    // Halos de atención hacia dentro.
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    [30, 42].forEach((r, i) => {
      ctx.globalAlpha *= 1 - i * 0.35;
      ctx.beginPath();
      ctx.arc(0, -4, r, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -4, r, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  },

  /** RETROSPECCIÓN — mapa con la ruta ya recorrida. */
  map(ctx, c) {
    ctx.fillStyle = c.solid;
    ctx.beginPath();
    ctx.moveTo(-44, -26); ctx.lineTo(-14, -36); ctx.lineTo(16, -24);
    ctx.lineTo(44, -34); ctx.lineTo(44, 28); ctx.lineTo(16, 38);
    ctx.lineTo(-14, 26); ctx.lineTo(-44, 36);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = c.bg;
    ctx.lineWidth = 4;
    ctx.setLineDash([7, 7]);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28, 18);
    ctx.bezierCurveTo(-8, 8, -14, -10, 6, -16);
    ctx.stroke();
    ctx.setLineDash([]);
    // Chincheta de destino.
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.arc(12, -18, 9, Math.PI, 0);
    ctx.lineTo(12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c.solid;
    ctx.beginPath();
    ctx.arc(12, -18, 3.6, 0, Math.PI * 2);
    ctx.fill();
  },

  /** RESOLVER — brújula. */
  compass(ctx, c) {
    ctx.strokeStyle = c.solid;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
      ctx.lineTo(Math.cos(a) * 33, Math.sin(a) * 33);
      ctx.stroke();
    }
    // Aguja: mitad dorada (norte), mitad oscura.
    ctx.save();
    ctx.rotate(-Math.PI / 5);
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.moveTo(0, -26); ctx.lineTo(9, 0); ctx.lineTo(-9, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.solid;
    ctx.beginPath();
    ctx.moveTo(0, 26); ctx.lineTo(9, 0); ctx.lineTo(-9, 0);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = c.solid;
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
  },

  /** EL PÉNDULO — bola colgada de una varilla, con el arco de vaivén punteado. */
  pendulum(ctx, c) {
    ctx.fillStyle = c.solid;
    ctx.beginPath();
    ctx.moveTo(-16, -44); ctx.lineTo(16, -44); ctx.lineTo(0, -34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 3.5;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(0, -44, 74, Math.PI * 0.5 - 0.85, Math.PI * 0.5 + 0.85);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = c.solid;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(22, 30);
    ctx.stroke();
    ctx.fillStyle = c.solid;
    ctx.beginPath();
    ctx.arc(22, 30, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.arc(22, 30, 5, 0, Math.PI * 2);
    ctx.fill();
  },

  /** LA LUZ AL DOBLARSE — rayo que se dobla al cruzar la frontera entre dos medios. */
  lightray(ctx, c) {
    ctx.fillStyle = c.bg;
    ctx.fillRect(-46, 0, 92, 46);
    ctx.strokeStyle = c.solid;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(0, -44); ctx.lineTo(0, 44);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = c.solid;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-46, 0); ctx.lineTo(46, 0);
    ctx.stroke();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-34, -42); ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(14, 42);
    ctx.stroke();
    ctx.fillStyle = c.solid;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
  },

  /** LOS PLANETAS — órbita elíptica con el sol en un foco. */
  orbit(ctx, c) {
    ctx.strokeStyle = c.solid;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, 4, 46, 30, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha *= 0.45;
    ctx.strokeStyle = c.solid;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(0, 4, 46, 30, 0, Math.PI * 1.12, Math.PI * 1.34);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.arc(-18, 4, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.solid;
    ctx.beginPath();
    ctx.arc(30, -14, 7, 0, Math.PI * 2);
    ctx.fill();
  },
};

/**
 * Dibuja un icono centrado en (cx, cy) ocupando `size` px.
 * `bg` es el color del hueco (los detalles calados), `accent` el dorado.
 */
export function drawIcon(ctx, name, cx, cy, size, {
  solid = P.navy, bg = P.paper, accent = P.gold, alpha = 1, scale = 1,
} = {}) {
  const fn = ICONS[name];
  if (!fn) throw new Error(`Icono desconocido: ${name}`);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.scale((size / 100) * scale, (size / 100) * scale);
  fn(ctx, { solid, bg, accent });
  ctx.restore();
}

export const ICON_NAMES = Object.keys(ICONS);
