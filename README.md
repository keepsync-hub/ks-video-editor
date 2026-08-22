# ks-video-editor

Motor de timeline para vídeos explicativos que se dibujan **por código** —sin metraje, sin imágenes
de fondo— y el primer vídeo hecho con él: **Coherencia (60 s)**.

**▶ [Ver el vídeo](https://keepsync-hub.github.io/ks-video-editor/)** ·
[versión en vivo con visualizador interactivo](https://keepsync-hub.github.io/ks-video-editor/live.html)

---

## El vídeo

Sesenta segundos sobre qué es la coherencia: que **lo que pienso**, **lo que digo** y **lo que hago**
apunten al mismo sitio. Lo que sostiene esa alineación es la **disciplina**. Y de ahí nace el
autoconocimiento — **introspección** (identificar el problema), **retrospección** (entender el
problema) y **resolver el problema** — para encontrar mi camino y conocer quién soy.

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
index.html                  Reproductor simple del MP4
live.html                   Motor en vivo: canvas, visualizador, transporte
media/coherencia-60s.mp4    El vídeo (H.264/AAC, 1920×1080, 30 fps, 6,8 MB)
media/coherencia-60s.webm   Fuente alternativa (VP9/Opus, 2,7 MB)

src/engine/timeline.js      Modelo de tiempo, easings, zoom-punch
src/engine/draw.js          Primitivas: cintas, tarjetas, silueta, letterbox, grano, circuito
src/engine/icons.js         Los seis iconos del diagrama, dibujados en canvas
src/engine/text.js          Tipografía cinética y subtítulos palabra a palabra
src/engine/scenes.js        Registro de tipos de escena + el visualizador
src/engine/audio.js         Score procedural, espectro por fotograma, export WAV
src/engine/player.js        renderFrame(ctx, t) y el transporte

src/projects/coherencia.js  SOLO DATOS: guion, escenas, subtítulos, acentos

tools/render.mjs            Playwright → 1800 JPEG + score.wav
tools/master.mjs            ffmpeg → MP4 + póster
tools/shots.mjs             Capturas de control, una por escena
tools/serve.mjs             Servidor estático con soporte de rangos
tools/verify.mjs            Comprobaciones de entrega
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
- **Se publican dos fuentes.** El MP4 cubre Chrome, Safari, Firefox y Edge; el WebM cubre los builds
  de Chromium sin códecs propietarios, que no reproducen H.264. El detalle, en `docs/RENDER.md`.
- [`docs/ESTILO.md`](docs/ESTILO.md) — de dónde sale el estilo de edición y qué se descartó.
- [`docs/RENDER.md`](docs/RENDER.md) — por qué ffmpeg y no libopenshot ni MLT, con las cifras.
