# Aram Taj — isotipo (AT entrelazado)

Isotipo oficial de la marca: monograma AT entrelazado, de alto contraste.

## Origen
- `source-original.pdf`: archivo vectorial original de Aram (nov 2026), 3 trazos de relleno.
- Todo el paquete se genera desde ese PDF con `build_from_pdf.py` (`python brand/isotipo/build_from_pdf.py`, requiere PyMuPDF y Pillow). No editar a mano los SVG/PNG ni el vector en línea de `src/components/brand-paths.ts`: se regeneran.
- Antes se usaba un vector trazado con potrace desde una captura escalada; quedó en el historial de git (commit 97dca74).

## Archivos
- `svg/aramtaj-isotipo.svg`: ajustado al trazo, `currentColor` (para código).
- `svg/aramtaj-isotipo-{ink|arena|marfil|white}.svg`: color fijo.
- `svg/aramtaj-isotipo-square-{color}.svg`: cuadrado transparente con área de respeto.
- `svg/aramtaj-isotipo-square-{fondo}-{color}.svg`: cuadrado con fondo de marca:
  onyx-arena (principal) · marfil-ink · velvet-marfil · cognac-marfil · arena-ink.
- `png/`: ajustados de 120 a 1920 px de ancho; cuadrados de 64 a 2048 px.
- `icons/`: favicon.ico (16/32/48), favicon-*.png, apple-touch-icon 180, icon 192/512, maskable 512.
- `social/`: foto de perfil 1080 (ónix, marfil, coñac).
- El script también actualiza `public/brand/aramtaj-isotipo*.svg` y `src/app/{icon.png,apple-icon.png,favicon.ico}`.

## Reglas
- Área de respeto: 25% del lado mayor por lado (incluida en las versiones `square`).
- Tiene trazos muy finos: debajo de 48 px se usa más grande dentro del cuadro (favicons ya ajustados) y siempre sobre fondo sólido.
- No separar la A y la T ni cambiar su entrelazado.
- Combinación principal: arena #DAC293 sobre ónix #100D0B.
