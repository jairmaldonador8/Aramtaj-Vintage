# Códigos QR — campaña "Winter Season · El Círculo"

Hechos por VANTA Creative Lab para Aramtaj Vintage.

| Archivo | Idioma | Destino |
|---|---|---|
| `qr-winter-circle-en.png` / `.svg` | Inglés | `https://aramtajvintage.com/en?circle=qr&utm_source=qr&utm_medium=print&utm_campaign=winter_circle` |
| `qr-winter-circle-es.png` / `.svg` | Español | `https://aramtajvintage.com/es?circle=qr&utm_source=qr&utm_medium=print&utm_campaign=winter_circle` |

Módulos en ónix `#100D0B` sobre marfil `#EFE6D6`, corrección de errores H (30%), zona de silencio de 4 módulos, PNG de 2000 px (300 dpi). El SVG es vectorial: úsalo para imprenta o cualquier tamaño grande.

## Dónde usarlos

- Tarjetas dentro del empaque de cada pedido (invitar a quien ya compró a unirse al Círculo).
- Stories y publicaciones de Instagram (el SVG o PNG sobre fondo marfil).
- Eventos, ferias y pop-ups: cartel o tarjeta en la mesa.

Tamaño mínimo impreso recomendado: 2.5 x 2.5 cm. Mantén el fondo marfil y la zona de silencio; no pongas texto ni logotipo encima del código. Usa el QR en inglés o en español según el público.

## Qué pasa al escanear

1. Se abre el sitio en el idioma del QR.
2. La tarjeta de bienvenida "Register & receive 10% off" aparece enseguida, aunque la persona ya la haya cerrado antes o ya se haya mostrado en esa sesión.
3. Si la persona ya se registró, ve directamente su código `CIRCLE10`.
4. La URL se limpia sola (se quita `circle=qr`, se conservan los `utm_*`).
5. Al registrarse, el correo se guarda en la lista de espera con `source: "qr"`.

## Cómo se mide en GA4

- Las visitas llegan atribuidas por los `utm_*`: fuente `qr`, medio `print`, campaña `winter_circle` (Adquisición > Campañas de tráfico).
- Evento `circle_popup_view` con `source = qr` cuando se muestra la tarjeta desde el QR.
- Evento `launch_list_signup` con `source = qr` cuando alguien se registra (en el Pixel cuenta como `Lead`). Márcalo como evento clave en GA4.
- Para separar QR de empaque, Stories o eventos, duplica el QR cambiando `utm_content` (por ejemplo `utm_content=empaque`) y regenera con el mismo estilo.

## Regenerar

Python con `qrcode` y `Pillow`: misma URL, `error_correction=ERROR_CORRECT_H`, borde de 4 módulos. Verifica siempre el resultado escaneándolo con un celular antes de imprimir.
