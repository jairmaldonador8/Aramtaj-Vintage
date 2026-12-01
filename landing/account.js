/* Cuenta de clienta (account.html): mismo modelo de datos que el sitio Next.js (Supabase "Aram Taj Vintage").
   Sin sesión: SIGN IN (correo → código de 6 dígitos o enlace) junto a CREATE AN ACCOUNT.
   Con sesión: Resumen (código del Círculo), Reservas, Piezas guardadas, Tarjetas de regalo, Avisos, Datos personales.
   Fase 1 sin checkout: Aram cambia el estado de las reservas y emite las tarjetas a mano en Supabase;
   la clienta no puede tocar esas columnas (permisos por columna + RLS). Todo corre en el navegador. */
(() => {
  const mount = document.getElementById('acc');
  if (!mount || !window.AramAccount) return;
  const CIRCLE_CODE = 'BIJOUX10';   // el mismo que usa la tarjeta del Círculo (circle.js)
  const WA = 'https://wa.me/447734884545';
  const TABS = ['overview', 'reservations', 'wishlist', 'gifts', 'notifications', 'details'];

  const es = () => document.documentElement.lang === 'es';
  const T = () => es() ? {
    title: 'Mi cuenta', signIn: 'Iniciar sesión', register: 'Crear una cuenta',
    signInLede: 'Escribe tu correo y te enviamos un código. Sin contraseñas que recordar.',
    registerLede: 'Tu espacio privado con Aram Taj: tus reservas, tus piezas guardadas, tu código del Círculo y tus tarjetas de regalo, en todos tus dispositivos.',
    perks: ['Tus reservas y compras en un solo lugar', 'Piezas guardadas en todos tus dispositivos', 'Tu código del Círculo: 10% en tu primera pieza', 'Tarjetas de regalo y acceso anticipado a cada drop'],
    email: 'Correo', firstName: 'Nombre', lastName: 'Apellido', privacy: 'He leído y acepto el', privacyLink: 'aviso de privacidad',
    cont: 'Continuar', sending: 'Enviando…', codeTitle: 'Revisa tu correo',
    codeLede: e => `Enviamos un código de 6 dígitos a ${e}. También puedes abrir el enlace de ese correo.`,
    codeHint: 'Si no llega en unos minutos, revisa spam o pide uno nuevo. El envío de correos de cuentas todavía se está configurando: si no llega, escríbenos por WhatsApp.',
    code: 'Código', verify: 'Entrar', verifying: 'Revisando…', resend: 'Enviar un código nuevo', otherEmail: 'Usar otro correo', sent: 'Código enviado.',
    err: { email: 'Escribe un correo válido.', privacy: 'Acepta el aviso de privacidad para crear tu cuenta.', code: 'El código no es válido o ya expiró. Inténtalo de nuevo o pide uno nuevo.',
      rate: 'Demasiados intentos. Espera un minuto e inténtalo de nuevo.', generic: 'Algo salió mal. Inténtalo de nuevo.',
      mail: 'No pudimos enviar el correo. El envío de correos de cuentas todavía se está configurando en el dominio; inténtalo más tarde o escríbenos por WhatsApp.',
      unavailable: 'Las cuentas no están disponibles por ahora. Escríbenos por WhatsApp.', link: 'El enlace no es válido o ya expiró. Pide uno nuevo.' },
    wa: 'Escribir por WhatsApp',
    hello: n => (n ? `Hola, ${n}` : 'Hola'), since: d => `Miembro desde ${d}`, signOut: 'Cerrar sesión',
    tabs: { overview: 'Resumen', reservations: 'Reservas', wishlist: 'Piezas guardadas', gifts: 'Tarjetas de regalo', notifications: 'Avisos', details: 'Datos personales' },
    circleTitle: 'Tu código del Círculo', circleBody: '10% en tu primera pieza. Viaja en tu mensaje de WhatsApp al apartar; Aram lo aplica cuando la cierras.',
    copy: 'Copiar código', copied: 'Copiado', viewAll: 'Ver todo',
    emptyRes: 'Cuando apartes o preguntes por una pieza con tu sesión iniciada, aparecerá aquí.',
    emptyWish: 'Guarda piezas en tu bolsa y aparecerán aquí, en todos tus dispositivos.', emptyGifts: 'Todavía no tienes tarjetas de regalo.',
    shop: 'Descubrir las piezas',
    status: { requested: 'Enviada a Aram', reserved: 'Apartada para ti', purchased: 'Comprada', cancelled: 'Cancelada' },
    intent: { buy: 'Reserva', photos: 'Más fotos', question: 'Pregunta' },
    giftTitle: 'Regalar una tarjeta', giftLede: 'Elige el monto y para quién es. Aram te confirma el pago por WhatsApp y la tarjeta aparece aquí cuando se emite.',
    giftAmount: 'Monto (USD)', giftTo: 'Nombre de quien la recibe', giftToEmail: 'Correo de quien la recibe (opcional)', giftMessage: 'Mensaje (opcional)',
    giftSend: 'Solicitar tarjeta', giftSent: 'Solicitud enviada. Aram te confirmará por WhatsApp.',
    giftStatus: { requested: 'Solicitada', issued: 'Activa', cancelled: 'Cancelada' }, giftBalance: 'Saldo',
    giftWa: (a, to) => `Hola Aram, quisiera una tarjeta de regalo de ${a}${to ? ` para ${to}` : ''}. La solicité desde mi cuenta en el sitio.`,
    notifyTitle: 'Sobre qué te avisamos', notify: { drops: 'Nuevos drops y la temporada de invierno', wishlist: 'Una pieza guardada se aparta o se vende', us: 'El lanzamiento en EE. UU.' },
    notifyNote: 'Por correo, pocas veces. Puedes cambiarlo cuando quieras.', save: 'Guardar', saving: 'Guardando…', saved: 'Guardado',
    phone: 'Teléfono (WhatsApp)', city: 'Ciudad', country: 'País', language: 'Preferred language'.replace('Preferred language', 'Idioma preferido'), remove: 'Quitar',
    onReq: 'Precio a consultar',
  } : {
    title: 'My account', signIn: 'Sign in', register: 'Create an account',
    signInLede: 'Enter your email and we’ll send you a code. No password to remember.',
    registerLede: 'Your private space with Aram Taj: your reservations, your saved pieces, your Circle code and your gift cards, on every device.',
    perks: ['Your reservations and purchases, in one place', 'Saved pieces on every device', 'Your Circle code: 10% off your first piece', 'Gift cards and first access to every drop'],
    email: 'Email', firstName: 'First name', lastName: 'Last name', privacy: 'I have read and accept the', privacyLink: 'privacy policy',
    cont: 'Continue', sending: 'Sending…', codeTitle: 'Check your inbox',
    codeLede: e => `We sent a 6-digit code to ${e}. You can also open the link in that email.`,
    codeHint: 'If it doesn’t arrive in a few minutes, check spam or ask for a new one. Account emails are still being set up on our domain: if nothing arrives, message us on WhatsApp.',
    code: 'Code', verify: 'Sign in', verifying: 'Checking…', resend: 'Send a new code', otherEmail: 'Use another email', sent: 'Code sent.',
    err: { email: 'Please enter a valid email.', privacy: 'Please accept the privacy policy to create your account.', code: 'That code is not valid or has expired. Try again or send a new one.',
      rate: 'Too many attempts. Please wait a minute and try again.', generic: 'Something went wrong. Please try again.',
      mail: 'We couldn’t send the email. Account emails are still being set up on our domain: please try again later or message us on WhatsApp.',
      unavailable: 'Accounts are not available right now. Write to us on WhatsApp.', link: 'That link is not valid or has expired. Ask for a new one.' },
    wa: 'Message on WhatsApp',
    hello: n => (n ? `Hello, ${n}` : 'Hello'), since: d => `Member since ${d}`, signOut: 'Sign out',
    tabs: { overview: 'Overview', reservations: 'Reservations', wishlist: 'Saved pieces', gifts: 'Gift cards', notifications: 'Notifications', details: 'Personal details' },
    circleTitle: 'Your Circle code', circleBody: '10% off your first piece. It travels in your WhatsApp message when you reserve; Aram applies it when you claim it.',
    copy: 'Copy code', copied: 'Copied', viewAll: 'View all',
    emptyRes: 'When you reserve a piece or ask about one while signed in, it appears here.',
    emptyWish: 'Add pieces to your bag and they appear here, on every device.', emptyGifts: 'No gift cards yet.',
    shop: 'Discover the pieces',
    status: { requested: 'Sent to Aram', reserved: 'Reserved for you', purchased: 'Purchased', cancelled: 'Cancelled' },
    intent: { buy: 'Reservation', photos: 'More photos', question: 'Question' },
    giftTitle: 'Offer a gift card', giftLede: 'Choose an amount and who it is for. Aram confirms the payment with you on WhatsApp and the card appears here once issued.',
    giftAmount: 'Amount (USD)', giftTo: 'Recipient’s name', giftToEmail: 'Recipient’s email (optional)', giftMessage: 'Message (optional)',
    giftSend: 'Request gift card', giftSent: 'Request sent. Aram will confirm with you on WhatsApp.',
    giftStatus: { requested: 'Requested', issued: 'Active', cancelled: 'Cancelled' }, giftBalance: 'Balance',
    giftWa: (a, to) => `Hello Aram, I’d like a gift card of ${a}${to ? ` for ${to}` : ''}. I requested it from my account on the website.`,
    notifyTitle: 'What we tell you about', notify: { drops: 'New drops and the Winter Season', wishlist: 'A saved piece is reserved or sold', us: 'The US launch' },
    notifyNote: 'By email, rarely. You can change this at any time.', save: 'Save', saving: 'Saving…', saved: 'Saved',
    phone: 'Phone (WhatsApp)', city: 'City', country: 'Country', language: 'Preferred language', remove: 'Remove',
    onReq: 'Price on request',
  };

  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n, c = 'USD') => `$${new Intl.NumberFormat(es() ? 'es-MX' : 'en-US', { maximumFractionDigits: 0 }).format(n)} ${c}`;
  const fmtDate = (d, o) => new Intl.DateTimeFormat(es() ? 'es-MX' : 'en-US', o).format(new Date(d));
  const thumb = src => `img/thumbs/${String(src).split('/').pop()}`;

  const S = { session: undefined, step: { kind: 'form' }, err: '', busy: false, tab: 'overview', profile: null, reservations: [], gifts: [], remote: [], note: '', v: {} };
  const val = id => esc(S.v[id] || '');
  let sb = null;

  /* ---------------- render ---------------- */
  function render() {
    const t = T();
    if (S.session === undefined) { mount.innerHTML = '<div class="acc__boot" aria-busy="true"><i></i></div>'; return; }
    mount.innerHTML = `<div class="acc__in">${S.session ? dashboard(t) : (S.step.kind === 'code' ? codeStep(t) : auth(t))}</div>`;
    const m = mount.querySelector('.acc__msg'); if (m && (S.err || S.note) && !S.session) m.scrollIntoView({ block: 'nearest' });
  }

  function msgBlock(t) {
    const wa = S.err && S.err !== T().err.code && S.err !== T().err.email && S.err !== T().err.privacy && S.err !== T().err.rate
      ? ` <a class="acc__link" href="${WA}" target="_blank" rel="noopener">${t.wa}</a>` : '';
    return `<p class="acc__msg ${S.note ? 'is-ok' : ''}" role="alert" aria-live="polite">${esc(S.err || S.note)}${S.err ? wa : ''}</p>`;
  }

  function auth(t) {
    return `<p class="acc__k acc__center">Aram Taj</p><h1 class="acc__h1">${t.title}</h1>
    <div class="acc__cols">
      <form class="acc__col" id="f-in" novalidate>
        <h2>${t.signIn}</h2><p class="acc__txt">${t.signInLede}</p>
        <label class="acc__fl" for="in-email">${t.email}</label>
        <input class="acc__field" id="in-email" value="${val('in-email')}" name="email" type="email" required autocomplete="email" inputmode="email">
        <button class="acc__btn" type="submit" ${S.busy ? 'disabled' : ''}>${S.busy ? t.sending : t.cont}</button>
      </form>
      <form class="acc__col" id="f-up" novalidate>
        <h2>${t.register}</h2><p class="acc__txt">${t.registerLede}</p>
        <ul class="acc__perks">${t.perks.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
        <div class="acc__row2">
          <div><label class="acc__fl" for="up-fn">${t.firstName}</label><input class="acc__field" id="up-fn" value="${val('up-fn')}" name="first_name" required autocomplete="given-name" maxlength="80"></div>
          <div><label class="acc__fl" for="up-ln">${t.lastName}</label><input class="acc__field" id="up-ln" value="${val('up-ln')}" name="last_name" autocomplete="family-name" maxlength="80"></div>
        </div>
        <label class="acc__fl" for="up-email">${t.email}</label>
        <input class="acc__field" id="up-email" value="${val('up-email')}" name="email" type="email" required autocomplete="email" inputmode="email">
        <label class="acc__chk"><input type="checkbox" id="up-priv" name="privacy" required ${S.v["up-priv"] ? 'checked' : ''}><span>${t.privacy} <a href="privacy.html" target="_blank" rel="noopener">${t.privacyLink}</a>.</span></label>
        <button class="acc__btn" type="submit" ${S.busy ? 'disabled' : ''}>${S.busy ? t.sending : t.register}</button>
      </form>
    </div>${msgBlock(t)}`;
  }

  function codeStep(t) {
    return `<form class="acc__code-step" id="f-code" novalidate>
      <p class="acc__k">Aram Taj</p><h1 class="acc__h1">${t.codeTitle}</h1>
      <p class="acc__txt" style="margin-left:auto;margin-right:auto">${t.codeLede(esc(S.step.email))}</p>
      <label class="acc__fl" for="code">${t.code}</label>
      <input class="acc__field acc__field--code" id="code" name="code" required autocomplete="one-time-code" inputmode="numeric" pattern="[0-9 ]{6,8}" maxlength="8">
      <button class="acc__btn" type="submit" ${S.busy ? 'disabled' : ''}>${S.busy ? t.verifying : t.verify}</button>
      ${msgBlock(t)}
      <p class="acc__txt" style="font-size:12.5px;margin:0 auto 18px;color:#5a5144">${t.codeHint}</p>
      <div style="display:flex;justify-content:center;gap:26px;flex-wrap:wrap">
        <button type="button" class="acc__link" data-act="resend">${t.resend}</button>
        <button type="button" class="acc__link" data-act="other">${t.otherEmail}</button>
      </div></form>`;
  }

  function dashboard(t) {
    const u = S.session.user, p = S.profile;
    const tabs = TABS.map(k => `<li><button type="button" class="acc__tab" data-tab="${k}" ${S.tab === k ? 'aria-current="page"' : ''}>${t.tabs[k]}</button></li>`).join('')
      + `<li><button type="button" class="acc__tab" data-act="signout" style="color:#8a8174">${t.signOut}</button></li>`;
    return `<header><p class="acc__k acc__center">${t.title}</p><h1 class="acc__hello">${esc(t.hello(p && p.first_name || ''))}</h1>
      <p class="acc__meta">${esc(t.since(fmtDate(u.created_at, { month: 'long', year: 'numeric' })))} · ${esc(u.email)}</p></header>
      <nav class="acc__tabs" aria-label="${t.title}"><ul>${tabs}</ul></nav>
      <section class="acc__sec" id="acc-sec">${section(t)}</section>`;
  }

  const empty = (text) => `<div class="acc__empty"><p class="acc__txt">${text}</p><a class="acc__link" href="shop.html">${T().shop}</a></div>`;

  function resRow(r, t) {
    const price = r.price_amount != null ? `<span class="k">${money(Number(r.price_amount), r.currency)}</span>` : '';
    const img = r.image_url ? `<img src="${esc(r.image_url)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : '<img alt="">';
    return `<a class="acc__res" href="piece.html?id=${encodeURIComponent(r.handle)}">${img}
      <div><span class="k">${t.intent[r.intent] || ''} · ${fmtDate(r.created_at, { day: 'numeric', month: 'short', year: 'numeric' })}${r.sku ? ' · ' + esc(r.sku) : ''}</span><b>${esc(r.title)}</b>${price}</div>
      <p class="acc__status" data-s="${esc(r.status)}">${t.status[r.status] || ''}</p></a>`;
  }

  function section(t) {
    const p = S.profile;
    switch (S.tab) {
      case 'overview': {
        const code = (p && p.circle_code && p.circle_code !== 'CIRCLE10') ? p.circle_code : CIRCLE_CODE;
        const last = S.reservations[0];
        return `<div class="acc__grid2">
          <div class="acc__card"><p class="acc__label" style="color:#6a5330">${t.circleTitle}</p><p class="acc__code">${esc(code)}</p>
            <p class="acc__txt" style="margin:18px auto 0">${t.circleBody}</p>
            <button class="acc__link" style="margin-top:24px" type="button" data-act="copy" data-code="${esc(code)}">${t.copy}</button></div>
          <div><p class="acc__label">${t.tabs.reservations}</p>
            ${last ? `<div style="margin-top:22px">${resRow(last, t)}<button class="acc__link" style="margin-top:26px" type="button" data-tab="reservations">${t.viewAll}</button></div>` : empty(t.emptyRes)}</div></div>`;
      }
      case 'reservations':
        return S.reservations.length ? `<ul class="acc__list">${S.reservations.map(r => `<li>${resRow(r, t)}</li>`).join('')}</ul>` : empty(t.emptyRes);
      case 'wishlist': {
        const items = savedItems();
        if (!items.length) return empty(t.emptyWish);
        return `<ul class="acc__saved">${items.map(i => `<li><a href="piece.html?id=${encodeURIComponent(i.id)}"><img src="${esc(i.img ? thumb(i.img) : '')}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${esc(i.img || '')}'">
          <p>${esc(es() ? (i.es || i.en) : i.en)}</p>${i.price ? `<p style="color:#5a5144">${money(i.price)}</p>` : ''}</a>
          <button type="button" data-rm="${esc(i.id)}" aria-label="${t.remove}">×</button></li>`).join('')}</ul>`;
      }
      case 'gifts':
        return `<div class="acc__grid2"><div>${S.gifts.length ? `<ul class="acc__list">${S.gifts.map(g => `<li style="display:flex;justify-content:space-between;gap:16px;align-items:baseline">
            <div><b style="font:400 24px var(--serif)">${money(Number(g.amount), g.currency)}</b><p class="acc__meta" style="text-align:left;margin-top:6px">${esc([g.recipient_name, g.code].filter(Boolean).join(' · '))}</p></div>
            <div class="acc__status">${t.giftStatus[g.status] || ''}${g.balance != null ? `<p class="acc__meta" style="margin-top:6px;text-align:right">${t.giftBalance}: ${money(Number(g.balance), g.currency)}</p>` : ''}</div></li>`).join('')}</ul>` : empty(t.emptyGifts)}</div>
          <form id="f-gift" novalidate><h2 class="acc__label">${t.giftTitle}</h2><p class="acc__txt">${t.giftLede}</p>
            <fieldset class="acc__chips" style="margin-top:22px"><legend class="acc__fl" style="margin:0 0 6px">${t.giftAmount}</legend>
              ${[100, 200, 300, 500].map((v, i) => `<label class="acc__chip"><input type="radio" name="amount" value="${v}" ${i === 1 ? 'checked' : ''}><span>$${v}</span></label>`).join('')}</fieldset>
            <label class="acc__fl" for="g-to">${t.giftTo}</label><input class="acc__field" id="g-to" name="to" maxlength="120">
            <label class="acc__fl" for="g-te">${t.giftToEmail}</label><input class="acc__field" id="g-te" name="to_email" type="email" maxlength="200">
            <label class="acc__fl" for="g-m">${t.giftMessage}</label><textarea class="acc__field" id="g-m" name="message" maxlength="500" rows="3" style="resize:none"></textarea>
            <button class="acc__btn" type="submit" ${S.busy ? 'disabled' : ''}>${S.busy ? t.sending : t.giftSend}</button>
            <p class="acc__msg ${S.note ? 'is-ok' : ''}" aria-live="polite">${esc(S.err || S.note)}</p></form></div>`;
      case 'notifications': {
        if (!p) return '<div class="acc__boot"><i></i></div>';
        const rows = [['notify_drops', t.notify.drops], ['notify_wishlist', t.notify.wishlist], ['notify_us_launch', t.notify.us]];
        return `<div class="acc__narrow"><h2 class="acc__label">${t.notifyTitle}</h2>
          <ul class="acc__list" style="margin-top:22px">${rows.map(([k, l]) => `<li style="padding:0"><label class="acc__sw"><span>${l}</span><input type="checkbox" role="switch" data-notify="${k}" ${p[k] ? 'checked' : ''}></label></li>`).join('')}</ul>
          <p class="acc__txt" style="margin-top:16px;color:#5a5144">${t.notifyNote} <span aria-live="polite">${S.note ? '· ' + esc(S.note) : ''}${S.err ? '· ' + esc(S.err) : ''}</span></p></div>`;
      }
      case 'details': {
        if (!p) return '<div class="acc__boot"><i></i></div>';
        const f = (n, l, auto, type) => `<div><label class="acc__fl" for="d-${n}">${l}</label><input class="acc__field" id="d-${n}" name="${n}" type="${type || 'text'}" autocomplete="${auto}" maxlength="80" value="${esc(p[n] || '')}"></div>`;
        return `<form class="acc__narrow" id="f-details" novalidate><div class="acc__row2">${f('first_name', t.firstName, 'given-name')}${f('last_name', t.lastName, 'family-name')}${f('phone', t.phone, 'tel', 'tel')}${f('city', t.city, 'address-level2')}${f('country', t.country, 'country-name')}
          <div><label class="acc__fl" for="d-lang">${t.language}</label><select class="acc__field" id="d-lang" name="lang"><option value="en" ${p.lang === 'en' ? 'selected' : ''}>English</option><option value="es" ${p.lang === 'es' ? 'selected' : ''}>Español</option></select></div></div>
          <button class="acc__btn" style="width:auto;padding-left:56px;padding-right:56px" type="submit" ${S.busy ? 'disabled' : ''}>${S.busy ? t.saving : (S.note || t.save)}</button>
          ${S.err ? `<p class="acc__msg">${esc(S.err)}</p>` : ''}</form>`;
      }
    }
    return '';
  }

  /* Piezas guardadas = la bolsa de este navegador + lo que ya estaba en la cuenta (wishlist_items) */
  const keyOf = p => p.id || p.img + p.en;
  function savedItems() {
    const out = new Map();
    (window.AramBag ? AramBag.items() : []).forEach(i => out.set(i.id, i));
    let list = null; try { list = typeof PRODUCTS !== 'undefined' ? PRODUCTS : null; } catch (e) {}
    if (list) {
      const by = new Map(list.map(p => [keyOf(p), p]));
      S.remote.forEach(h => { if (!out.has(h) && by.has(h)) { const p = by.get(h); out.set(h, { id: h, en: p.en, es: p.es, img: p.img, price: p.price }); } });
    }
    return [...out.values()];
  }
  function loadCatalog() {
    try { if (typeof PRODUCTS !== 'undefined') return; } catch (e) {}
    const s = document.createElement('script');
    const cur = document.querySelector('script[src*="catalog.js"]');
    s.src = cur ? cur.getAttribute('src') : 'catalog.js?v=12';
    s.onload = () => { if (S.session && S.tab === 'wishlist') render(); };
    document.head.appendChild(s);
  }

  /* ---------------- datos ---------------- */
  async function load() {
    if (!sb || !S.session) return;
    const uid = S.session.user.id;
    const [p, r, g, w] = await Promise.all([
      sb.from('profiles').select('*').eq('id', uid).maybeSingle(),
      sb.from('reservations').select('*').order('created_at', { ascending: false }),
      sb.from('gift_cards').select('*').order('created_at', { ascending: false }),
      sb.from('wishlist_items').select('handle'),
    ]);
    if (p.data) S.profile = p.data;
    if (r.data) S.reservations = r.data;
    if (g.data) S.gifts = g.data;
    if (w.data) S.remote = w.data.map(x => x.handle);
    // sube a la cuenta lo que ya estaba en la bolsa (sin duplicar)
    const local = (window.AramBag ? AramBag.items() : []).map(i => i.id).filter(id => !S.remote.includes(id));
    if (local.length) {
      const { error } = await sb.from('wishlist_items').upsert(local.map(h => ({ user_id: uid, handle: h })), { ignoreDuplicates: true });
      if (!error) S.remote = S.remote.concat(local);
    }
    render();
  }

  function setSession(sess) {
    const was = S.session && S.session.user.id;
    S.session = sess || null;
    if (S.session) {
      if (was !== S.session.user.id) { S.err = ''; S.note = ''; S.step = { kind: 'form' }; render(); load(); loadCatalog(); }
      else render();
    } else { S.profile = null; S.reservations = []; S.gifts = []; S.remote = []; render(); }
    document.querySelectorAll('.nav__acct').forEach(a => a.toggleAttribute('data-signed-in', !!S.session));
  }

  /* ---------------- acciones ---------------- */
  async function send(email, register, meta) {
    const t = T();
    if (!sb) { S.err = t.err.unavailable; return render(); }
    if (!/^\S+@\S+\.\S+$/.test(email)) { S.err = t.err.email; return render(); }
    S.busy = true; S.err = ''; S.note = ''; render();
    let error = null;
    try {
      ({ error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname, data: register ? meta : { lang: es() ? 'es' : 'en' } } }));
    } catch (e) { error = e || { message: 'network' }; }
    S.busy = false;
    if (error) {
      const st = error.status;
      S.err = st === 429 ? t.err.rate : (st >= 500 || /email|smtp|mail|rate/i.test(error.message || '') ? t.err.mail : t.err.generic);
      return render();
    }
    S.step = { kind: 'code', email }; S.err = ''; S.note = t.sent;
    render();
    const c = document.getElementById('code'); c && c.focus();
  }

  mount.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, t = T(), fd = new FormData(f);
    if (f.id === 'f-in') return send(String(fd.get('email') || '').trim(), false);
    if (f.id === 'f-up') {
      if (fd.get('privacy') !== 'on') { S.err = t.err.privacy; return render(); }
      return send(String(fd.get('email') || '').trim(), true, { first_name: String(fd.get('first_name') || '').trim(), last_name: String(fd.get('last_name') || '').trim(), lang: es() ? 'es' : 'en', privacy_accepted: 'true' });
    }
    if (f.id === 'f-code') {
      const token = String(fd.get('code') || '').replace(/\D/g, '');
      if (token.length < 6) { S.err = t.err.code; S.note = ''; return render(); }
      S.busy = true; S.err = ''; S.note = ''; render();
      const { error } = await sb.auth.verifyOtp({ email: S.step.email, token, type: 'email' });
      S.busy = false;
      if (error) { S.err = error.status === 429 ? t.err.rate : t.err.code; render(); }
      return;   // con éxito, onAuthStateChange cambia la vista
    }
    if (f.id === 'f-gift') {
      const amount = Number(fd.get('amount')); if (!(amount > 0)) return;
      S.busy = true; S.err = ''; S.note = ''; render();
      const to = String(fd.get('to') || '').trim();
      const { error } = await sb.from('gift_cards').insert({ user_id: S.session.user.id, amount, currency: 'USD', recipient_name: to || null, recipient_email: String(fd.get('to_email') || '').trim() || null, message: String(fd.get('message') || '').trim() || null });
      S.busy = false;
      if (error) { S.err = t.err.generic; return render(); }
      S.note = t.giftSent; await load();
      window.open(`${WA}?text=${encodeURIComponent(t.giftWa(money(amount), to))}`, '_blank', 'noopener');
      return;
    }
    if (f.id === 'f-details') {
      const v = k => String(fd.get(k) || '').trim() || null;
      S.busy = true; S.err = ''; S.note = ''; render();
      const { data, error } = await sb.from('profiles').update({ first_name: v('first_name'), last_name: v('last_name'), phone: v('phone'), city: v('city'), country: v('country'), lang: fd.get('lang') === 'es' ? 'es' : 'en' }).eq('id', S.session.user.id).select('*').maybeSingle();
      S.busy = false;
      if (error || !data) S.err = t.err.generic; else { S.profile = data; S.note = t.saved; setTimeout(() => { S.note = ''; if (S.tab === 'details') render(); }, 2200); }
      render();
    }
  });

  mount.addEventListener('click', async e => {
    const t = T();
    const tab = e.target.closest('[data-tab]');
    if (tab) { S.tab = tab.dataset.tab; S.err = ''; S.note = ''; try { history.replaceState(null, '', '#' + S.tab); } catch (x) {} render(); if (S.tab === 'wishlist') loadCatalog(); return; }
    const rm = e.target.closest('[data-rm]');
    if (rm) {
      const id = rm.dataset.rm;
      if (window.AramBag) AramBag.remove(id);
      S.remote = S.remote.filter(h => h !== id);
      render();
      sb && sb.from('wishlist_items').delete().eq('user_id', S.session.user.id).eq('handle', id).then(() => {});
      return;
    }
    const act = e.target.closest('[data-act]');
    if (!act) return;
    const a = act.dataset.act;
    if (a === 'signout') { await sb.auth.signOut(); S.tab = 'overview'; return; }
    if (a === 'other') { S.step = { kind: 'form' }; S.err = ''; S.note = ''; return render(); }
    if (a === 'resend') return send(S.step.email, false);
    if (a === 'copy') {
      try { await navigator.clipboard.writeText(act.dataset.code); act.textContent = t.copied; setTimeout(() => { act.textContent = T().copy; }, 2000); } catch (x) {}
    }
  });
  mount.addEventListener('input', e => { if (e.target.id) S.v[e.target.id] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; });
  mount.addEventListener('change', async e => {
    if (e.target.id === 'up-priv') S.v['up-priv'] = e.target.checked;
    const k = e.target.dataset && e.target.dataset.notify;
    if (!k || !S.session) return;
    const t = T();
    S.err = ''; S.note = '';
    const { data, error } = await sb.from('profiles').update({ [k]: e.target.checked }).eq('id', S.session.user.id).select('*').maybeSingle();
    if (error || !data) S.err = t.err.generic; else { S.profile = data; S.note = t.saved; setTimeout(() => { S.note = ''; if (S.tab === 'notifications') render(); }, 2200); }
    render();
  });

  // el idioma cambia con EN/ES: se vuelve a dibujar
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setTimeout(render, 0)));
  if (window.AramBag) AramBag.subscribe(() => { if (S.session && S.tab === 'wishlist') render(); });

  /* ---------------- arranque ---------------- */
  render();
  const h = location.hash.slice(1); if (TABS.includes(h)) S.tab = h;
  const hashErr = new URLSearchParams(location.hash.replace(/^#/, '')).get('error_description') || new URLSearchParams(location.search).get('error_description');
  AramAccount.client().then(async c => {
    sb = c;
    sb.auth.onAuthStateChange((_ev, sess) => setSession(sess));
    const { data } = await sb.auth.getSession();
    if (hashErr && !data.session) S.err = T().err.link;
    setSession(data.session);
  }).catch(() => { S.session = null; S.err = T().err.unavailable; render(); });
})();
