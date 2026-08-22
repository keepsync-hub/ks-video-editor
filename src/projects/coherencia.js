// PROYECTO: "Coherencia" (60s). Solo datos — ninguna lógica de dibujo.
// Otro video con el mismo estilo = otro fichero como este, sin tocar src/engine/.
// Convención: *palabra* marca la palabra-ancla (negrita + tinta plena).

export const project = {
  id: 'coherencia',
  title: 'Coherencia: pensar, decir y hacer alineados',
  duration: 60,
  fps: 30,
  width: 1920,
  height: 1080,

  scenes: [
    {
      id: 'hook', type: 'hook', start: 0, end: 6,
    },
    { id: 'fractura', type: 'fracture', start: 6, end: 13, circuitSeed: 5 },
    { id: 'coherencia', type: 'coherencia', start: 13, end: 21, circuitSeed: 9, ribbonIntensity: 0.85 },
    { id: 'disciplina', type: 'disciplina', start: 21, end: 28, circuitSeed: 14, ribbonIntensity: 0.8, ribbonY: 0.86, ribbonFade: 0.75 },

    { id: 'paso1', type: 'pasos', start: 28, end: 36, active: 0, circuitSeed: 21, ribbonIntensity: 0.7, ribbonY: 0.86, ribbonFade: 0.7 },
    { id: 'paso2', type: 'pasos', start: 36, end: 43, active: 1, circuitSeed: 21, ribbonIntensity: 0.7, ribbonY: 0.86, ribbonFade: 0.7 },
    { id: 'paso3', type: 'pasos', start: 43, end: 50, active: 2, circuitSeed: 21, ribbonIntensity: 0.75, ribbonY: 0.86, ribbonFade: 0.7 },

    {
      id: 'remate', type: 'payoff', start: 50, end: 56, ribbonIntensity: 1,
      lines: [
        { text: 'Para encontrar mi camino',  at: 0.5, until: 2.3, y: 0.26 },
        { text: 'y conocer *quién soy*.',    at: 2.95, until: 5.7, y: 0.26 },
      ],
    },
    { id: 'cierre', type: 'outro', start: 56, end: 60 },
  ],

  // Subtítulos del registro claro. El hook y el remate llevan titular propio.
  captions: [
    { start: 6.5,  end: 9.2,  text: 'Piensas una cosa, dices otra y haces una tercera.' },
    { start: 9.4,  end: 10.7, text: 'Tres ejes tirando en direcciones distintas.' },
    { start: 11.0, end: 12.8, text: 'Y esa distancia se paga en *confianza*.' },

    { start: 13.5, end: 16.0, text: 'Coherencia es que los tres apunten al mismo sitio.' },
    { start: 16.3, end: 18.4, text: 'Lo que pienso. Lo que digo. Lo que hago.' },
    { start: 18.7, end: 20.8, text: 'Una sola dirección.' },

    { start: 21.5, end: 24.2, text: 'Lo que sostiene esa alineación se llama *disciplina*.' },
    { start: 24.5, end: 27.7, text: 'No es motivación: es volver al eje cada día.' },

    { start: 28.6, end: 31.4, text: 'De la coherencia nace el autoconocimiento.' },
    { start: 31.7, end: 35.5, text: '*Introspección*: mirar dentro e identificar el problema.' },

    { start: 36.6, end: 42.4, text: '*Retrospección*: mirar atrás y entender de dónde viene.' },

    { start: 43.6, end: 49.4, text: 'Y solo entonces puedes *resolverlo* de verdad.' },
  ],

  /**
   * Convergencia del visualizador: 0 = tres cintas desfasadas (incoherencia),
   * 1 = una sola línea. Se cierra justo cuando la columna se alinea.
   */
  alignKeys: [[0, 0], [6, 0], [13, 0.06], [15.6, 1], [60, 1]],

  // Instantes de corte: alimentan el zoom-punch y los whooshes del score.
  cuts: [6, 13, 21, 28, 36, 43, 50, 56],

  // Acentos musicales (campana) en los momentos de énfasis.
  accents: [0.45, 1.07, 1.69, 3.95, 10.9, 15.4, 21.6, 28.3, 36.3, 43.3, 50.4, 56.2],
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
