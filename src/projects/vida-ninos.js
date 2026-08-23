// PROYECTO: "¿De qué se trata la vida?" (120 s, para niños de 10 años). Solo datos.
//
// Cuarto video con el mismo motor, y el primero que no explica una idea sino que sintetiza
// las tres anteriores hasta su principio de fondo:
//
//   · Acción estacionaria → entre dos puntos hay muchos caminos, pero el mundo sigue
//     siempre el que encaja: el que, si lo mueves un poquito, casi no cambia.
//   · Ikigai              → tu camino no viene puesto; se busca en el cruce de cuatro
//     preguntas, y con tres de las cuatro siempre cojea algo.
//   · Coherencia          → recorrerlo es que lo que piensas, lo que dices y lo que haces
//     apunten al mismo sitio, y eso se sostiene practicando cada día.
//
// El registro es el de un niño de diez años: frases cortas, nada de fórmulas, ningún
// concepto sin un dibujo que lo sostenga. La pregunta de abajo del diagrama no es "por lo
// que te pagan" sino "lo que te hace crecer" — el mismo sitio, sin hablar de dinero.
// Los tipos de escena viven en src/engine/scenes.js con el prefijo `ni`; `pasos` y `payoff`
// se reutilizan tal cual (`steps: NI_RESUMEN`). Convención: *palabra* marca la palabra-ancla.
import { NI_RESUMEN } from '../engine/scenes.js';

export const project = {
  id: 'vida-ninos',
  title: '¿De qué se trata la vida? — explicado a los diez años',
  duration: 120,
  fps: 30,
  width: 1920,
  height: 1080,

  scenes: [
    { id: 'hook', type: 'niHook', start: 0, end: 8 },

    // I. EL MUNDO — el camino que encaja.
    {
      id: 'caminos', type: 'niCaminos', start: 8, end: 20,
      circuitSeed: 12, ribbonIntensity: 0.55, ribbonY: 0.9, ribbonFade: 0.5,
    },
    {
      id: 'encaja', type: 'niEncaja', start: 20, end: 30,
      circuitSeed: 19, ribbonIntensity: 0.6, ribbonY: 0.9, ribbonFade: 0.5,
    },

    // II. TÚ — el camino que se busca.
    {
      id: 'eliges', type: 'niEliges', start: 30, end: 40,
      circuitSeed: 26, ribbonIntensity: 0.6, ribbonY: 0.9, ribbonFade: 0.5,
    },
    {
      id: 'preguntas', type: 'niPreguntas', start: 40, end: 58,
      circuitSeed: 33, ribbonIntensity: 0.6, ribbonY: 0.9, ribbonFade: 0.5,
    },
    {
      id: 'cruce', type: 'niCruce', start: 58, end: 69,
      circuitSeed: 40, ribbonIntensity: 0.85, ribbonY: 0.9, ribbonFade: 0.6,
    },
    // Las dos carencias: mismo tipo de escena, distinto `active`.
    { id: 'falta1', type: 'niFalta', start: 69, end: 73.5, active: 0, circuitSeed: 47, ribbonIntensity: 0.5, ribbonY: 0.92, ribbonFade: 0.4 },
    { id: 'falta2', type: 'niFalta', start: 73.5, end: 78, active: 1, circuitSeed: 47, ribbonIntensity: 0.5, ribbonY: 0.92, ribbonFade: 0.4 },

    // III. RECORRERLO — ser el mismo por dentro y por fuera.
    {
      id: 'columna', type: 'niColumna', start: 78, end: 90,
      circuitSeed: 54, ribbonIntensity: 0.75, ribbonY: 0.9, ribbonFade: 0.55,
    },
    {
      id: 'practica', type: 'niPractica', start: 90, end: 99,
      circuitSeed: 61, ribbonIntensity: 0.85, ribbonY: 0.9, ribbonFade: 0.6,
    },

    // IV. LAS TRES IDEAS, JUNTAS. `steps` reutiliza el tipo de escena `pasos`.
    { id: 'resumen1', type: 'pasos', start: 99,  end: 102, active: 0, steps: NI_RESUMEN, circuitSeed: 68, ribbonIntensity: 0.9, ribbonY: 0.9, ribbonFade: 0.6 },
    { id: 'resumen2', type: 'pasos', start: 102, end: 105, active: 1, steps: NI_RESUMEN, circuitSeed: 68, ribbonIntensity: 0.9, ribbonY: 0.9, ribbonFade: 0.6 },
    { id: 'resumen3', type: 'pasos', start: 105, end: 108, active: 2, steps: NI_RESUMEN, circuitSeed: 68, ribbonIntensity: 0.9, ribbonY: 0.9, ribbonFade: 0.6 },

    {
      id: 'remate', type: 'payoff', start: 108, end: 116, ribbonIntensity: 1,
      lines: [
        { text: 'La vida no se elige de *golpe*.', at: 0.4, until: 3.0, y: 0.26 },
        { text: 'Se *busca* un poco cada día.',    at: 3.3, until: 5.9, y: 0.26 },
        { text: 'Y se recorre siendo *tú*.',       at: 6.2, until: 7.9, y: 0.26 },
      ],
    },
    { id: 'cierre', type: 'niOutro', start: 116, end: 120 },
  ],

  // Subtítulos. El hook, el remate y el cierre llevan titular propio y no llevan píldora.
  captions: [
    { start: 8.9,  end: 12.0, text: 'Tira una pelota. Podría ir por *muchos* caminos.' },
    { start: 12.4, end: 15.6, text: 'Pero siempre va por *uno*. Y siempre por el mismo.' },
    { start: 16.0, end: 19.5, text: 'El mundo no los prueba todos: *va directo*.' },

    { start: 20.7, end: 23.8, text: '¿Qué tiene de especial ese camino?' },
    { start: 24.2, end: 27.0, text: 'Que si lo mueves un poquito, *casi no cambia*.' },
    { start: 27.4, end: 29.6, text: 'Está *encajado*, como una pieza.' },

    { start: 30.7, end: 34.0, text: 'Tú también vas de un sitio a otro: de *hoy* a quien serás.' },
    { start: 34.4, end: 37.2, text: 'Pero el tuyo no está dibujado. Lo *buscas* tú.' },
    { start: 37.6, end: 39.6, text: 'Se busca con cuatro *preguntas*.' },

    { start: 41.0, end: 44.0, text: 'Una: ¿qué te *encanta* hacer?' },
    { start: 44.5, end: 47.5, text: 'Dos: ¿qué se te *da bien*, aunque cueste?' },
    { start: 48.0, end: 51.0, text: 'Tres: ¿qué les *hace falta* a los demás?' },
    { start: 51.5, end: 54.6, text: 'Cuatro: ¿qué te hace *crecer* de verdad?' },
    { start: 55.0, end: 57.6, text: 'Cada pregunta es un *círculo*. Y se cruzan.' },

    { start: 58.8, end: 62.0, text: 'Donde se cruzan las cuatro está *tu camino*.' },
    { start: 62.4, end: 65.4, text: 'No es un premio que te dan: es un sitio que se *busca*.' },
    { start: 65.8, end: 68.6, text: 'En Japón tienen una palabra para eso: *ikigai*.' },

    { start: 69.6, end: 73.0, text: 'Te encanta y se te da bien… pero no le *sirve* a nadie.' },
    { start: 74.1, end: 77.5, text: 'Hace falta y se te da bien… pero no lo *disfrutas*.' },

    { start: 78.9, end: 82.2, text: 'Ya tienes camino. Falta lo difícil: *recorrerlo*.' },
    { start: 82.6, end: 85.8, text: 'Lo que piensas, lo que dices y lo que *haces*…' },
    { start: 86.2, end: 89.4, text: '…tienen que apuntar al *mismo sitio*.' },

    { start: 90.8, end: 94.0, text: '¿Sale a la primera? A nadie le sale a la *primera*.' },
    { start: 94.4, end: 98.6, text: 'Se *practica*: un poquito cada día, aunque no apetezca.' },

    { start: 99.5,  end: 101.8, text: 'El mundo va por el camino que *encaja*.' },
    { start: 102.5, end: 104.8, text: 'Tú buscas el tuyo con cuatro *preguntas*.' },
    { start: 105.5, end: 107.8, text: 'Y lo recorres siendo el *mismo*.' },
  ],

  /**
   * Convergencia del visualizador: las tres cintas se van juntando cuando los círculos se
   * cruzan y se cierran en una sola línea justo cuando la columna se alinea — pensar, decir
   * y hacer apuntando al mismo sitio.
   */
  alignKeys: [[0, 0], [20, 0], [40, 0.12], [58, 0.2], [62, 0.5], [69, 0.3], [78, 0.2], [85.8, 1], [120, 1]],

  // Instantes de corte: alimentan el zoom-punch y los whooshes del score.
  cuts: [8, 20, 30, 40, 58, 69, 73.5, 78, 90, 99, 102, 105, 108, 116],

  // Acentos musicales (campana) en los momentos de énfasis.
  accents: [
    0.9, 1.9, 3.2, 3.95, 4.7, 8.3,
    20.3, 24.4, 27.6, 30.3, 34.9,
    40.9, 44.4, 47.9, 51.4, 58.3, 59.4, 64.7,
    69.3, 73.8, 78.3, 85.9, 90.3, 94.7,
    99.3, 102.3, 105.3, 108.4, 111.7, 114.6, 116.1,
  ],

  // El score dura el doble que el de los otros tres: el latido y el riser se colocan aquí.
  beat: { calm: 20, warm: 90 },
  riser: { at: 105.4, dur: 2.9, gain: 0.10 },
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
