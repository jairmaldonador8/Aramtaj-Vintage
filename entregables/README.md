# Entregables para Aram (no web) — VANTA Creative Lab · 25 nov 2026

Material para Aram que no forma parte del sitio. Todo va en inglés y firmado por VANTA Creative Lab. Cada carpeta trae un `build.py` que regenera el HTML; el PDF se exporta con `bash _shared/pdf.sh <html> <pdf>` (Chrome headless). Para revisar páginas: `python _shared/preview.py <pdf> <png>`.

| # | Carpeta | Qué se le manda a Aram | Estado |
|---|---|---|---|
| 01 | `01_politicas/` | `Aram-Taj-Policies-Review.pdf`: versión de revisión con 81 cambios marcados al margen y 23 preguntas. Más las 4 versiones limpias (Terms, Shipping, Returns, Privacy) marcadas como borrador | Espera respuestas de Aram y validación de un abogado. No es asesoría legal |
| 02 | `02_direccion-creativa/` | `Aram-Taj-Creative-Direction.pdf` (39 pp., horizontal): marca, benchmark, foto, video, orgánico, pauta (fase 3) y planner | Listo |
| 03 | `03_winter-season/` | `Aram-Taj-Winter-Season-Strategy.pdf` (20 pp.): calendario, oferta, Círculo, emails, guion de WhatsApp en EN/ES y responsabilidades | Listo; las fechas y decisiones van marcadas como `[[...]]` |
| 04 | `04_post-studio/` | `Aram-Taj-Post-Studio.html`: editor de posts tipo Canva con 14 plantillas y kit de marca descargable. Funciona sin internet | Listo |
| 05 | `05_papeleria/` | Hoja membretada y ficha de pieza en .docx editable y PDF, más las fuentes en `fuentes/` (licencia OFL) | Listo |

Insumos internos (no se mandan a Aram): `_research/benchmark-marketing-vintage.md`, `_research/policies-review.md` (en español, para Jair), `_research/policies-proposed.json` (fuente de las políticas) y `_assets/ref-ia/` (10 referencias de tomas generadas con Higgsfield; solo para documentos y siempre marcadas "AI reference").

## Para publicar las políticas en el sitio (después de que Aram las apruebe)
`01_politicas/policies-content.json` ya trae el texto limpio por política y la ruta `/en/policies/<slug>`. Falta:
- crear las páginas;
- redirigir desde `/pages/...`, que son las URLs que pidió Aram;
- poner los links en el footer;
- poner el aviso corto de privacidad bajo el pop-up del Círculo y el formulario;
- decidir el banner de cookies para GA4 y Pixel.
