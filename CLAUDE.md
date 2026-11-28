# Aramtaj Vintage — CLAUDE.md

Contexto del proyecto para Claude Code. Léelo completo antes de tocar código. Si algo aquí contradice una instrucción de Jair en la sesión, gana Jair; actualiza este archivo cuando una decisión cambie.

## 1. Qué es esto

Sitio ecommerce a la medida para **Aramtaj Vintage** (Instagram: "Vintage Bijoux by Aram Taj"), negocio de joyería vintage firmada (60s–90s, piezas curadas en Europa, ~95% firmadas). Cada pieza es única (1 of 1).

- **Clienta:** Aram Taj.
- **Quién construye:** Jair (VANTA Creative Lab). Todo material que vea la clienta va firmado por **VANTA Creative Lab**, no VITA Studio.
- **Dominio:** aramtajvintage.com (comprado en Shopify).
- **Hoy vende:** solo por Stories + DM de Instagram. Su Shopify actual (tema Horizon) tiene 2 piezas publicadas, 8 de 11 colecciones vacías y errores; no se migra nada de ese tema, se construye desde cero.

## 2. Estrategia (no cambiarla sin preguntar)

Es paso a paso. **No hay checkout en México.**

| Paso | Qué pasa | Estado |
|---|---|---|
| 1 · Ahora | Sitio en código, catálogo permanente, venta por WhatsApp. Lanzamos en México primero. SEO, GA4, Search Console y Meta Pixel desde el día uno. Anuncio "Moving to the USA" + lista de espera. | En construcción |
| 2 · Lanzamiento en EE. UU. (~1–2 meses) | Aram se muda a EE. UU. Shopify Payments en EE. UU., checkout en USD, envíos e impuestos de EE. UU. Mismo sitio y dominio. Se cotiza aparte. | Planeado, no construir aún |
| 3 · Después | Meta Ads y crecimiento. Servicio aparte, opcional. | Fuera de alcance |

**Por qué así:** lanzar checkout en México y mudarse semanas después obligaría a rehacer Payments, moneda, banco, envíos e impuestos.

**Regla de oro:** todo lo del paso 1 debe sobrevivir al paso 2 sin rediseño. El día del launch en EE. UU. solo se agrega carrito + checkout.

## 3. Arquitectura

```
Fuente de catálogo (hoy: data/products.json · después: Shopify Admin API)
        ↓  src/lib/catalog (interfaz única)
Repo Next.js (GitHub) → Vercel
        ↓
aramtajvintage.com  (DNS en Shopify apuntando a Vercel)
        ↓
Botón "Ask about this piece" → WhatsApp con mensaje prellenado
```

**Decisión vigente (nov 2026):** construimos el sitio primero **sin conexión a Shopify**. El catálogo sale de `data/products.json` con la misma forma de datos que vendría de Shopify (producto + metafields `custom.*`). Toda lectura pasa por `src/lib/catalog`; los componentes nunca leen el JSON directo. Conectar Shopify = implementar `src/lib/catalog/shopify.ts` y cambiar `CATALOG_SOURCE=shopify`, sin tocar componentes.

- Shopify será la base de datos de productos: Aram sube/edita piezas en el admin (tienda con contraseña, sin tema publicado). No borrar nada de la tienda.
- Lectura: app del Dev Dashboard (dev.shopify.com/dashboard) con permisos de lectura de productos, inventario y metafields. GraphQL Admin API. Token solo en servidor.
- Revalidación: webhooks `products/create|update|delete`, `inventory_levels/update` → route handler con verificación HMAC → `revalidateTag`.
- Dominio: Shopify admin → Settings → Domains → DNS: A raíz y CNAME www a los valores de Vercel. Aram sigue pagando su plan de Shopify (ahí vive el dominio).

### Riesgos a validar
- **Plan de Shopify** (~$7 USD/mes, probablemente Starter): probar que el token lee productos y metafields. Si no, se queda el JSON.
- **Paso 2:** checkout headless pedirá plan Basic.
- **Correo en el dominio:** revisar registros MX antes de mover DNS.

## 4. Stack

Next.js (App Router) + TypeScript · Tailwind CSS v4 · Shopify GraphQL Admin API (después) · Vercel · GA4, Search Console, Meta Pixel · GitHub. Entorno de Jair: Windows, VS Code + Claude Code.

### Variables de entorno (`.env.local`, nunca commitear) — ver `.env.example`

## 5. Modelo de datos de cada pieza

Tipo canónico: `src/lib/catalog/types.ts`.

| Campo | Fuente Shopify | Notas |
|---|---|---|
| Nombre | `title` | Designer-first |
| Precio | variant price | USD (§10) |
| Fotos | media | En modelo |
| Descripción | `descriptionHtml` | |
| Diseñador | `custom.designer` | Filtro principal |
| Década | `custom.decade` | Filtro |
| Origen | `custom.origin` | |
| Materiales | `custom.materials` | |
| Condición | `custom.condition` | Etiqueta visible |
| Medidas (cm) | `custom.measurements` | |
| Cierre | `custom.clasp` | |
| Tipo de arete | `custom.earring_type` | clip / pierced. Filtro |
| Estado | `custom.sale_status` | available · reserved · sold |

`reserved` = Aram la está cerrando por WhatsApp. `sold` = pasa al Archive. La definición final de metafields se confirma con Jair antes de crearlos en Shopify.

## 6. Venta por WhatsApp (paso 1)

- **"Reserve this piece" (28 nov 2026, Jair), por fases** (detalle en `purchase-action.tsx`): **Paso 1:** botón negro RESERVE THIS PIECE (abre el panel listo para comprar → WhatsApp) + fila Add to bag/♡ + link discreto ASK A QUESTION (abre el panel en "medidas o estado") + nota "Aram confirma disponibilidad, envío y pago por WhatsApp". **Paso 2:** RESERVE pasa a ADD TO BAG (carrito Shopify en USD); ASK A QUESTION se queda como concierge por WhatsApp; "reserved" también cubre una pieza retenida en un checkout. **Paso 3:** opcional BOOK A VIEWING / cita privada. Lo de abajo describe el panel, que sigue igual.
- Botón "Ask about this piece" → abre el panel `inquiry-sheet.tsx` ("Claim this piece"): la clienta elige intención (comprar / más fotos o video / medidas o estado) y opcionalmente nombre y ciudad; arma un mensaje calificado (`t.whatsapp.claim`: pieza, Ref. SKU, precio en USD, URL, nombre, ciudad y código del Círculo si se registró) → `https://wa.me/<NEXT_PUBLIC_WHATSAPP_NUMBER>?text=...`. Sin JS, el botón es un link directo con el mensaje de compra.
- Botón flotante de chat en móvil.
- El sitio no cobra. Piezas `reserved` no permiten otra consulta.
- Cada clic a WhatsApp = evento GA4 (y Pixel) con el handle.
- Compra aislada en `<PurchaseAction>`: en el paso 2 se cambia por "Add to cart" sin tocar la página.

## 6b. Cuentas de clienta (28 nov 2026, Jair: "ultralujo, como Zara y Saint Laurent")

- **Supabase**, proyecto propio "Aram Taj Vintage" (ref `igurhopenvxzihrhgsou`, org VANTA, us-east-1). Esquema y reglas en `supabase/migrations/20261128170000_client_accounts.sql`. Variables: `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (públicas; los datos los protege RLS). Nunca poner la llave secreta en el sitio.
- **Todo en el navegador** (`src/lib/supabase/client.ts`, sesión en localStorage): el sitio sigue siendo estático. `/[lang]/account` (noindex): sin sesión, SIGN IN (correo → código de 6 dígitos o enlace) junto a CREATE AN ACCOUNT (nombre, correo, aceptar aviso de privacidad). Con sesión: Resumen (código del Círculo), Reservas, Piezas guardadas, Tarjetas de regalo, Avisos, Datos personales.
- **Fase 1 sin checkout:** cada "Reserve this piece"/"Ask a question" con sesión se guarda en `reservations` (`logReservation` en `inquiry-sheet.tsx`). **Aram cambia el estado** (requested → reserved → purchased/cancelled) y **emite tarjetas de regalo** (code + balance, status issued) a mano en el Table Editor de Supabase. La clienta no puede tocar esas columnas (permisos por columna + RLS, probado). Los favoritos (♡) se sincronizan con la cuenta (`account-sync.tsx`, sin tocar `bag.tsx`).
- **Pendiente para que funcione con clientas reales:** (1) SMTP propio en Supabase (p. ej. Resend con el dominio): el correo por defecto solo envía a miembros del equipo y ~2 por hora; (2) plantilla "Magic Link" con `{{ .Token }}` para que llegue el código; (3) Site URL `https://aramtajvintage.com` y Redirect URLs `https://aramtajvintage.com/**`, `http://localhost:3000/**`; (4) el aviso de privacidad debe mencionar Supabase y el envío de correos (texto de Aram). Los avisos por correo se guardan como preferencias; su envío aún no existe.
- **Fase 2:** se conecta con las cuentas de cliente de Shopify (pedidos y tarjetas de regalo reales).

## 7. Estructura del sitio

**Navegación:** Shop (New drop, Necklaces, Earrings, Bracelets, Rings, Brooches) · Designers · Archive · About Aram · Help. No publicar colecciones vacías: Archive sale del menú y del footer (y queda `noindex`) mientras no haya piezas vendidas.

**Home:** Hero · The current Edit · New in · Shop by category · Shop by designer · Why Aram Taj · Historia + Instagram · Join the US launch list.

**Rebrand "Maison" (27 nov 2026, pedido por Jair tras el feedback de Aram: "se siente hecho con IA"). Reemplaza las rondas 1–3 de diseño y de Home:**
- **Video del hero (27 nov 2026, reemplaza al de Higgsfield):** metraje real de la sesión con modelo (2 tomas 4K verticales de Jair), sin IA: solo cortes, encuadre, fundidos de 0.6 s y una corrección de color leve. `hero-film-wide.mp4` (1920×1080, recorte horizontal de la toma 4K, para pantallas anchas) y `hero-film-tall.mp4` (1080×1920, cuadro completo, para teléfono); 12.3 s, loop sin salto (28 nov 2026: se recortan los primeros 0.6 s para que el último cuadro siga al primero; antes había un brinco visible), sin audio. Siempre en bucle, también con `prefers-reduced-motion` (pedido de Jair), y se reanuda solo si el navegador lo pausa. `hero-video.tsx` elige con `<source media>`. Script reproducible en `media/hero-film/build.sh` (rutas de origen en `Downloads`). **Excepción de IA pedida por Jair (27 nov 2026):** la tarjeta navideña del Círculo volvió al rojo Rouge, pero con la foto real `edit-band.jpg` (la imagen de listón generada con IA se borró y no está en git).
- **Home estilo casa de moda (27 nov 2026, Jair, referencia ysl.com; spec en `docs/ultrapowers/specs/2026-11-27-ysl-hero-design.md`):** **Inter Tight** reemplaza a Hanken Grotesk (la sans de YSL es propietaria); Bodoni Moda sigue en logo y títulos. Header estilo YSL (28 nov 2026, Jair): izquierda “☰ Menu” · Shop; centro wordmark; derecha Contact us (→ Help) · EN/ES · USD/MXN · **bolsa** con contador (en teléfono: Menu | logo | bolsa; idioma y moneda viven en el menú). **Bolsa** (`bag.tsx`): lista guardada en el navegador (`localStorage` `at_bag`), botón “Add to bag” en la ficha y panel lateral con total en USD y “Request on WhatsApp” que manda todas las piezas en un mensaje (`t.bag.message`, con código del Círculo si aplica; evento `whatsapp_click` location `bag`). **No es checkout** (paso 1): en el paso 2 esa misma bolsa se vuelve el carrito de Shopify cambiando solo el pie del panel. En la home el wordmark empieza enorme sobre el video y se encoge a la barra con el scroll (`--logo-p`, `.header-brand` en `globals.css`). El hero queda fijo (`sticky`) y encima sube la **cortina Winter** a pantalla completa (isotipo que **se firma en bucle** —trazo → relleno blanco → brillo, la animación de carga original; `SigningMark` en `signature-mark.tsx`, solo corre mientras está en pantalla— centrado: al centro en escritorio, arriba de los aretes en teléfono + “The Winter Season · Discover” → `#winter`, las 4 piezas ahora justo después); la barra sigue transparente con el logo blanco sobre el video **y** sobre la cortina, como YSL, y pasa a blanco cuando llegan las piezas de Winter (`data-header-solid` en `#winter`, 28 nov 2026). Logo grande: 88vw en móvil, 76vw en escritorio. **Excepción de IA pedida por Jair:** la foto de la cortina (`winter-wide/tall.jpg`) es un set de terciopelo Rouge generado con Higgsfield **sin joyas**, con los aretes reales vb-e006 recortados solo con máscara alfa (píxeles intactos) y montados encima (`media/winter-campaign/compose.py`). **Aviso de cookies** (`cookie-consent.tsx`, `src/lib/consent.ts`): Accept all / Reject / Settings (Analytics = GA4, Marketing = Pixel); GA4 y Pixel ya **no cargan sin consentimiento**; “Cookie settings” en el footer lo reabre; la tarjeta del Círculo espera a que se conteste. Falta enlazar el aviso de privacidad cuando Aram dé el texto.
- **Pase "maison" de la home y la barra (28 nov 2026, Jair, referencia ysl.com; el sitio de YSL bloquea navegadores automatizados, así que se trabajó con la descripción de Jair):** barra con letra de 11 px en mayúsculas: izquierda “☰ Menu” · **Highlights** · **Shop**, que despliegan paneles a todo lo ancho (`header-menus.tsx`; Shop = categorías con conteo + 8 diseñadores + foto que cambia con la categoría; Highlights = Winter, Explora, New in, diseñadores, Aram, Círculo); derecha **lupa** (buscador sobre todo el catálogo, `SearchPanel`), **Join** (abre la tarjeta del Círculo en lugar de “iniciar sesión”), **corazón** (favoritos en `localStorage` `at_wishlist`, en todas las tarjetas) y **bolsa**. En teléfono: ☰ lupa | logo | corazón bolsa; Highlights y Shop se despliegan dentro del menú. Datos ligeros del catálogo para el header en `src/lib/nav-data.ts`. **Buscador:** antes de escribir muestra las 5 categorías en tarjetas verticales que pasan solas por sus fotos (cruce lento con zoom, como un GIF; `FlipTile`) + una tarjeta de The Winter Season + diseñadores; al escribir, resultados. **Shop** (`shop-listing.tsx`, `shop-bar.tsx`, `shop-grid.tsx`; reemplaza a `category-tabs`, `category-hero`, `shop-sections`, `shop-section-index`, `piece-card-editorial` y `shop-filters`, borrados): título centrado + conteo, barra fija bajo el header con categorías a la izquierda y Filters (panel lateral con diseñador/década/tipo de arete) · Sort (precio ↑/↓, `?sort=`) · vista 3/4 por fila (se recuerda en el navegador; no hay vista de 2 porque las fotos de 600 px del Excel se ven borrosas tan grandes) a la derecha; cuadrícula de borde a borde con separación de 2 px, fotos 4:5, texto chico y alineado, segunda foto y corazón al pasar el mouse. En el Shop sin filtros se intercalan 3 fotos editoriales reales de Aram (2×2). El logo grande regresó a su tamaño del 27 nov (56vw/22rem móvil, 34vw/32rem escritorio) y es blanco sobre el video y la cortina. **Christmas in vintage** (`winter-edit.tsx`): título que sube palabra por palabra, foto editorial grande + 8 piezas en tarjetas 3:4 que se destapan en cascada; el carrusel **avanza solo, lento y sin parar** en bucle infinito (~28 px/s, la lista se pinta dos veces; al pasar el mouse baja a ~8 px/s, nunca se detiene; si la clienta lo desliza a mano, retoma a los 2.5 s; con `prefers-reduced-motion` queda quieto). Zoom + segunda foto + barra “Discover” al pasar el mouse. Sin flechas (Jair, 28 nov 2026). Fondo: el mismo blanco de la página (`--cream`), sin mezclar blancos (Jair lo eligió sobre el dorado Arena, 28 nov 2026). Después va **The highlights** (`highlights-explorer.tsx`, rehecho el 28 nov 2026 con referencia de la home de Van Cleef & Arpels): bloque dividido; a la izquierda, sobre el mismo blanco de la página, título pequeño y un carrusel con una pieza a la vez (la siguiente espera más chica a los lados), flechas a los lados de la pieza, deslizable; diseñador, nombre en Bodoni, materiales y precio aparecen al pasar el mouse (en teléfono siempre visibles); a la derecha la foto real `hero-tall.jpg` a todo lo alto, encuadrada hacia el collar (`object-[50%_80%]`; en teléfono va primero). Son las 8 piezas con las fotos de mayor resolución fuera del carrusel navideño. Se quitaron las secciones New in y Shop by category (quedan dentro de Highlights) y **Shop by designer** (28 nov 2026, Jair; los diseñadores siguen en el panel Shop de la barra y en `/designers`). Resto de la home: frases que suben palabra por palabra, isotipo que se firma bajo la frase, línea bronce en los hechos, marco dorado detrás de la foto de Aram, líneas que se dibujan en la promesa y 6 fotos reales en la banda de Instagram.
- **Barra y tarjeta navideña estilo Saint Laurent (28 nov 2026, Jair, con grabación de ysl.com):** en escritorio la barra es el menú (sin "☰ Menu"): izquierda HIGHLIGHTS · SHOP (Designers se quitó de la barra el 28 nov 2026, Jair: los diseñadores viven dentro del panel Shop —por categoría y “All designers”— y en Highlights; en el menú del teléfono, dentro de Shop), cada uno abre al pasar el mouse (vista previa) y **al dar clic se queda fijo** hasta otro clic, Esc, clic fuera o navegar, un panel de **solo texto** sobre blanco esmerilado (título de columna en negrita + lista corta, `mega-grid`/`mega-col` en `header-menus.tsx`); Shop = una columna por categoría con sus diseñadores + Décadas; Designers = A–Z. Derecha: EN/ES · USD/MXN · About Aram · Help · Join · lupa · favoritos · bolsa. Letra pequeña y junta (11 px, tracking 0.02em, peso 400). **Cortes para que nada toque el logo centrado (28 nov 2026):** la barra de escritorio empieza en 1280 px (`xl`); About y Help solo desde 1800 px (antes chocaban con el logo a 1440–1536 px; siguen en el footer y en el panel Highlights); abajo de 1280 px se usa el ☰ (trae idioma y moneda) + lupa | logo | favoritos · bolsa. **Tarjeta del Círculo:** blanca, "10% OFF" enorme en Inter Tight, foto navideña `public/editorial/xmas-card.jpg` (**excepción de IA pedida por Jair:** Higgsfield flux_3_image, terciopelo Rouge, pino, esferas doradas, **sin joyas**). Se abre sola **una sola vez por navegador** (`PROMO_STORAGE.shown`; `promo.showOnEveryLoad = false`); Join y `?circle=qr` la reabren. Se quitó la pestaña flotante "Winter Season · 10% off" (`CircleTab` ya no se monta).
- **Teléfono estilo ysl.com (28 nov 2026, Jair, con grabación de ysl.com en iPhone):** el ☰ abre `mobile-nav.tsx` a pantalla completa: velo blanco esmerilado sobre la página difuminada, el logo se desvanece, HIGHLIGHTS · SHOP · DESIGNERS centrados en negritas; cada uno desliza a su lista (“‹ SHOP”, renglones en mayúsculas con ›); abajo About Aram, Help, Join, Wishlist, Ask Aram y EN/ES · USD/MXN; el botón de WhatsApp se oculta mientras está abierto. **Christmas:** el carrusel se mueve con `transform` (Web Animations API, GPU) en lugar de mover el scroll, así el dedo ya no lo “rompe”; la animación de entrada observa la ventana visible, no el riel. **Highlights** en teléfono: leyenda sobre la foto (“THE HIGHLIGHTS · Discover” → `#hl-pieces`) y pieza más grande. **Meet Aram:** bloque dividido (foto a todo lo alto con leyenda “MEET ARAM · Read her story”, texto centrado con isotipo). **Zoom-out tipo Saint Laurent:** las fotos grandes (`.zoom-out`: cortina Winter, Highlights, Meet Aram; fotos del Shop) entran un poco cerca y se asientan con el scroll (CSS `animation-timeline: view()`); el video del hero se acerca lento mientras sube la cortina. Los hechos de la frase pasan a una línea sin cajas (2×2 en teléfono).
- **Barra que se limpia (28 nov 2026, Jair):** al bajar con el scroll se esconden ambos lados (`.header-side`, `data-quiet` en `site-header.tsx`) y queda solo ARAM TAJ; al subir vuelven. En la home empieza cuando el logo ya llegó a la barra; nunca con un panel o el ☰ abiertos. EN/ES · USD/MXN viven a la izquierda junto a HIGHLIGHTS · SHOP para dejar aire a la derecha (JOIN + íconos, cuenta incluida).
- **Shop como lookbook (28 nov 2026, Jair: "luxury in real life", ysl.com joyería / Van Cleef):** sin filtros, `/shop` y cada `/shop/[categoría]` usan `shop-lookbook.tsx`: foto de campaña (CATEGORÍA · DISCOVER) → 3 piezas de orilla a orilla sin texto → 1 pieza sola con firma · década, primera frase de su descripción, precio y DISCOVER → 3 más…, con una foto nueva cada 8 piezas. En "All pieces" van 7 por categoría y "View all …"; al final el índice de categorías. Las imágenes entran con zoom-out ligado al scroll (`animation-timeline: view()`, sin efecto con reduced motion). Con filtros o orden se queda la cuadrícula (`ShopGrid`). Fotos: la sesión de campaña real de Aram (`public/editorial/lookbook/look-01…08.webp`, de su Drive vía la landing).
- **Frase de Aram y promesa, versión minimal (28 nov 2026, Jair):** se quitó de la home la sección de la frase de Aram ("For the women who collect memories…", con la línea a mano y la firma): después de Meet Aram sigue directo la promesa. El bloque "Why Aram Taj" ya no lleva título ("Collected, not mass-made") ni líneas: solo las 4 promesas centradas en letra pequeña.
- **Shop y carruseles, segunda grabación de ysl.com (28 nov 2026, Jair):** **Shop** sin filtros = una historia por categoría (`ShopStories` en `shop-grid.tsx`): foto grande con leyenda centrada (“NECKLACES · DISCOVER”; collares `hero-tall.jpg`, aretes `aram.jpg`, pulseras `edit-band.jpg`, el resto la foto más nítida de la categoría, con zoom-out) y abajo una tira de piezas que se desliza; categorías y filtros = cuadrícula de **solo foto** en cuadros claros `#f2f1ee` (3 por fila en teléfono, 4 o 3 en escritorio), sin texto: nombre, década y precio aparecen al pasar el mouse (y quedan para lectores de pantalla); sin corazones en pantallas táctiles. Sin líneas: se quitaron los bordes de la barra del Shop y la línea bajo el header. **Christmas:** el carrusel lo mueve un bucle propio (`requestAnimationFrame` + `transform`): el dedo lo arrastra a ambos lados con deslizamiento al soltar y después sigue solo; un arrastre no abre la pieza; bajo cada pieza solo su categoría (`.we-caption`). **Highlights:** tamaño y opacidad de cada pieza se calculan en cada cuadro según su distancia al centro (sin transiciones escalonadas).
- **Transición entre secciones (28 nov 2026, Jair):** `page-transition.tsx` (montado en el layout): al dar clic en un enlace interno a **otra página** sube una cortina marfil a pantalla completa con el isotipo que se firma una vez (`.sig-once`: trazo 0.56 s → relleno → brillo) y se retira en cuanto la página nueva está (mínimo 0.6 s para que la firma cierre + 0.38 s de salida; tope de seguridad 5 s). No se activa con anclas, filtros/orden (misma ruta), pestaña nueva, enlaces externos, Atrás, botones dentro de una tarjeta (corazón) ni cuando un componente llama `skipTransition(e)` (arrastre del carrusel navideño, pieza lateral de Highlights); apagada con `prefers-reduced-motion`. Cubre todo, así que el footer no se asoma al abrir una pieza; convive con `ScrollToTop` de `pieces/[handle]/piece-pending.tsx` (no quitarlo). No hay `loading.tsx` general (se borró para llegar directo a la pieza).
- **Jalar para recargar con el isotipo (28 nov 2026, Jair):** `pull-refresh.tsx` (montado en el layout). En pantallas táctiles se apaga el gesto nativo del navegador (`overscroll-behavior-y: none` en `html[data-ptr]`) y, al jalar la página hacia abajo estando hasta arriba, aparece un círculo blanco con el AT que se va dibujando según la distancia; al pasar el umbral (78 px) se rellena en dorado y al soltar se firma completo mientras la página se recarga (0.95 s); si se suelta antes, regresa sin recargar. No se activa con el menú, un panel o un diálogo abiertos, ni con `prefers-reduced-motion` (entonces queda el del navegador). Efecto secundario: también se quita el rebote elástico arriba y abajo en teléfono.
- **Arreglo para iPhone (28 nov 2026):** en Safari de iPhone no se veían las piezas de Christmas (sobre todo las últimas, los broches) ni a veces las de Highlights. Causa: el carrusel movía una sola tira de más de 4,500 px con `will-change: transform` (iPhone deja de pintar capas tan grandes) y Highlights usaba `backface-visibility: hidden`. Ahora cada tarjeta de Christmas se mueve sola (un `transform` por tarjeta que da la vuelta de izquierda a derecha) y Highlights ya no usa esos trucos. **No volver a animar tiras enormes como una sola capa.** En teléfono, los párrafos largos (lede, About, Help, descripción de la pieza, políticas) van justificados con separación silábica; en bloques centrados la última línea queda centrada.
- **Fotos:** solo originales de Aram (salvo el set de la cortina Winter, arriba). Se revirtió todo el retoque con Higgsfield (`public/pieces/` = `media/pieces-original/`) y se borró `winter-card.jpg`; la tarjeta del Círculo usa `editorial.aram`. **No usar IA en ninguna imagen.**
- **Tipografía:** Bodoni Moda (la del logo v2, con tamaños ópticos) para títulos + Hanken Grotesk para interfaz y texto. Sin palabra en itálica dentro de los títulos (`.accent` ya no cambia nada), sin numerales 01/02.
- **Logo:** el header y el footer ya usan el logo v2 (`public/brand/v2/`, pintado con máscara CSS `.wordmark` / `.logo-full`).
- **Paleta:** papel blanco cálido `--cream #FBF9F5`, `--sand #F1ECE4`, tinta `--ink #16130F`, ónix para bandas oscuras; Rouge solo en detalles (línea a mano).
- **Retícula:** una sola tarjeta de pieza (`PieceCard`) con foto cuadrada, firma · década, nombre, precio; misma cuadrícula `GRID` (2/3/4 columnas) en Home, Shop, categorías y relacionadas. Secciones a 12 columnas. La ficha muestra las fotos completas en su proporción (`natural`).
- **Movimiento "a mano":** revelados lentos con curva `--ease-hand`, fotos que se destapan de arriba abajo, una línea de tinta (SVG `Pen`) que se escribe bajo el hero, Winter y la frase de Aram; cruce a la segunda foto y subrayado al pasar el mouse. Se quitaron cursor propio, botones magnéticos, brillos, cortina de transición, firma animada del isotipo (volvió solo en la cortina Winter, 28 nov 2026), selector de paleta y carruseles automáticos.
- **Home:** hero (foto de Aram) → frase + hechos → New in (8) → Winter Season (foto real + 4 piezas) → categorías (5 cuadros) → Meet Aram → índice de diseñadores sobre ónix → frase de Aram → promesa (4 columnas) → Instagram → Círculo. Las notas de rondas anteriores de abajo quedan como historial.

**Instagram en vivo en "Available in Stories" (28 nov 2026, Jair):** la banda de la home lee el Instagram real de Aram con la API oficial (Instagram API with Instagram Login, `src/lib/instagram.ts`, token `INSTAGRAM_ACCESS_TOKEN` solo en servidor, se relee cada hora y el token se renueva semanal). Muestra 12 posts/reels (9 en teléfono) ordenados por interacción con prioridad a reels; cada uno abre su publicación en Instagram (la app en teléfono); los reels se reproducen sin audio al pasar el mouse (`instagram-feed.tsx`). Botón “Watch her Stories” → `instagram.com/stories/<handle>/`, con “New today” si la API reporta historias activas. Sin token = **6 reels escogidos a mano** (`reels-rail.tsx`, lista en `src/lib/reels.ts`, archivos en `public/reels/`): metraje real de Aram de su carpeta de Drive “Homepage website Pictures”, sin IA (recorte 540×960, la misma corrección de color del hero, loop con fundido de 0.5 s; ~0.5–1 MB c/u; script `media/reels/build.sh`). Verticales 9:16, sin audio, se reproducen solo mientras están en pantalla; 6 en fila en escritorio, 3 en tablet, tira deslizable en teléfono; clic → pestaña Reels de su perfil. Imágenes de `*.cdninstagram.com` / `*.fbcdn.net` permitidas en `next.config.ts`.

**Barra de anuncio (nov 2026, primer boceto con Jair):** carrusel lento que rota 4 mensajes (`announcement-bar.tsx`, textos en `t.announcement.messages`): The Winter Season · Join the Circle (10%) · Shipping across Mexico (WhatsApp) · Launching in the USA soon. Pausa al pasar el mouse/foco y con botón explícito.

**El Círculo de Aram Taj (nov 2026, pedido por Jair):** comunidad por correo con 10% en la primera pieza. Tarjeta de bienvenida de vidrio ahumado con el logo (`circle-popup.tsx`): "The Winter Season · Register & receive 10% off" + 3 beneficios (10%, acceso anticipado, lista de espera EE. UU.); es lo primero que se ve (1.2 s después de la cortina), una vez por sesión; al cerrarla queda una pestaña para reabrirla (`circle-tab.tsx`). **QR:** `?circle=qr` abre la tarjeta siempre y registra con `source: qr`; QR de impresión con UTM en `brand/qr/` (ver su README). Antes: no en fichas antes de 15 s; nunca encima de otro diálogo; respeta 7 días si lo cierran). Usa la misma server action que la lista de espera (`source: welcome_popup`); el bloque `#launch-list` de la home ahora es "Join the Circle". Código y porcentaje en `src/lib/promo.ts` (`CIRCLE10`, **propuesta: Aram lo confirma**). No hay checkout: el código viaja en el mensaje de WhatsApp y Aram lo aplica a mano.

**Home ronda 3 (nov 2026, feedback de Jair):** carruseles (Winter y New In) se mueven solos en computadora (deriva lenta en bucle, pausa al pasar el mouse y botón Pause/Play; sin arrastre con mouse para no abrir piezas por error) y en teléfono se deslizan a mano, sin autoplay (`home-carousel.tsx`). Shop by category: mosaico claro sobre marfil (Necklaces grande + 4 en 2×2; móvil: 1 + 2 columnas), sin sombras ni paneles oscuros. Shop by designer: tarjetas por casa (foto retocada, piezas, rango de décadas, Explore), sin lista gigante ni vista previa que sigue al cursor. Collected, not mass-made: estático, alineado, 4 columnas con numerales romanos sobre ónix. Las portadas evitan las 11 fotos sin retoque (`UNRETOUCHED` en `page.tsx`). Winter (vino) y manifiesto se quedan como están.

**Home ronda 2 (nov 2026, pedida por Jair; ajustada en ronda 3):** hero → facts → Winter Season (foto a la derecha, botón dorado grande, carrusel animado de piezas) → New In (carrusel con todas las piezas disponibles; al pasar el mouse, velo con diseñador, década, materiales y precio) → categorías a pantalla completa (paneles apilados en móvil, columnas que se expanden en escritorio; cada una abre su landing con hero grande en `shop/[category]`) → Meet Aram → Shop by designer (nombres monumentales, vista previa que sigue al cursor) → manifiesto (marfil, palabras que se iluminan al hacer scroll) → Collected, not mass-made (ónix, 4 pilares) → Instagram → Join the Circle. Se quitó la banda "The current Edit".

**Home premium (ronda 1, reemplazada en parte):** hero → facts → **Winter Season** (fondo terciopelo, caption real de Aram "Christmas in vintage", 5 piezas festivas elegidas por handle en `page.tsx`) → New in (con la frase de Aram "Some pieces are simply too special…") → Edit → categorías ("SHOP X" al hover) → diseñadores → **manifiesto** ("For the women who collect memories, not just jewellery." — Aram) → Why → Meet Aram → **Instagram** ("Available in Stories") → Circle. Todas las frases citadas son de su Instagram (nov 2026).

## 8. Diseño

1 of 1 (vendidas al Archive) · la firma es el filtro · drops, no catálogo infinito · confianza visible. Editorial, cálido, imagen primero, mobile-first (375px).

**Ronda 2 (nov 2026), aprobada por Jair:** base clara marfil con el orden de la lámina de propuesta: antetítulo en bronce con tracking amplio, títulos grandes, listas numeradas (01, 02…) en bronce separadas por líneas finas, dos columnas, sin tarjetas ni sombras. Aplica a tarjetas de pieza, ficha de detalles y bloques de la home.

Paleta (tokens en `src/app/globals.css`): `--ink #1C1814` · `--onyx #100D0B` · `--cream #F2EDE2` · `--sand #E9E1D2` · `--line #D6CBB9` · `--muted #6B6156` · `--bronze #7A5C24` · `--arena #DAC293` · `--velvet #8C0F24` (Rouge, nov 2026; antes #6B1F2A) · `--cognac #9A5B2E`.

**Ronda 3 (nov 2026), pedida por Jair:** isotipo con animación de "firma" (`SignatureMark` en `signature-mark.tsx`, todo CSS: trazo → relleno oro → brillo). En el hero se firma al cargar; al hacer scroll se disuelve (blur + fade) y el isotipo pequeño del header se firma solo (`hero-scroll.tsx`, `data-nav-mark`). La misma firma en bucle, pequeña y centrada, es la pantalla de carga (`SignatureLoader` en `app/[lang]/loading.tsx` y fallbacks de Suspense). Al entrar a cada sección nueva sube una cortina marfil con la firma rápida (`page-transition.tsx`, mínimo 1.35s); filtros y anclas no la activan. El relleno oro entra justo al cerrarse el trazo (rápido). Escala tipográfica `display-xl/lg/md/sm` + `accent` (itálica, una por título) + `piece-name` en `globals.css`; títulos grandes en Cormorant 300/400. Botones premium (`btn-primary`, `btn-outline`, `btn-arena`, `btn-ghost-light`, `link-line`) con barrido de color. Animaciones al hacer scroll con `data-reveal` (`reveal-observer.tsx`), respetando `prefers-reduced-motion`. En móvil: barra fija "Ask about this piece" en la ficha y galería deslizable.

**Hero y navbar (nov 2026):** el hero usa la paleta del Brand Lab (ónix, marfil `--marfil #EFE6D6`, arena, terciopelo vino). Desde nov 2026 las fotos son de la sesión profesional de Aram (`public/editorial/hero-wide.jpg`: collar de cristales sobre blusa blanca; `hero-tall.jpg` en móvil: set Elizabeth Taylor for Avon puesto), en lugar del "Bodegón" hecho con IA. La navbar es transparente mientras está sobre el hero (texto marfil, isotipo arena) y al salir del hero pasa a vidrio marfil translúcido con blur; el texto del hero se desvanece al hacer scroll para no cruzarse con la navbar.

**Hover premium (nov 2026, pedido por Jair):** `HoverFX` (`src/components/hover-fx.tsx`, montado en el layout) solo se activa en escritorio con mouse y sin `prefers-reduced-motion`; en móvil no hace nada. Cursor propio (anillo marfil en `difference` que se abre sobre links; disco marfil esmerilado con "View/Ver" sobre piezas, "Open/Abrir" en categorías y "Zoom" en la ficha; Jair probó quitarlo y un cursor de un solo punto, y decidió quedarse con este), botones magnéticos, fotos de pieza con brillo que cruza el metal + destello que sigue el cursor + leve desplazamiento, lupa en la galería de la ficha, parallax del hero, filas con línea de acento que se dibuja + spotlight (`row-fx`, `row-dark` en fondos oscuros), texto que rueda en la navbar (`roll`), redibujo de `link-line`. Opt-in por atributos: `data-cursor`, `data-magnetic`, `data-pointer`, `data-parallax`. CSS en la sección "Hover system" de `globals.css`.

Tipografía: Cormorant Garamond 300–500 (títulos, nombres de pieza; nunca < 20px) + Jost 400/500 (interfaz, texto, precios). Upgrade opcional con licencia: Canela + Neue Montreal, cambiando solo los loaders de `src/app/[lang]/layout.tsx`.

Marca: logotipo en `brand/logo/`; isotipo oficial (AT entrelazado) en `brand/isotipo/`, generado desde el PDF vectorial original de Aram (`source-original.pdf`, nov 2026) con `build_from_pdf.py`. Componentes `IsotipoMark` (SVG en línea) y `Logo` en `src/components/brand.tsx`; `SignatureMark`/`SignatureLoader` en `src/components/signature-mark.tsx`.

**Logo v2 y rojo Rouge (25 nov 2026, decidido por Jair):** logotipo nuevo "ARAM TAJ" en **Bodoni Moda** (opsz 60, wght 400) sobre "VINTAGE BIJOUX" en Jost, en trazos vectoriales: `brand/logo-v2/` (generador `build_logo.py`). El logo completo se usa desde 240 px de ancho; por debajo, solo el wordmark. El vino `#6B1F2A` se reemplaza por **Rouge `#8C0F24`**. **Por ahora solo se aplica a los entregables** (`entregables/`: brand book, papelería, Post Studio, álbum, Winter y políticas). **El rojo Rouge ya se aplicó también al sitio** (`--velvet` en `globals.css`, 25 nov 2026, pedido de Jair). El sitio sigue con el logo anterior hasta que Jair pida migrarlo (hay que tocar `brand.tsx`/`brand-paths.ts`). Los entregables para Aram que no son web están en `entregables/` (ver su README) y se copian a `Desktop\Aram Taj` con `entregables/_shared/sync-desktop.ps1`.

Brand Lab (decisiones de ronda 1): https://claude.ai/artifact/HoxruJktAnFqhUk3p3DMVN

## 9. SEO y medición

Title/meta por pieza y colección, alt text, JSON-LD Product con disponibilidad según `sale_status`, sitemap/robots, keywords EE. UU., bilingüe EN/ES con `hreflang` (ver §9a), GA4 + Search Console + Pixel.

### 9a. Idiomas y moneda (nov 2026, pedido por Arturo)

- **Rutas:** todo vive bajo `/en` y `/es` (`src/app/[lang]/`). `src/proxy.ts` manda las URLs sin idioma (`/`, `/shop/rings`) al idioma guardado (cookie `NEXT_LOCALE`, la pone el selector EN/ES), si no al del navegador, si no a inglés. `/[lang]/[...rest]` da el 404 traducido.
- **Textos de la interfaz:** `src/lib/dictionary.ts` (un objeto `en` y uno `es` con la misma forma; TypeScript avisa si falta una llave). Servidor: `getI18n()` de `src/lib/locale-server.ts`. Cliente: `useI18n()` de `src/components/providers.tsx`. Links siempre con `localePath(lang, "/ruta")`.
- **Piezas en español:** `translations.es` en `data/products.json` (título, descripción, materiales, condición, origen, medidas, cierre), traducción directa de los textos en inglés. `localize()` en `src/lib/catalog` las aplica; si falta un campo sale en inglés. Al conectar Shopify: las traducciones salen de Translate & Adapt (`translations(locale: "es")` en la API), no del JSON.
- **About:** cada idioma usa la versión de Aram de su highlight de Instagram (ella lo publicó en inglés y en español).
- **SEO:** `alternatesFor()` pone canonical + `hreflang` (en-US, es-MX, x-default → en); el sitemap lista las dos versiones de cada página.
- **Moneda:** el precio real es **USD** ("$185 USD") y es lo único que cobra Aram. El selector USD/MXN (header en desktop, menú móvil y ficha) muestra un **aproximado en pesos** ("≈ $3,250 MXN", redondeado a 10) con nota de que Aram confirma el precio final por WhatsApp. Tipo de cambio: Frankfurter (BCE), cacheado un día (`src/lib/rates.ts`); respaldo `USD_MXN_RATE`; sin tipo de cambio el selector se oculta. La elección se guarda en `localStorage`. En el paso 2 el checkout sigue en USD.

### 9b. Medición y SEO técnico (nov 2026)

- **GA4 y Meta Pixel:** `src/components/analytics.tsx` carga cada script solo si existe su ID (`NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_META_PIXEL_ID`); sin IDs no se carga nada. Eventos (`src/lib/analytics.ts`):
  - `whatsapp_click` con `location` (`piece`, `piece_sticky`, `piece_sold`, `floating_button`, `menu`, `help`, `launch_list_<source>`) y `piece` (handle). En el Pixel también cuenta como `Contact`.
  - `launch_list_signup` con `source`. En el Pixel también cuenta como `Lead`.
  - `view_item` (GA4) / `ViewContent` (Pixel) en cada ficha: id = SKU, título en inglés en los dos idiomas, precio en USD.
  - Page views: GA4 los cuenta solo con la medición mejorada (cambios en el historial del navegador); el Pixel recibe `PageView` en cada cambio de ruta.
  - En GA4 hay que marcar `whatsapp_click` y `launch_list_signup` como eventos clave.
- **Search Console:** verificación por DNS (registro TXT en Shopify, con Jair) o etiqueta HTML con `GOOGLE_SITE_VERIFICATION`. Se envía `/sitemap.xml`.
- **Al compartir:** `src/app/[lang]/opengraph-image.png` (logo) en todas las páginas; cada pieza usa su foto. JSON-LD `Organization` + `WebSite` en la home y `Product` en cada pieza.
- **Lighthouse móvil (nov 2026, build local):** Accesibilidad, Buenas prácticas y SEO en 100 en home, tienda, ficha, diseñadores y About; Rendimiento 80–99 (simulado en 4G lento). Las primeras 4 tarjetas del Shop y del Archive cargan con prioridad y sin animación de entrada; las fotos principales llevan `fetchPriority="high"`.

## 10. Pendientes (no inventar: preguntar o dejar TODO)

- [ ] Acceso de colaborador a Shopify y prueba del token en su plan
- [ ] Fotos y videos de Aram (carpeta Media en Google Drive)
- [x] Número de piezas del catálogo inicial: 74 en el catálogo de Aram; se publican las 61 de joyería (ver §10a)
- [x] Lista de diseñadores/firmas: sale del catálogo de Aram; 15 piezas de joyería sin diseñador identificado, pendientes de confirmar con ella
- [ ] Ruta visual y tipografía finales
- [x] Moneda en fase México: **USD** (nov 2026). Base: regla de oro de §2 (el paso 2 cobra en USD) y el catálogo de Aram ya viene en USD
- [x] Idioma principal en fase México: **inglés**; el español ya está activo en `/es` (§9a)
- [ ] Aram aprueba las traducciones al español de las piezas (son traducción directa de los textos en inglés)
- [ ] ¿WhatsApp Business? Confirmar número de ventas
- [ ] ¿Correo en el dominio? (antes de mover DNS)
- [ ] Textos de envíos, cuidado y devoluciones (About ya tiene borrador con sus palabras, ver §10a)
- [ ] Catálogo en Instagram/Facebook/TikTok (no construir todavía)
- [ ] IDs de GA4 y Meta Pixel (cuentas a nombre de Aram; se ponen como variables en Vercel)
- [ ] Verificar Search Console cuando el dominio apunte a Vercel
- [ ] Aram confirma: código/porcentaje del Círculo (`promo.ts`), si la Winter Season tendrá precios rebajados reales (hoy la barra dice "Seasonal prices on selected pieces" pero ninguna pieza tiene precio tachado; con Shopify saldría de `compareAtPrice`) y el envío a todo México
- [x] **Políticas publicadas (28 nov 2026)** con los textos de Aram palabra por palabra (sus .docx 01–04 del 23 nov 2026, en inglés también en `/es`): `src/lib/policies.ts` → `/[lang]/pages/<slug>` (`terms-and-conditions`, `shipping-policy`, `returns-and-refunds`, `privacy-policy`; `/pages/...` sin idioma redirige, como pidió en `05_Developer_Instructions_for_Jair`). Columna “Policies” + su correo en el footer; en el sitemap.
- [ ] Aviso de privacidad: su borrador trae un placeholder de dirección y una nota interna que **no** se publicaron (instrucción de ella). Falta la dirección verificada del responsable, la lista real de cookies/proveedores (GA4, Meta Pixel, Vercel, WhatsApp) y revisión legal mexicana antes del lanzamiento. Confirmar también tarifas de envío (MXN $130 por pieza, gratis 2+ piezas desde MXN $3,100) y la entrega local en Monterrey.

**Retoque de fotos de producto (nov 2026, pedido por Jair):** 51 de las 66 fotos de `public/pieces/` se retocaron con Higgsfield (modelo `flux_3_image`, fondo marfil continuo, luz suave, mismo nombre de archivo; `products.json` sin cambios). Regla: **la pieza no se altera nunca** (se vende una pieza única): GPT Image se descartó porque redibujaba el esmalte. Cada resultado se comparó contra el original; 11 se quedaron con su foto original porque la IA cambiaba la pieza o el color (vb-b003, b004, b005, b011, e012, e014, e029, n004, n004-2, n004-3, s001) y 4 con modelo/mano no se tocaron (vb-n002-2, s002, s002-2, n006). Originales en `media/pieces-original/`. Al reemplazar una foto con el mismo nombre en local, borrar `.next/cache/images` y `.next/dev/cache/images` (Next guarda la versión optimizada vieja).

**Tarjeta de bienvenida navideña (nov 2026, pedido por Jair):** horizontal y sencilla ("Register & receive 10% off · Join the Aram Taj Circle" + correo). La imagen `public/editorial/winter-card.jpg` (listón de terciopelo, pino, esferas doradas) **sí está hecha con Higgsfield** por pedido de Jair: es decorativa y no muestra joyas; es la única imagen generada del sitio. **Modo demo:** `promo.showOnEveryLoad = true` hace que la tarjeta salga en cada recarga (para mostrársela a Aram); **ponerlo en `false` antes del lanzamiento**.

**Imágenes (nov 2026):** salvo la tarjeta navideña, no hay imágenes generadas con IA en el proyecto (se borró `public/placeholder/`). Todo lo editorial de `src/lib/editorial.ts` es de Aram: hero, foto de About y la banda "The current Edit" (`edit-band.jpg`, IMG_1062 de su Drive). Los textos alternativos están en inglés y español.

Donde falte contenido real: placeholders neutros y TODO. **No inventar precios, piezas, diseñadores ni textos de la marca.**

### 10a. Catálogo real (nov 2026)

Decisiones tomadas por Arturo con base en este documento; Jair las confirma en el PR.

- **Fuente:** el Excel de Aram "Vintage Bijoux Developer Catalogue" (74 piezas, SKU `VB-…`, precios en USD). `data/products.json` ya no tiene piezas de muestra.
- **Títulos y descripciones:** reescritos designer-first solo con los datos de Aram (sin inventar). Son una propuesta: Aram los aprueba en la hoja de revisión que se le mandó, junto con 85 preguntas de datos faltantes.
- **Categorías:** se quedan las 5 de §7. Los 3 sets (collar + aretes) van en Necklaces. El cinturón y los 12 objetos de casa no se publican (§1: joyería vintage firmada); quedan en `data/products-hold.json` hasta que Jair/Aram decidan.
- **Piezas sin diseñador identificado:** `designer` vacío. No aparecen en filtros ni en la lista de diseñadores, y la ficha no muestra la fila "More from". No se etiqueta "Unsigned" salvo que Aram lo diga.
- **Home, Shop by designer:** muestra las 8 firmas con más piezas; la lista completa está en `/designers`.
- **Fotos:** 12 piezas ya tienen fotos en alta resolución (1600 px, sin datos EXIF/GPS) sacadas de la carpeta de Drive "Homepage website Pictures", emparejadas con las del Excel por coincidencia de imagen y revisadas a ojo; algunas tienen 2–3 vistas. Las otras 49 siguen con la foto del Excel (600 px) hasta que Aram mande los originales: esa carpeta es sobre todo material editorial (sesión con modelo, ambientadas y videos).
- **Orden:** todas las piezas tienen la misma fecha; el orden de `products.json` alterna categorías para que "New in" no muestre solo aretes.
- **Colaboraciones:** "Kenneth Jay Lane for Avon", "Elizabeth Taylor for Avon", "Camrose & Kross" (Jacqueline Kennedy) y "Mary McFadden for Franklin Mint" se agrupan bajo la firma principal en `designer`; la colaboración queda en el título.
- **Décadas con rango** ("1970s–1980s"): cuentan para las dos décadas en el filtro (`decadesOf` en `src/lib/catalog`), así no aparece el rango como opción aparte.

- **Textos de About y del bloque "Meet Aram" de la Home:** salen de las palabras de Aram en el highlight "About" de su Instagram (@vintagebijouxbyaramtaj), con ediciones mínimas; una línea está traducida de su versión en español. Pendientes de que Aram los apruebe. La foto de About y de "Meet Aram" (`editorial.aram`, `public/editorial/aram.jpg`) ya es una foto de Aram de su carpeta de Drive, elegida por Arturo.

- **Lista de espera (paso 4):** formulario de correo con server action (`src/app/actions/launch-list.ts`) y WhatsApp como alternativa. El destino sigue pendiente de Jair (Shopify customers, Klaviyo…), así que es un webhook genérico: `LAUNCH_LIST_WEBHOOK_URL`. En local sin webhook guarda en `.launch-list.local.jsonl` (ignorado por git); en producción sin webhook el formulario lo dice y manda a WhatsApp. Evento `launch_list_signup` a GA4/Pixel.

**Revisión móvil (nov 2026, pedida por Arturo):** precio siempre "$185 USD"; la barra fija "Ask about this piece" solo aparece cuando el botón principal ya salió de pantalla (no duplica ni tapa el título); Help sin "TODO" visible (lo pendiente es un solo bloque que manda a WhatsApp); pestañas de categoría que se acomodan en dos renglones en móvil; tarjetas con título a 3 líneas y sin repetir el diseñador si ya va en el título; Archive oculto mientras esté vacío; áreas táctiles de 40–44 px y texto mínimo de 13–14 px; botones que pasan a dos líneas en vez de desbordarse. **Propuestas que no se aplicaron (decide Jair):** cortina de transición solo en la primera carga, quitar los números 01/02 de las tarjetas en móvil, barra de anuncio en una línea y una home más corta en móvil.

**`/designers` estilo Saint Laurent (28 nov 2026, Jair; reemplaza lo de Arturo en este párrafo):** página aparte con todas las firmas A–Z, tira de iniciales fija, índice en columnas y una sección por firma (`#slug`, también las de una sola pieza) con todas sus piezas; letra pequeña en mayúsculas (`.house-*` en `globals.css`). El panel DESIGNERS de la barra manda a cada `#slug`. Antes: `/designers` es un índice numerado A–Z en columnas con el número de piezas; solo las firmas con 2+ piezas tienen sección propia y las de una pieza se agrupan en "More signatures" (su enlace en el índice va directo a la pieza). Los filtros del Shop son tres desplegables (Designer, Decade, Earring type) con "Clear filters", en lugar de botones.

## 11. Fuera de alcance

Checkout/carrito/pagos (paso 2) · Shopify Payments, impuestos y envíos de EE. UU. · Meta Ads · email marketing/estrategia de lanzamiento · Reino Unido/Europa.

## 12. Orden de trabajo

1. Repo + Next.js + design tokens + barra de anuncio.
2. Capa de catálogo (JSON hoy, Shopify después).
3. Home, Shop con filtros, ficha de pieza, Archive, WhatsApp con tracking.
4. About, Help, lista de espera.
5. SEO, GA4, Search Console, Pixel.
6. Conexión Shopify + webhooks + deploy Vercel + dominio.
7. Sesión con Aram para subir piezas y marcar Reserved/Sold.

## 13. Reglas para Claude Code

- No publicar el tema de Shopify ni quitar la contraseña de la tienda.
- No exponer tokens en el cliente ni commitear `.env*`.
- No construir carrito/checkout hasta que Jair diga que arranca el paso 2.
- Antes de crear metafields, colecciones o cualquier cosa en el Shopify de Aram, preguntar.
- Cambios en el DNS: solo con confirmación explícita de Jair.
- Al terminar cada bloque: decir cómo correrlo en local y qué falta del lado de Jair o de Aram.
