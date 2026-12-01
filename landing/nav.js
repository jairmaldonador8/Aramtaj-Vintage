/* nav + cuenta — premium pass (1 dic 2026)
   · barra: se esconde al bajar y vuelve al subir; esmerilada en cuanto hay scroll (en la portada, transparente arriba)
   · panel Shop (foto que cambia con la categoría)
   · Join → abre la tarjeta del Círculo (carga circle.js si la página no lo trae)
   · contador de la bolsa y punto de sesión
   · window.AramAccount: cliente de Supabase compartido + logReservation() para la ficha de pieza */
(() => {
  const nav = document.querySelector('.nav');
  const root = document.documentElement;
  const here = (document.currentScript && document.currentScript.src) || '';
  const base = here ? here.slice(0, here.lastIndexOf('/') + 1) : '';

  /* ---------- Barra que se esconde / vuelve ---------- */
  if (nav) {
    let lastY = scrollY, ticking = false, dirAcc = 0;
    const sticky = nav.classList.contains('nav--solid');
    const apply = () => {
      ticking = false;
      const y = Math.max(0, scrollY), dy = y - lastY;
      lastY = y;
      nav.classList.toggle('nav--scrolled', y > 24);
      if (y < 80) { nav.classList.remove('nav--away'); dirAcc = 0; return; }
      if (root.classList.contains('menu-open')) return;
      if ((dy > 0) !== (dirAcc > 0)) dirAcc = 0;   // cambio de sentido: reinicia el acumulado
      dirAcc += dy;
      if (dirAcc > 14) nav.classList.add('nav--away');          // bajando: se esconde
      else if (dirAcc < -8) nav.classList.remove('nav--away');  // subiendo: vuelve
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(apply); } }, { passive: true });
    // foco con teclado dentro de la barra: siempre visible
    nav.addEventListener('focusin', () => nav.classList.remove('nav--away'));
    apply();
    void sticky;
  }

  /* ---------- Panel Shop: foto según la categoría ---------- */
  const mega = document.querySelector('.nav__mega');
  if (mega) {
    const fig = mega.querySelector('.nav__mega-fig img');
    const links = [...mega.querySelectorAll('.nav__mega-cats a[data-img]')];
    const show = a => {
      const src = a.dataset.img;
      if (fig.getAttribute('src') !== src) { fig.classList.remove('is-on'); fig.onload = () => fig.classList.add('is-on'); fig.src = src; }
      else fig.classList.add('is-on');
    };
    links.forEach(a => { a.addEventListener('mouseenter', () => show(a)); a.addEventListener('focus', () => show(a)); });
    const has = mega.closest('.nav__has');
    has && has.addEventListener('mouseenter', () => links[1] && !fig.getAttribute('src') && show(links[1]), { once: true });
    // Esc cierra el panel aunque el foco siga dentro
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && has && has.contains(document.activeElement)) document.activeElement.blur(); });
    // al navegar a una sección de esta misma página, el panel se retira
    mega.addEventListener('click', e => { if (e.target.closest('a')) setTimeout(() => document.activeElement && document.activeElement.blur(), 0); });
  }

  /* ---------- Contador de la bolsa (bag.js escribe " · 2" en .bag-n) ---------- */
  document.querySelectorAll('.bag-btn').forEach(btn => {
    const n = btn.querySelector('.bag-n'), lbl = btn.querySelector('.nav__lbl');
    if (!n) return;
    const sync = () => {
      const num = (n.textContent.match(/\d+/) || [''])[0];
      btn.dataset.n = num;
      if (lbl) lbl.dataset.c = num ? ' (' + num + ')' : '';
    };
    new MutationObserver(sync).observe(n, { childList: true, characterData: true, subtree: true });
    sync();
  });

  /* ---------- Sesión: punto en el ícono de cuenta ---------- */
  const signedIn = () => { try { const v = JSON.parse(localStorage.getItem('at-account') || 'null'); return !!(v && (v.access_token || (v.currentSession && v.currentSession.access_token))); } catch (e) { return false; } };
  const markAcct = () => document.querySelectorAll('.nav__acct').forEach(a => a.toggleAttribute('data-signed-in', signedIn()));
  markAcct();
  addEventListener('storage', e => { if (e.key === 'at-account') markAcct(); });

  /* ---------- Join the Circle ---------- */
  let circleLoading = null;
  function withCircle() {
    if (window.AramCircle && window.AramCircle.open) return Promise.resolve(window.AramCircle);
    if (circleLoading) return circleLoading;
    circleLoading = new Promise((res, rej) => {
      window.__aramCircleManual = true;   // páginas sin circle.js (políticas, 404): no se abre sola, solo con Join
      const s = document.createElement('script');
      s.src = base + 'circle.js?v=13';
      s.onload = () => (window.AramCircle && window.AramCircle.open ? res(window.AramCircle) : rej());
      s.onerror = rej;
      document.head.appendChild(s);
    });
    return circleLoading;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-circle-open]');
    if (!b) return;
    e.preventDefault();
    const menu = document.getElementById('site-menu');
    const go = () => withCircle().then(c => c.open()).catch(() => {});
    if (menu && !menu.hidden) { menu.querySelector('.menu__close').click(); setTimeout(go, 420); } else go();
  });

  /* ---------- Cuenta (Supabase) compartida ---------- */
  const SB_URL = 'https://igurhopenvxzihrhgsou.supabase.co';
  const SB_KEY = 'sb_publishable_zAU8wnhP5AtKoKNFVRcymw_fuq7u45t';   // pública por diseño: RLS protege los datos
  const SB_SRC = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
  let sbLoading = null, sbClient = null;
  function client() {
    if (sbClient) return Promise.resolve(sbClient);
    if (sbLoading) return sbLoading;
    sbLoading = new Promise((res, rej) => {
      const make = () => {
        try {
          sbClient = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'at-account' } });
          res(sbClient);
        } catch (x) { rej(x); }
      };
      if (window.supabase && window.supabase.createClient) return make();
      const s = document.createElement('script');
      s.src = SB_SRC; s.crossOrigin = 'anonymous';
      s.onload = make; s.onerror = () => { sbLoading = null; rej(new Error('supabase-load')); };
      document.head.appendChild(s);
    });
    return sbLoading;
  }
  window.AramAccount = {
    client,
    signedIn,
    /* Cada "Reservar / Preguntar" con sesión se guarda en `reservations` (Aram cambia el estado a mano en Supabase).
       r = { handle, sku, title, image_url, price_amount, intent: 'buy' | 'photos' | 'question' }. Sin sesión no hace nada. */
    async logReservation(r) {
      if (!signedIn()) return false;
      try {
        const sb = await client();
        const { data } = await sb.auth.getSession();
        const uid = data && data.session && data.session.user.id;
        if (!uid) return false;
        const { error } = await sb.from('reservations').insert({
          user_id: uid, handle: String(r.handle).slice(0, 200), sku: r.sku ? String(r.sku).slice(0, 40) : null,
          title: String(r.title || r.handle).slice(0, 300), image_url: r.image_url ? String(r.image_url).slice(0, 500) : null,
          price_amount: r.price_amount != null ? Number(r.price_amount) : null, currency: 'USD',
          intent: ['buy', 'photos', 'question'].includes(r.intent) ? r.intent : 'buy',
        });
        return !error;
      } catch (e) { return false; }
    },
  };
})();
