# Revisión de las 4 políticas de Aram (borrador de VANTA Creative Lab)

> **BORRADOR. Revisión y sugerencias, no asesoría legal.** VANTA es agencia web, no despacho jurídico. Todo lo marcado "validar con abogado" debe revisarlo un abogado en México antes de publicar. Fecha de la revisión: 25 nov 2026. Textos revisados: los 4 de Aram del 23 nov 2026 (T&C, Envíos, Devoluciones, Privacidad) + sus instrucciones para Jair.

Archivo máquina para diseño: `policies-proposed.json` (texto propuesto final + cada cambio como nota al margen; 81 cambios en total, 65 marcadores `[[TO CONFIRM: ...]]`). Conservamos su voz y estructura; solo cambiamos lo necesario.

## 0. Resumen

Los textos de Aram están bien escritos y prudentes ("sujeto a la ley aplicable"), pero tienen 3 problemas de fondo:

1. El **Aviso de Privacidad** no cumple lo que exige la LFPDPPP nueva (marzo 2025) y menciona Shopify, que no se usa en la fase 1.
2. **Devoluciones** dice "Final Sale", y la LFPC da a compras a distancia 5 días hábiles para arrepentirse (art. 56).
3. **Falta identidad y domicilio del proveedor** y los métodos de pago; la moneda (USD en sitio, MXN en envíos) no cuadra.

## 1. Hallazgos por severidad

### BLOQUEANTE (no publicar sin resolver)

**B1. Privacidad: el aviso no cumple el contenido mínimo y su dirección está vacía.**
- Verificado: la **nueva LFPDPPP** se publicó en el DOF el **20-mar-2025** (vigente 21-mar-2025, abroga la de 2010; última reforma 14-nov-2025). El **INAI ya no existe**: la ley define "Secretaría" como la **Secretaría Anticorrupción y Buen Gobierno (SABG)** (artículo de definiciones, fr. XV). Ya no es Economía.
- Art. 15 pide, como mínimo: (I) identidad y **domicilio** del responsable; (II) datos tratados, marcando los sensibles; (III) finalidades, **distinguiendo las que requieren consentimiento**; (IV) opciones para limitar uso o divulgación; (V) mecanismos y procedimiento **ARCO**; (VI) cómo se comunican cambios. Art. 16 II: con datos recabados por medios electrónicos hace falta además un **aviso simplificado** (fr. I a IV) con enlace al integral.
- Otros artículos que el borrador no cubría: art. 7 (los **datos financieros o patrimoniales** exigen consentimiento **expreso**; el aviso debe decir cómo **revocar** el consentimiento); art. 35 (cláusula para aceptar o no **transferencias** a terceros); art. 29 (designar persona o departamento que atienda solicitudes); arts. 31 y 34 (20 días para responder, 15 para ejecutar, gratuito); art. 24 (bloqueo antes de supresión); art. 19 (avisar vulneraciones significativas).
- El borrador dice "Shopify", que **no aplica** a la fase 1 (la tienda sigue con contraseña). También deja notas internas ("Before publication, the business must confirm...") que no pueden salir al público.
- `[INSERT ADDRESS]`: se mantiene como `[[TO CONFIRM]]`. **No inventamos domicilio ni razón social.**
- Propuesta en JSON: aviso integral reescrito sobre los flujos reales (ver tabla abajo) + **aviso simplificado** para el pop-up del Circle y el formulario de lista.

**B2. Devoluciones: "Final Sale" choca con el derecho de revocación (LFPC art. 56).**
- Texto oficial (LFPC, última reforma 12-dic-2025): "El contrato se perfeccionará a los cinco días hábiles contados a partir de la entrega del bien o de la firma del contrato, lo último que suceda. Durante ese lapso, el consumidor tendrá el derecho de revocar su consentimiento sin responsabilidad alguna... el proveedor [debe] reintegrar al consumidor el precio pagado. En este caso, los costos de flete y seguro correrán a cargo del consumidor."
- Aplica a "ventas a domicilio o fuera del establecimiento mercantil, mediatas o indirectas" (art. 51: las que se proponen o llevan a cabo fuera del local del proveedor). Profeco lo aplica a compras en línea. Un sitio con venta cerrada por WhatsApp encaja. **El texto vigente que leímos no excluye bienes usados ni piezas únicas** (solo perecederos pagados de contado y servicios próximos). No tiene la excepción que Aram parece suponer.
- Propuesta: renombrar la sección (quitar "Final Sale"), explicar los 5 días hábiles, costo de devolución a cargo del cliente, y dejar su política de "sin devoluciones por gusto" para **después** de ese plazo. Detalles abiertos (reembolso del envío original, tiempo, condición de la pieza al devolverla) quedan como `TO CONFIRM with your lawyer`: la ley no los fija.
- **Validar con abogado** (decisión comercial importante: Aram debe saber que un cliente puede devolver una pieza única).

**B3. Identidad y domicilio del proveedor ausentes (T&C).** LFPC art. 76 Bis fr. III: antes de celebrar la transacción el proveedor debe dar su **domicilio físico, teléfonos y otros medios** de reclamación. Hoy no se dice quién vende ni dónde. Es dato de Aram: va como `[[TO CONFIRM]]` (nombre/razón social, domicilio, WhatsApp). El RFC no tiene que mostrarse.

### IMPORTANTE

**I1. Moneda de precios (art. 34 LFPC).** El art. 34 dice que los datos de productos, etiquetas y publicidad se expresan en español y **su precio en moneda nacional**, "sin perjuicio de que, además, se expresen en otro idioma u otro sistema de medida". Nuestro sitio muestra USD como precio real y MXN "aproximado". Esto es un riesgo real, **no** lo resolvimos: se señala para el abogado. Además, la Ley Monetaria art. 8 dice que obligaciones en moneda extranjera pagaderas en México se solventan en MXN al tipo de cambio de la fecha de pago (verificado solo en una fuente secundaria, mley.mx; confirmar en DOF). Implicaciones de diseño para Jair si el abogado lo confirma: mostrar MXN con la misma jerarquía que USD o invertir el orden.

**I2. Precio total e IVA (art. 7 Bis).** El proveedor debe informar de forma notoria el **monto total a pagar**, incluyendo impuestos y cualquier otro cargo. El T&C ya dice que el total se confirma por WhatsApp; falta decir si el IVA está incluido y si Aram factura. Va como pregunta a Aram y a su contador (no damos asesoría fiscal). Esto es relevante porque Aram dijo "no necesitamos" la sección de revisión legal y fiscal en sus instrucciones: **recomendamos conservarla**; su propio texto pide revisión mexicana del aviso.

**I3. Métodos de pago no declarados.** Art. 76 Bis fr. V: el consumidor tiene derecho a conocer términos, costos, cargos adicionales y **formas de pago**. Añadido como `[[TO CONFIRM]]`. Conecta con privacidad (comprobantes de transferencia = dato financiero, consentimiento expreso).

**I4. "Reservado": el texto y el sitio dicen cosas distintas.** T&C: una pieza se reserva solo con el pago confirmado. El sitio (CLAUDE.md §5-6): `reserved` = Aram la está cerrando por WhatsApp y bloquea otra consulta. Propuesta: describir el "Reserved" provisional con plazo (`TO CONFIRM`) y qué pasa si dos pagan lo mismo (primer pago confirmado, reembolso al otro).

**I5. Promoción del Circle sin términos.** CIRCLE10 (10 % en la primera pieza) no aparece en los T&C. Se añade borrador con lo confirmado y las condiciones (un uso, solo pieza, no combinable, vigencia) como preguntas.

**I6. Envíos: umbral en MXN vs precios en USD.** MXN $130 por artículo y envío gratis desde MXN $3,100 con 2+ piezas: el cliente ve USD. Dos opciones en el JSON (A: mantener MXN calculado con el tipo de cambio de la cotización; B: umbral en USD). Además: ¿un set (collar + aretes) cuenta como 1 o 2 artículos? (hay 3 sets en el catálogo).

**I7. "Objetos" y "antique".** T&C intro/§2 y Envíos hablan de objetos y de "antique"; hoy el sitio solo publica joyería de los 60s a 90s. Se eliminan menciones a objetos (reponibles cuando publique) y "antique" (LFPC art. 39 exige advertir que son usados; evitar descripciones engañosas, art. 76 Bis fr. IV).

**I8. Canal de reclamos y envío de devoluciones.** Art. 53 fr. II: reclamaciones y devoluciones por **medios similares a los de la venta** (WhatsApp, no solo correo); fr. III: costos de transporte de devoluciones amparadas por garantía a cargo del proveedor, salvo pacto en contrario; fr. IV: informar precio, fecha aproximada de entrega, flete y seguro **antes** de la venta. Se añadió WhatsApp, estimado de entrega y cobertura del envío de retorno por defectos. También recomendamos confirmación escrita de la operación (arts. 52 y 55; art. 76 Bis 1 y NMX-COE-001-SCFI-2018, de aplicación voluntaria salvo adhesión a códigos de Profeco; no leímos el texto completo de la norma).

**I9. Garantía y vicios ocultos.** Si Aram ofrece garantía, mínimo 90 días (art. 77). Vicios ocultos: el consumidor elige reposición, rescisión o rebaja (art. 82). Se mencionó en Devoluciones. Pregunta a Aram.

**I10. Aviso en español.** El aviso será leído por clientas mexicanas; recomendamos versión ES revisada por abogado (el sitio ya es bilingüe). Nosotros podemos traducir tras la aprobación.

**I11. Cookies y banner.** La ley no regula cookies de forma expresa; aplican las reglas generales (consentimiento tácito válido si el aviso está disponible, art. 7; el aviso debe dar opciones para limitar el uso, art. 15 IV). Como GA4 y Meta Pixel se activarían por ID sin banner, recomendamos para Jair: (a) lista real de cookies/almacenamiento (`NEXT_LOCALE`, preferencia de moneda en `localStorage`, posible flag del pop-up), (b) cookie banner con opción de rechazar analítica y publicidad antes del lanzamiento, (c) verificar si Google Fonts sale de servidores de Google o si `next/font` los autoaloja (en ese caso no hay que mencionarlo), (d) el Pixel envía `Contact`/`Lead`/`ViewContent`: ya descritos en el aviso.

### SUGERENCIA

- **S1. Nombre comercial único.** Documentos: "Vintage Bijoux"; sitio: "Aramtaj Vintage"; Instagram: "Vintage Bijoux by Aram Taj". Propuesta: "Aramtaj Vintage" en documentos y "Vintage Bijoux by Aram Taj" solo como nombre de Instagram. Pregunta abierta para Aram.
- **S2. Correo Gmail.** Para dar confianza, un correo en el dominio (ya pendiente en CLAUDE.md §10).
- **S3. Nombre del botón.** Documentos y brief usan "Claim this piece"; CLAUDE.md §6 dice "Ask about this piece". Jair debe alinear el texto del botón con lo que dicen los T&C.
- **S4. Fecha "Last updated".** Poner la fecha real de publicación.
- **S5. 48 horas.** El texto ya está suavizado ("kindly request", "not a deadline that removes statutory rights"): **se mantiene**. Es menor que los 5 días hábiles legales, así que debe conservarse esa frase.
- **S6. PROFECO.** Añadimos la URL profeco.gob.mx; no añadimos teléfonos porque no los verificamos.
- **S7. Jurisdicción / venta fuera de México.** No se añadió tribunal competente ni envíos internacionales; son decisiones de negocio/abogado.

### Mapa de flujos reales (fase 1) usados para el aviso

| Flujo | Dato | Dónde se refleja |
|---|---|---|
| WhatsApp (mensaje precargado: pieza, SKU, precio, nombre, ciudad, código Circle) | Nombre, teléfono, ciudad, mensajes | §2, §3, §4 (WhatsApp/Meta) |
| Cierre de venta | Dirección, CP, teléfono para el courier, comprobante de pago | §2 (financieros = consentimiento expreso), §4 (courier, banco) |
| Circle y lista de espera (webhook, proveedor por definir) | Correo, nombre | §3 finalidad secundaria con vía de rechazo; §4 proveedor `TO CONFIRM`; aviso simplificado |
| GA4 + Meta Pixel (solo si hay ID) | IP, dispositivo, páginas, clics a WhatsApp, `Contact`, `Lead` | §3 secundarias, §4 transferencias, §7 |
| Vercel (hosting) | Logs técnicos, IP | §4 (EE. UU.) |
| Idioma/moneda | Cookie `NEXT_LOCALE`, `localStorage` | §7 necesarias |
| Shopify | No se usa en fase 1 | Eliminado |

## 2. Instrucciones para Jair (archivo 05)

- Las URLs `/pages/...` son estilo Shopify. En nuestro sitio las serviremos, por ejemplo, en `/en/policies/terms`, `/en/policies/shipping`, `/en/policies/returns`, `/en/policies/privacy` (y `/es/...`), con **redirecciones** desde `/pages/terms-and-conditions`, `/pages/shipping-policy`, `/pages/returns-and-refunds`, `/pages/privacy-policy`. Enlace en footer y enlaces cruzados. (Paso 2, EE. UU.: Shopify no hospedará estas páginas; el sitio sigue siendo la fuente.)
- "Settings → Policies / Online Store → Pages" no aplica en fase 1.
- Mostrar el aviso simplificado bajo el pop-up del Circle y el formulario de lista; enlace al aviso integral.
- "Legal & Tax Review (we don't need this)": no estamos de acuerdo en prescindir de ello (ver I2 y B1).

## 3. Preguntas para Aram (en inglés, listas para pegar en WhatsApp)

Hi Aram! We reviewed your four policies. They read well and we kept your voice. A few things only you can tell us before they go live. Short answers are fine.

**About the business**
1. What is the full legal name that should appear as the seller: your own name, or a company name?
2. What is the physical address in Mexico we can show to customers? (The law requires seller address and phone before a sale.)
3. Which sales WhatsApp number should we publish? Do you want to keep the Gmail address or use one on aramtajvintage.com?
4. Which name do you want everywhere: "Aramtaj Vintage" (like the website), "Vintage Bijoux", or both ("Aramtaj Vintage, Vintage Bijoux by Aram Taj")?
5. Who is the person in charge of privacy requests? (It can be you.)

**Payments and prices**
6. How do customers pay you (bank transfer / SPEI, other)? What do you see about the payer when they send proof?
7. In which currency does the customer pay you: pesos, dollars, or both?
8. Do you issue invoices (factura) if a customer asks? Is IVA included in your prices? (Please check with your accountant.)
9. Do you keep sales records for taxes? For how long?

**Reservations and promotion**
10. How long do you hold a piece for a customer who claims it while they pay (24 h, 48 h, other)?
11. Circle welcome code CIRCLE10 (10% off the first piece): one use per customer? Only the piece price, not shipping? Cannot be combined with other offers? Expiry date?

**Shipping**
12. Does a set (necklace + earrings) pay one shipping fee or two?
13. Free shipping starts at MXN $3,100 for 2+ items. Since the site shows USD, should we keep it in pesos (calculated with the exchange rate of the quote) or set a USD amount?
14. Which municipalities does Monterrey local delivery cover? Is it included in the MXN $130? By courier or by hand?
15. Which courier do you use and what is the normal transit time? Do you insure parcels and ask for a signature on delivery?
16. Do you ship outside Mexico for now?

**Returns**
17. Mexican consumer law lets customers cancel remote purchases within 5 business days after receiving them (customer pays return shipping, you refund the price). We replaced "Final Sale" with this and kept your policy for after that period. Is that OK for you? Please confirm with your lawyer.
18. Do you offer any warranty or authenticity guarantee on pieces? If yes, in what words?
19. How fast can you realistically reply to a claim (e.g. within 2 business days)?
20. If a piece arrives damaged or not as described, we wrote that you cover the return shipping. Do you agree?

**Privacy**
21. Do you ever sell or rent customer contact details to anyone? (We wrote that you do not.)
22. Which courier(s) and which bank/payment service handle customer data on your side?
23. Do you have a lawyer in Mexico who can review the privacy notice and returns policy before publishing? Do you want it published in both English and Spanish?

## 4. Fuentes consultadas

Texto oficial leído (descargado el 25-nov-2026):
- LFPC (Cámara de Diputados, última reforma DOF 12-dic-2025): arts. 7 Bis, 34, 39, 51 a 56, 76 Bis, 76 Bis 1, 77, 82 — https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPC.pdf
- LFPDPPP nueva (DOF 20-mar-2025, última reforma DOF 14-nov-2025): arts. 2, 7 a 12, 15 a 19, 21 a 36 — https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf
- DOF 20/03/2025 (publicación): https://dof.gob.mx/nota_detalle.php?codigo=5752569&fecha=20/03/2025 (aparece en búsqueda; no abierto)
- DOF 12/12/2025, reforma a art. 76 Bis LFPC: https://dof.gob.mx/nota_detalle.php?codigo=5775999&fecha=12/12/2025 (aparece en búsqueda; no abierto; texto leído en la LFPC consolidada)
- Profeco, "Compra en línea sin problemas" (confirma 5 días hábiles, datos del proveedor, precio total): https://www.gob.mx/profeco/articulos/compra-en-linea-sin-problemas
- DOF, declaratoria de vigencia NMX-COE-001-SCFI-2018 (30-abr-2019): https://dof.gob.mx/nota_detalle_popup.php?codigo=5559015 (solo resumen en búsqueda)
- Código de Ética en materia de Comercio Electrónico (Profeco): https://www.gob.mx/cms/uploads/attachment/file/621262/Acuerdo_por_el_que_se_emite_el_Codigo_de_Etica_en_materia_de_Comercio_Electronico.pdf (solo resumen)
- Ley Monetaria art. 8 (fuente secundaria, no oficial): https://mley.mx/LMEUM/articulo/8o/

Fuentes secundarias de contexto sobre la nueva LFPDPPP (despachos): Hogan Lovells, Garrigues, KPMG, EY, IAPP (resultados de búsqueda).

**No verificado:** el procedimiento exacto de queja ante la SABG para datos de particulares (su área, formato); si el Reglamento de 2011 sigue aplicando en lo que no contradice la ley nueva y si hay lineamientos nuevos; contenido completo de la NMX; si el plazo de "20 días" del art. 31 es hábil o natural; texto del DOF 12-dic-2025 (leímos la versión consolidada de Diputados).

## 5. Riesgos y pendientes

- Nada de esto está listo para publicar: hay 65 marcadores `[[TO CONFIRM]]` (60 distintos), entre ellos los bloqueantes: razón social, domicilio, WhatsApp, método y moneda de pago, y los detalles de Devoluciones.
- Requiere revisión de abogado antes de publicar: B1 (aviso), B2 (revocación), I1 (precio en MXN y USD), transferencias a Google/Meta/Vercel (calificación como encargado vs tercero), consentimiento del Circle (descuento a cambio de correo), uso de WhatsApp como canal de contrato.
- Fase 2 (EE. UU.): CCPA/CPRA y leyes estatales, sales tax y términos de checkout se tratan aparte; fuera de este alcance.
