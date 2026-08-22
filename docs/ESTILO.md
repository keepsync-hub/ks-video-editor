# Análisis del estilo de edición

Video de referencia: **"Los 12 Modales Que Aumentan Tu Valor…"**, canal *Adrià Solà Pastor*
(`youtu.be/LvAPrhUKMZg`).

## Cómo se analizó

La API interna de YouTube bloquea esta IP (`LOGIN_REQUIRED`) y los proxies Invidious/Piped están
caídos, así que la descarga del audio falló. Sí se obtuvo el **storyboard** (5 hojas de sprites,
~100 frames), que junto con la miniatura, dos capturas aportadas y los tres frames automáticos de
YouTube (`hq1/2/3`) dan cobertura del video completo.

> El material de referencia **no se versiona**: es obra de un tercero. Vive en `.cache/`, ignorado
> por git. Este documento solo recoge las conclusiones.

## Una corrección importante

La primera lectura, hecha solo sobre la miniatura, fue **equivocada**: la miniatura es negra con una
caja roja y tipografía ultra-bold, y de ahí se dedujo un video oscuro y dramático. Los frames del
cuerpo desmienten eso. **La miniatura no representa el video**: es una pieza aparte, diseñada para
el clic. No se imita.

## Proporciones reales del montaje

| Registro | Peso | ¿Reproducible aquí? |
|---|---|---|
| Talking head (estudio cálido, letterbox) | ~70 % | No — no hay presentador |
| B-roll de cine con palabra en script caligráfico | ~15 % | No — metraje con derechos |
| **Siluetas a contraluz sobre rojo profundo** | ~10 % | **Sí — es procedural** |
| **Mapa mental claro (tarjetas, cintas, manuscrita)** | ~5 % | **Sí** |

Los dos registros que dominan el original dependen de material que este proyecto no tiene. La
decisión fue **quedarse con los dos que sí se pueden dibujar por código** y darles el peso que en el
original tienen los otros dos. Se conserva así la *gramática* del montaje —alternancia entre un
registro explicativo claro y uno dramático oscuro— sin fingir un metraje inexistente.

## Rasgos que sí se replican

**Registro claro (explicativo).**
- Fondo casi blanco con **cintas gruesas y difuminadas** cruzando en curvas suaves.
- **Tarjetas redondeadas** con sombra suave y contorno de acento.
- **Conectores finos** y flechas tipo mapa mental.
- Títulos de sección en **fuente manuscrita con subrayado dibujado a mano**.
- Cuerpo de texto con **negritas selectivas**: la palabra clave en tinta plena, el resto atenuado.
- Rótulos en **versalitas muy espaciadas**.

**Registro dramático.**
- **Siluetas negras a contraluz** sobre un degradado rojo radial, con filo de luz.
- **Barras letterbox** arriba y abajo.
- Viñeta marcada y grano.
- Palabra de cierre en **script caligráfico**.

**Constantes de montaje.**
- Cortes secos y frecuentes; **zoom-punch** de ~3 % en cada corte.
- Entrada de elementos con escala + rebote corto (`outBack`).
- **Subtítulos en píldora clara**, centrados abajo, revelados **palabra a palabra**.
- Estructura de lista numerada, un concepto por plano.

## Traducción a decisiones

| Rasgo del original | Decisión en este video |
|---|---|
| Cintas decorativas de fondo | Las cintas **son el visualizador**: tres, desfasadas, convergen en una |
| PIP del presentador | No hay presentador; el peso rítmico lo llevan la columna y los anillos |
| Caja de color en la miniatura | Descartada: no aparece en el video |
| Paleta blanca y azul del canal | Sustituida por la del diagrama de conceptos (crema, navy, oro) |
| B-roll de cine | Registro rojo de siluetas, dibujado por código |

## Paleta y tipografía

| Rol | Valor |
|---|---|
| Papel | `#F7F5F0` con halo blanco radial |
| Tinta / navy | `#1B2A4A` |
| Oro | `#C2A366` · claro `#DCC48E` · profundo `#9C7F44` |
| Cinta | `#CDAE74` |
| Rojo dramático | núcleo `#7E1220` → borde `#1A0206` |
| Display | Inter 900, tracking cerrado |
| Manuscrita | Caveat 700 |
| Script | Parisienne |
| Cuerpo | Inter 400/700 |

Las cinco fuentes se sirven desde `assets/fonts/` (296 KB, licencia OFL). No hay ninguna petición de
red externa en tiempo de ejecución — y así el MP4 exportado coincide exactamente con la web.
