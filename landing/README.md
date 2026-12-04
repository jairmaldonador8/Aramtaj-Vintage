# Aram Taj — landing estática

Versión estática (HTML + CSS + JS, sin build) de la web de Aram Taj, en inglés con opción de español.

## Páginas

- `index.html`: portada con zoom al anillo, catálogo de cartas por categoría, "Some pieces are simply too special…", New Arrivals, About me (con video), Workshop y pie.
- `shop.html`: colección completa con filtros por categoría (`shop.html?c=rings`, `necklaces`, `earrings`, `bracelets`, `brooches`, `home`).
- `curate.html`: "How I curate / Made to last", con video.

## Verla en local

```bash
python3 tools/serve.py 5179
```

Abre http://localhost:5179. El servidor desactiva el caché del navegador para ver siempre la última versión.

## Editar contenido

- **Productos de la colección:** lista `PRODUCTS` en `shop.js` (foto, categoría, nombre EN/ES, descripción y precio; `price: null` muestra "Price on request").
- **Textos en español:** cada texto en inglés lleva su traducción en el atributo `data-es`.
- **WhatsApp:** los enlaces `https://wa.me/` aún no tienen número.

## Pendiente

- Número de WhatsApp.
- Fotos para las categorías Brooches y Home.
- Sustituir la sección Workshop y los datos del pie (Taxco) que vienen de la plantilla anterior.

## Video de portada editado (hero film)

`video/hero-film-h.mp4` y `video/hero-film-v.mp4` (+ pósters `.jpg`): video real de la sesión con modelo, editado por Jair, en loop sin salto. Cómo ponerlo en la portada y todos los detalles en `tools/HERO-FILM.md`.
