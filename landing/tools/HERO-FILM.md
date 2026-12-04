# Hero film — video de portada editado (para Renata)

Video de portada que Jair editó con **metraje real** de la sesión con modelo (2 tomas 4K verticales grabadas por Jair). **Sin IA**: solo cortes, encuadre, fundidos de 0.6 s y una corrección de color leve. Es el mismo video que usa el sitio Next.js (`public/editorial/hero-film-*.mp4` en `main`/`arturo/catalogo-real`).

Esta nota vive en `landing/tools/`, que no se publica (`.vercelignore`).

## Archivos (ya en `landing/video/`)

| Archivo | Medida | Peso | Uso |
|---|---|---|---|
| `hero-film-h.mp4` | 1920×1080 (horizontal, recorte de la toma 4K) | 5.0 MB | pantallas anchas (ancho/alto > 1) |
| `hero-film-h.jpg` | 1920×1080 | 86 KB | póster del horizontal |
| `hero-film-v.mp4` | 1080×1920 (vertical, cuadro completo) | 4.5 MB | teléfono |
| `hero-film-v.jpg` | 1080×1920 | 84 KB | póster del vertical |

- 12.3 s, H.264 High, 30 fps, **sin audio**, `faststart` (empieza a reproducirse antes de bajar completo).
- **Loop sin salto:** el último cuadro sigue al primero (se recortaron los primeros 0.6 s), así que con `loop` no se nota el reinicio.
- Nombres con la misma convención `-h` / `-v` que `portada-h` / `portada-v`.

## Cómo ponerlo en la portada

`landing/hero-video.js` ya elige horizontal o vertical según la pantalla. Basta con cambiar la ruta en `pick()`:

```js
const src = innerWidth / Math.max(1, innerHeight) > 1 ? 'video/hero-film-h' : 'video/hero-film-v';
```

y el póster inicial en `index.html`:

```html
<video class="hero__vid" autoplay muted loop playsinline preload="auto"
       poster="video/hero-film-h.jpg" aria-hidden="true"></video>
```

Sube el `?v=` de `hero-video.js` en `index.html` para que el navegador no use la versión vieja.

### Comportamiento que tiene en el sitio Next.js (opcional, por si se quiere igual)

- Siempre en bucle, **también con `prefers-reduced-motion`** (pedido de Jair).
- Si el navegador lo pausa (pestaña en segundo plano, ahorro de energía, iOS en modo de bajo consumo) se reanuda solo: `play()` en `visibilitychange`, `pageshow`, primer `touchstart`/`scroll` y al volver a verse (IntersectionObserver).
- El video aparece con un fundido solo cuando ya está reproduciéndose (evento `playing`), así nunca se ve negro; el póster/foto queda debajo.
- Encuadre: `object-fit: cover` a pantalla completa.

## Cómo se hizo (por si hay que rehacerlo)

`landing/tools/hero-film-build.sh` (ffmpeg). Uso: `build.sh wide salida.mp4` o `build.sh tall salida.mp4`. Las rutas de las tomas originales (`.MOV`) apuntan a la carpeta de Descargas de Jair: pídeselas si hay que volver a cortarlo. Corrección de color: `eq=contrast=1.04:saturation=0.95:gamma=0.98,colorbalance=rs=-0.02:bs=0.015` (la misma que en los reels).

## Contexto del proyecto

Todo el contexto del proyecto (estrategia, catálogo, marca, decisiones) está en `CLAUDE.md` en la raíz del repo. Reglas que aplican aquí: **no usar IA en imágenes ni video de joyería**, y todo lo que vea la clienta va firmado por VANTA Creative Lab.
