# Motor de render: por qué ffmpeg y no libopenshot ni MLT

Se pidió comparar [libopenshot](https://github.com/openshot/libopenshot) con
[Shotcut](https://github.com/mltframework/shotcut) y elegir el más eficiente para esta tarea.

## Medición real

Hecha en este contenedor (Ubuntu 24.04, root, listas de apt al día), simulando la instalación:

| Opción | Paquetes apt | Headless | Notas |
|---|---:|---|---|
| `ffmpeg` | 111 | sí | Solo codifica y muxea |
| `python3-openshot` (libopenshot) | 121 | sí | NLE completo, bindings SWIG; +10 sobre ffmpeg |
| `melt` + `python3-mlt` (motor de Shotcut) | **228** | sí, `melt` es CLI | Mismo rol, el doble de peso |
| **Shotcut** (el repositorio enlazado) | — | **no** | **Es una app GUI Qt6**, no una librería |
| **`pip install imageio-ffmpeg`** | **0** (1 wheel, 76 MB) | sí | **ffmpeg 7.0.2 estático con libx264 y AAC** |

Primera aclaración: **Shotcut no es scriptable**. Es el editor de escritorio; lo que se puede
automatizar es su motor, **MLT**, un proyecto distinto. Y MLT cuesta el doble de paquetes que
libopenshot para hacer exactamente el mismo trabajo.

## El punto decisivo

Ninguno de los dos puede *generar* este video. libopenshot y MLT son motores de **composición de
material existente**: cortan, encadenan y keyframean clips que ya tienes. Aquí no hay material de
origen — las cintas reactivas al audio, la tipografía cinética, los iconos y las tarjetas son
**gráficos procedurales** que hay que dibujar de cero.

Y hay una segunda razón, más dura: el entregable tiene que **verse en un navegador** (GitHub Pages).
Ni libopenshot ni MLT corren en el navegador. En el mejor de los casos serían la etapa final de
codificación… que es justo lo que resuelve un único binario de ffmpeg.

## Lo elegido

- **Motor creativo:** Canvas 2D en el navegador. Sirve a la vez de sitio en Pages y de generador de
  frames, así que hay **una sola implementación** del aspecto visual.
- **Masterizado:** `ffmpeg` estático vía `pip install imageio-ffmpeg` — cero paquetes de sistema.

Entre los dos que se preguntaron, **libopenshot gana a MLT/Shotcut** para esta tarea: la mitad de
paquetes y bindings Python limpios.

## Cuándo sí merecería la pena libopenshot

El día que este video quiera **intercalar metraje real** —b-roll, un talking head, como hace la
referencia—, componer eso en Canvas es la herramienta equivocada y libopenshot es el paso natural.
El pipeline ya deja el trabajo hecho a medias para eso: `tools/render.mjs` produce una **secuencia de
imágenes** (`f00000.jpg`…) y un **WAV**, que es exactamente lo que consume un `Timeline` de
libopenshot como pista. Cambiar `tools/master.mjs` por un script Python con `openshot.Timeline` +
`FFmpegWriter` no obliga a tocar nada del motor.

## Por qué frames + ffmpeg y no MediaRecorder

MediaRecorder habría evitado ffmpeg del todo, pero graba **en tiempo real**: 60 segundos tardan 60
segundos, el ritmo de frames depende de la carga de la máquina y solo produce WebM. El render
determinista:

- no pierde ni un frame: cada uno se dibuja con `renderFrame(ctx, n/fps)`, sin reloj de pared;
- produce **MP4 H.264/AAC**, que se reproduce en todos los navegadores, Safari e iOS incluidos;
- es reproducible: mismo commit, mismo archivo byte a byte.

El binario de ffmpeg que trae Playwright (`/opt/pw-browsers/ffmpeg-1011`) **no sirve**: está
compilado con `--disable-everything` y no tiene ningún códec de audio. Comprobado.

## Por qué al final sí hay un WebM

El plan inicial descartó el WebM: si el MP4 H.264/AAC se reproduce en todos los navegadores, un
segundo códec solo añade peso al repositorio. Al verificar la entrega apareció la evidencia que
desmiente ese razonamiento:

```
canPlayType('video/mp4; codecs="avc1.640028, mp4a.40.2"')  →  ""          (no soportado)
canPlayType('video/webm; codecs="vp9, opus"')              →  "probably"
```

Ese es el Chromium de Playwright. Los builds **open-source de Chromium no incluyen códecs
propietarios**, así que no reproducen H.264 — y no es un caso de laboratorio: varias distribuciones
de Linux empaquetan Chromium así, y algunos webviews embebidos también. Chrome, Edge, Safari y
Firefox sí traen H.264, de modo que el MP4 cubre a la inmensa mayoría, pero no a todos.

Se publican **las dos fuentes**, con el WebM primero en el `<video>`. El coste es un encode más y
unos megas en el repositorio; la ventaja es que ningún navegador se queda fuera — y que la
verificación automática puede comprobar la reproducción de verdad en lugar de darla por supuesta.

## Comandos

```bash
npm install                      # playwright
pip install imageio-ffmpeg       # ffmpeg estático
python3 -m http.server 8080 &    # el motor necesita servirse por http
npm run render                   # 1800 frames JPEG + score.wav → /tmp/ks-frames
npm run master                   # → media/coherencia-60s.mp4 + póster
```
