// PROYECTO: "Acción estacionaria" (60s). Solo datos — ninguna lógica de dibujo.
// Segundo video con el mismo motor: los tipos de escena viven en src/engine/scenes.js
// con el prefijo `as` (asHook, asCaminos, asAccion, asEstacionaria, asOutro) y `pasos`
// reutilizado con `steps: PASOS_ACCION`. Convención: *palabra* marca la palabra-ancla.
import { PASOS_ACCION } from '../engine/scenes.js';

export const project = {
  id: 'accion-estacionaria',
  title: 'Acción estacionaria: el camino que sigue la naturaleza',
  duration: 60,
  fps: 30,
  width: 1920,
  height: 1080,

  scenes: [
    { id: 'hook', type: 'asHook', start: 0, end: 6 },
    { id: 'caminos', type: 'asCaminos', start: 6, end: 16, circuitSeed: 35 },
    { id: 'accion', type: 'asAccion', start: 16, end: 27, circuitSeed: 41 },
    {
      id: 'estacionaria', type: 'asEstacionaria', start: 27, end: 41,
      circuitSeed: 47, ribbonIntensity: 0.9,
    },

    {
      id: 'ej1', type: 'pasos', start: 41, end: 44, active: 0, steps: PASOS_ACCION,
      circuitSeed: 53, ribbonIntensity: 0.7, ribbonY: 0.86, ribbonFade: 0.7,
    },
    {
      id: 'ej2', type: 'pasos', start: 44, end: 47, active: 1, steps: PASOS_ACCION,
      circuitSeed: 53, ribbonIntensity: 0.7, ribbonY: 0.86, ribbonFade: 0.7,
    },
    {
      id: 'ej3', type: 'pasos', start: 47, end: 50, active: 2, steps: PASOS_ACCION,
      circuitSeed: 53, ribbonIntensity: 0.75, ribbonY: 0.86, ribbonFade: 0.7,
    },

    {
      id: 'remate', type: 'payoff', start: 50, end: 55, ribbonIntensity: 1,
      lines: [
        { text: 'La naturaleza no prueba *todos* los caminos.', at: 0.3, until: 2.3, y: 0.26 },
        { text: 'Sigue el único donde la acción *no cambia*.',  at: 2.6, until: 4.6, y: 0.26 },
      ],
    },
    { id: 'cierre', type: 'asOutro', start: 55, end: 60 },
  ],

  // Subtítulos del registro claro. El hook, los ejemplos-ring y el remate llevan titular propio,
  // salvo los ejemplos (pasos), que sí muestran píldora.
  captions: [
    { start: 6.6,  end: 9.0,  text: 'Entre *ahora* y *después* hay muchas formas de llegar.' },
    { start: 9.3,  end: 11.6, text: 'Rectas, curvas, con paradas, con rodeos.' },
    { start: 11.9, end: 15.4, text: 'Cada camino es una historia distinta del movimiento.' },

    { start: 16.6, end: 19.6, text: 'A cada camino le corresponde un número: su *acción*.' },
    { start: 19.9, end: 23.4, text: 'Junta la energía de movimiento y la energía guardada,' },
    { start: 23.7, end: 26.6, text: 'instante a instante, a lo largo del camino.' },

    { start: 27.6, end: 30.6, text: 'Compara el camino real con uno *casi* igual.' },
    { start: 30.9, end: 34.0, text: 'Un poquito desplazado, un poquito distinto.' },
    { start: 34.3, end: 37.6, text: 'Ahí, la acción *casi* no cambia.' },
    { start: 37.9, end: 40.6, text: 'Por eso se llama *estacionaria*.' },

    { start: 41.6, end: 43.6, text: 'Un péndulo oscila por el camino *estacionario*.' },
    { start: 44.6, end: 46.6, text: 'La luz se dobla por el camino *estacionario*.' },
    { start: 47.6, end: 49.6, text: 'Los planetas orbitan por el camino *estacionario*.' },
  ],

  /**
   * Convergencia del visualizador: se cierra hacia el final de "estacionaria",
   * en eco visual con la idea de que ahí los caminos casi se confunden en uno.
   */
  alignKeys: [[0, 0], [16, 0], [27, 0.08], [32, 0.9], [41, 1], [60, 1]],

  // Instantes de corte: alimentan el zoom-punch y los whooshes del score.
  cuts: [6, 16, 27, 41, 44, 47, 50, 55],

  // Acentos musicales (campana) en los momentos de énfasis.
  accents: [0.9, 1.7, 3.2, 6.3, 16.1, 21.6, 27.05, 31.6, 35.6, 41.2, 44.2, 47.2, 50.3, 52.6, 55.05],
};

/** Interpolación suave de la pista `alignKeys`. */
export function alignAt(t) {
  const k = project.alignKeys;
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) {
    const [t0, v0] = k[i], [t1, v1] = k[i + 1];
    if (t >= t0 && t <= t1) {
      const u = (t - t0) / (t1 - t0);
      return v0 + (v1 - v0) * (u * u * (3 - 2 * u)); // smoothstep
    }
  }
  return k[k.length - 1][1];
}

/** Subtítulo activo en `t`, si lo hay. */
export function captionAt(t) {
  return project.captions.find((c) => t >= c.start && t <= c.end) || null;
}
