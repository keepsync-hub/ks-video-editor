// PROYECTO: "Ikigai" (60s). Solo datos — ninguna lógica de dibujo.
// Tercer video con el mismo motor: los tipos de escena viven en src/engine/scenes.js
// con el prefijo `ik` (ikHook, ikCirculos, ikPares, ikFalta, ikCentro, ikOutro) y `payoff`
// reutilizado para el remate. Convención: *palabra* marca la palabra-ancla.

export const project = {
  id: 'ikigai',
  title: 'Ikigai: donde se cruzan las cuatro preguntas',
  duration: 60,
  fps: 30,
  width: 1920,
  height: 1080,

  scenes: [
    { id: 'hook', type: 'ikHook', start: 0, end: 6 },
    {
      id: 'circulos', type: 'ikCirculos', start: 6, end: 17,
      circuitSeed: 12, ribbonIntensity: 0.6, ribbonY: 0.88, ribbonFade: 0.55,
    },
    {
      id: 'pares', type: 'ikPares', start: 17, end: 29,
      circuitSeed: 19, ribbonIntensity: 0.65, ribbonY: 0.88, ribbonFade: 0.55,
    },

    // Las cuatro carencias: tres círculos de cuatro. Mismo tipo de escena, distinto `active`.
    { id: 'falta1', type: 'ikFalta', start: 29, end: 33, active: 0, circuitSeed: 26, ribbonIntensity: 0.55, ribbonY: 0.9, ribbonFade: 0.45 },
    { id: 'falta2', type: 'ikFalta', start: 33, end: 37, active: 1, circuitSeed: 26, ribbonIntensity: 0.55, ribbonY: 0.9, ribbonFade: 0.45 },
    { id: 'falta3', type: 'ikFalta', start: 37, end: 41, active: 2, circuitSeed: 26, ribbonIntensity: 0.55, ribbonY: 0.9, ribbonFade: 0.45 },
    { id: 'falta4', type: 'ikFalta', start: 41, end: 45, active: 3, circuitSeed: 26, ribbonIntensity: 0.55, ribbonY: 0.9, ribbonFade: 0.45 },

    {
      id: 'centro', type: 'ikCentro', start: 45, end: 51,
      circuitSeed: 33, ribbonIntensity: 0.9, ribbonY: 0.9, ribbonFade: 0.6,
    },

    {
      id: 'remate', type: 'payoff', start: 51, end: 56, ribbonIntensity: 1,
      lines: [
        { text: 'El ikigai no se *elige*: se busca.',          at: 0.3, until: 2.3, y: 0.26 },
        { text: 'Está donde los cuatro círculos *se tocan*.',  at: 2.6, until: 4.6, y: 0.26 },
      ],
    },
    { id: 'cierre', type: 'ikOutro', start: 56, end: 60 },
  ],

  // Subtítulos del registro claro. El hook, el remate y el cierre llevan titular propio.
  captions: [
    { start: 6.6,  end: 9.2,  text: 'El *ikigai* es tu razón de ser.' },
    { start: 9.5,  end: 12.4, text: 'Se busca en el cruce de cuatro preguntas.' },
    { start: 12.7, end: 14.6, text: 'Lo que *amas*. En lo que eres *bueno*.' },
    { start: 14.9, end: 16.6, text: 'Lo que el mundo *necesita*. Por lo que te *pagan*.' },

    { start: 17.7, end: 20.0, text: 'Amas algo y se te da bien: eso es *pasión*.' },
    { start: 20.4, end: 22.8, text: 'Amas algo que el mundo necesita: *misión*.' },
    { start: 23.2, end: 25.6, text: 'Eres bueno y te lo pagan: *profesión*.' },
    { start: 26.0, end: 28.6, text: 'El mundo lo necesita y te lo pagan: *vocación*.' },

    { start: 29.6, end: 32.6, text: 'Amas, se te da bien y te pagan. Falta *el mundo*.' },
    { start: 33.6, end: 36.6, text: 'Amas, se te da bien y hace falta. Falta que te *paguen*.' },
    { start: 37.6, end: 40.6, text: 'Se te da bien, hace falta y te pagan. Pero no lo *amas*.' },
    { start: 41.6, end: 44.6, text: 'Lo amas, hace falta y te pagan. Pero no se te *da bien*.' },

    { start: 45.7, end: 48.0, text: 'Donde los cuatro se cruzan está el *ikigai*.' },
    { start: 48.4, end: 50.6, text: 'Ni satisfacción a medias, ni vacío: *plenitud*.' },
  ],

  /**
   * Convergencia del visualizador: las tres cintas se cierran en una sola justo cuando
   * los cuatro círculos se tocan en el centro — el mismo gesto que cuenta la escena.
   */
  alignKeys: [[0, 0], [17, 0], [29, 0.12], [45, 0.25], [48.2, 1], [60, 1]],

  // Instantes de corte: alimentan el zoom-punch y los whooshes del score.
  cuts: [6, 17, 29, 33, 37, 41, 45, 51, 56],

  // Acentos musicales (campana) en los momentos de énfasis.
  accents: [0.9, 1.8, 3.3, 6.3, 17.1, 19.9, 22.7, 25.5, 29.2, 33.2, 37.2, 41.2, 45.2, 46.5, 48.4, 51.3, 53.7, 56.05],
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
