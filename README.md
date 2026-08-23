# ks-video-editor

Motor de timeline para vídeos explicativos que se dibujan **por código** —sin metraje, sin imágenes
de fondo— y cuatro vídeos hechos con él: **¿De qué se trata la vida? (2 min)**, **Coherencia
(60 s)**, **Acción estacionaria (60 s)** e **Ikigai (60 s)**.

**▶ [Ver los vídeos](https://keepsync-hub.github.io/ks-video-editor/)**

---

## ¿De qué se trata la vida?

Dos minutos que **no explican una idea nueva: sintetizan las tres anteriores** y las cuentan con
palabras de diez años. Cada una, reducida a su principio de fondo:

| Vídeo | Principio | Cómo se dice a los diez años |
|---|---|---|
| Acción estacionaria | El camino real es el estacionario: `δS = 0` | Entre dos puntos hay muchos caminos, pero el mundo va siempre por el que **encaja** — el que, si lo mueves un poquito, casi no cambia |
| Ikigai | La razón de ser está en el cruce de cuatro preguntas | Tu camino **no viene puesto**: se busca donde se cruzan qué te encanta, qué se te da bien, qué les hace falta a los demás y qué te hace crecer |
| Coherencia | Pensamiento, palabra y acción alineados, sostenidos por la disciplina | **Recorrerlo** es que lo que piensas, lo que dices y lo que haces apunten al mismo sitio, y eso se practica un poquito cada día |

La síntesis es el orden: el mundo tiene caminos que encajan, tú buscas el tuyo, y lo recorres siendo
el mismo por dentro y por fuera. La cuarta pregunta del diagrama no es "por lo que te pagan" sino
**lo que te hace crecer** — el mismo sitio del círculo, sin hablar de dinero a un niño.

| t | Escena |
|---|---|
| 0–8 s | ¿De qué se trata la vida? |
| 8–20 s | Muchos caminos, pero siempre ocurre uno |
| 20–30 s | Muévelo un poquito: es el que encaja |
| 30–40 s | Tu camino no viene puesto |
| 40–58 s | Las cuatro preguntas |
| 58–69 s | Donde se cruzan: tu camino (*ikigai*) |
| 69–78 s | Si falta una, algo cojea (dos ejemplos) |
| 78–90 s | Ser el mismo por dentro y por fuera |
| 90–99 s | Práctica: un poquito cada día |
| 99–108 s | Las tres ideas, juntas |
| 108–116 s | No se elige de golpe: se busca |
| 116–120 s | Cierre |

[Versión en vivo](https://keepsync-hub.github.io/ks-video-editor/live-vida.html) · guion en
`src/projects/vida-ninos.js` · escenas nuevas (`niHook`, `niCaminos`, `niEncaja`, `niEliges`,
`niPreguntas`, `niCruce`, `niFalta`, `niColumna`, `niPractica`, `niOutro`) en
`src/engine/scenes.js`; el resumen final reutiliza `pasos` y el remate, `payoff`.

**Es el primero que dura el doble.** El score tenía dentro dos instantes cosidos a los 60 s —dónde
se acelera el latido y dónde entra el riser—; ahora los pone el guion (`beat` y `riser`), con los
valores de antes por defecto, así que los tres vídeos de un minuto suenan exactamente igual.

## Ikigai

Sesenta segundos sobre el **ikigai**: tu razón de ser, que se busca en el cruce de cuatro preguntas
—**lo que amas**, **en lo que eres bueno**, **lo que el mundo necesita** y **por lo que te pagan**—.
Donde se cruzan de dos en dos aparecen la *pasión*, la *misión*, la *profesión* y la *vocación*. Con
tres de las cuatro siempre falta algo: satisfacción pero sensación de inutilidad, placer sin
compensación económica, comodidad pero vacío, emoción pero incertidumbre. El ikigai está donde se
tocan las cuatro.

| t | Escena |
|---|---|
| 0–6 s | ¿Por qué te levantas cada mañana? |
| 6–17 s | Las cuatro preguntas |
| 17–29 s | Donde dos se cruzan |
| 29–33 s | Satisfacción, pero inutilidad |
| 33–37 s | Placer, pero sin cobrar |
| 37–41 s | Comodidad, pero vacío |
| 41–45 s | Emoción, pero incertidumbre |
| 45–51 s | El centro: ikigai |
| 51–56 s | No se elige: se busca |
| 56–60 s | Cierre |

[Versión en vivo](https://keepsync-hub.github.io/ks-video-editor/live-ikigai.html) · guion en
`src/projects/ikigai.js` · escenas nuevas (`ikHook`, `ikCirculos`, `ikPares`, `ikFalta`, `ikCentro`,
`ikOutro`) en `src/engine/scenes.js`, junto a las de los otros dos vídeos, sin tocar el resto del
motor.

**Los cuatro círculos se pintan en `multiply`.** No hay una capa por región: los solapes —y con
ellos la pasión, la misión, la profesión, la vocación y el propio ikigai— se oscurecen solos, igual
que en el diagrama del que sale el vídeo.

## Acción estacionaria

Sesenta segundos sobre el principio de acción estacionaria: entre dos instantes hay infinitos
caminos posibles, y a cada uno le corresponde un número, su **acción**. El camino que sigue de
verdad la naturaleza es el **estacionario** — aquel en el que, al variarlo un poco, la acción casi
no cambia. Así se mueve un péndulo, así se dobla la luz, así orbitan los planetas.

| t | Escena |
|---|---|
| 0–6 s | Entre dos instantes |
| 6–16 s | Muchos caminos posibles |
| 16–27 s | A cada camino, un número |
| 27–41 s | El camino estacionario |
| 41–44 s | El péndulo |
| 44–47 s | La luz al doblarse |
| 47–50 s | Los planetas |
| 50–55 s | No prueba todos los caminos |
| 55–60 s | Cierre |

[Versión en vivo](https://keepsync-hub.github.io/ks-video-editor/live-accion.html) · guion en
`src/projects/accion-estacionaria.js` · escenas nuevas (`asHook`, `asCaminos`, `asAccion`,
`asEstacionaria`, `asOutro`) en `src/engine/scenes.js`, junto a las de Coherencia, sin tocar el
resto del motor.

## Coherencia

Sesenta segundos sobre qué es la coherencia: que **lo que pienso**, **lo que digo** y **lo que hago**
apunten al mismo sitio. Lo que sostiene esa alineación es la **disciplina**. Y de ahí nace el
autoconocimiento — **introspección** (identificar el problema), **retrospección** (entender el
problema) y **resolver el problema** — para encontrar mi camino y conocer quién soy.

[Versión en vivo](https://keepsync-hub.github.io/ks-video-editor/live.html)

| t | Escena |
|---|---|
| 0–6 s | Los tres ejes |
| 6–13 s | Incoherencia: desalineados |
| 13–21 s | Coherencia: la columna se alinea |
| 21–28 s | Disciplina: el eje que la sostiene |
| 28–36 s | Introspección |
| 36–43 s | Retrospección |
| 43–50 s | Resolver el problema |
| 50–56 s | Encontrar mi camino |
| 56–60 s | Cierre |

**El visualizador es la tesis.** Las cintas doradas del fondo no son decoración: son tres —
*pensamiento*, *palabra*, *acción* — moduladas por tres bandas de frecuencia del score. Arrancan
desfasadas y con distinta amplitud, y **convergen en una sola línea** justo cuando la columna se
alinea en pantalla.

## La invariante

> **`renderFrame(ctx, t)` es una función pura de `t`.** Sin estado acumulado entre fotogramas.

De ahí sale todo lo demás gratis: reproducción en vivo, *scrub*, render determinista, pruebas por
captura y —lo importante— **que el MP4 exportado sea idéntico a lo que se ve en la web**.

El corolario está en el audio: en lugar de un `AnalyserNode` en vivo (que no es reproducible), el
score se renderiza en un `OfflineAudioContext` y se mide su energía por banda **fotograma a
fotograma**. El visualizador lee ese array en ambos modos.

## Estructura

```
index.html                          Reproductor simple: los cuatro MP4, uno debajo del otro
live.html                           Motor en vivo de "Coherencia": canvas, visualizador, transporte
live-accion.html                    Motor en vivo de "Acción estacionaria"
live-ikigai.html                    Motor en vivo de "Ikigai"
live-vida.html                      Motor en vivo de "¿De qué se trata la vida?"
media/vida-ninos-120s.mp4           "¿De qué se trata la vida?" (H.264/AAC, 1920×1080, 30 fps)
media/vida-ninos-120s.webm          Fuente alternativa (VP9/Opus)
media/coherencia-60s.mp4            "Coherencia" (H.264/AAC, 1920×1080, 30 fps, 6,8 MB)
media/coherencia-60s.webm           Fuente alternativa (VP9/Opus, 2,7 MB)
media/accion-estacionaria-60s.mp4   "Acción estacionaria" (H.264/AAC, 1920×1080, 30 fps)
media/accion-estacionaria-60s.webm  Fuente alternativa (VP9/Opus)
media/ikigai-60s.mp4                "Ikigai" (H.264/AAC, 1920×1080, 30 fps, 7,6 MB)
media/ikigai-60s.webm               Fuente alternativa (VP9/Opus, 3,0 MB)

src/engine/timeline.js      Modelo de tiempo, easings, zoom-punch
src/engine/draw.js          Primitivas: cintas, tarjetas, silueta, letterbox, grano, circuito
src/engine/icons.js         Los iconos de ambos diagramas, dibujados en canvas
src/engine/text.js          Tipografía cinética y subtítulos palabra a palabra
src/engine/scenes.js        Registro de tipos de escena + el visualizador (los tres vídeos)
src/engine/audio.js         Score procedural, espectro por fotograma, export WAV
src/engine/player.js        renderFrame(ctx, t) y el transporte

src/projects/coherencia.js           SOLO DATOS: guion, escenas, subtítulos, acentos
src/projects/accion-estacionaria.js  SOLO DATOS: idem, para el segundo vídeo
src/projects/ikigai.js               SOLO DATOS: idem, para el tercer vídeo
src/projects/vida-ninos.js           SOLO DATOS: idem, para el vídeo de dos minutos

tools/render.mjs            Playwright → 1800 JPEG + score.wav (KS_URL elige qué vídeo)
tools/master.mjs            ffmpeg → MP4 + póster (OUT_NAME el nombre, POSTER_AT el instante)
tools/shots.mjs             Capturas de control, una por escena
tools/serve.mjs             Servidor estático con soporte de rangos
tools/verify.mjs            Comprobaciones de entrega, para los cuatro vídeos
```

## Hacer otro vídeo con el mismo estilo

Añade un fichero a `src/projects/`. Son **datos puros**: escenas, subtítulos, acentos musicales y la
pista de convergencia del visualizador. No hay que tocar nada de `src/engine/`.

```js
export const project = {
  duration: 45, fps: 30, width: 1920, height: 1080,
  scenes: [
    { id: 'apertura', type: 'hook', start: 0, end: 5 },
    { id: 'idea',     type: 'pasos', start: 5, end: 20, active: 0 },
    // …
  ],
  captions: [{ start: 5.5, end: 9, text: 'Con *negrita* en la palabra clave.' }],
  alignKeys: [[0, 0], [12, 1]],
  cuts: [5, 20], accents: [0.4, 5.2],
};
```

En el guion, `*palabra*` marca la palabra-ancla: se pinta en tinta plena y en negrita, el resto del
texto queda atenuado.

## Construir

```bash
npm install                    # playwright
pip install imageio-ffmpeg     # ffmpeg estático (un wheel, sin apt)
npm run serve &                # el motor usa módulos ES: necesita http, no file://
npm run build                  # render + master → media/coherencia-60s.{mp4,webm}
npm run build:accion           # ídem para "Acción estacionaria"
npm run build:ikigai           # ídem para "Ikigai"
npm run build:vida             # ídem para "¿De qué se trata la vida?" (3600 frames)
npm run verify                 # comprueba reproducción, timeline y subtítulos
```

`npm run render` y `npm run master` se pueden lanzar por separado. `node tools/shots.mjs <dir>
"1,8,17"` saca capturas de control en los instantes que le pidas. `SKIP_WEBM=1 npm run master`
se salta el segundo encode, que es el paso lento.

## Publicar en GitHub Pages

Los ficheros se sirven desde la **raíz** del repositorio (hay un `.nojekyll`). Una vez fusionado en
`main`: **Settings → Pages → Deploy from a branch → `main` → `/ (root)`**.

## Notas

- **Sin peticiones externas en tiempo de ejecución.** Las cinco fuentes (Inter, Caveat, Parisienne;
  296 KB, licencia OFL) se sirven desde `assets/fonts/`. Esto no es solo higiene: garantiza que el
  render headless use exactamente las mismas fuentes que la web.
- **El vídeo funciona en mudo.** La tipografía lleva el mensaje entera; el audio refuerza.
- **El vídeo de dos minutos es el mismo motor.** No hay una rama para vídeos largos: `duration: 120`
  en el guion y ya. Lo único que hizo falta parametrizar fue el score.
- **Se publican dos fuentes por vídeo.** El MP4 cubre Chrome, Safari, Firefox y Edge; el WebM cubre los builds
  de Chromium sin códecs propietarios, que no reproducen H.264. El detalle, en `docs/RENDER.md`.
- [`docs/ESTILO.md`](docs/ESTILO.md) — de dónde sale el estilo de edición y qué se descartó.
- [`docs/RENDER.md`](docs/RENDER.md) — por qué ffmpeg y no libopenshot ni MLT, con las cifras.
