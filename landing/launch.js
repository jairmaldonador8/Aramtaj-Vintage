/* Lanzamiento: 1 de diciembre de 2026, 00:00 hora de Ciudad de México (UTC-6).
   Antes de esa hora: cuenta regresiva en la portada (bajo "Collection 01 · Vintage") y WhatsApp bloqueado en todo el sitio
   (botones atenuados; al tocarlos, aviso). A la hora exacta todo se activa solo, aunque la página siga abierta.
   Prueba: ?launchtest=20 simula que faltan 20 segundos. */
(() => {
  let LAUNCH = Date.parse('2026-12-01T06:00:00Z');
  const test = +new URLSearchParams(location.search).get('launchtest');
  if (test > 0) LAUNCH = Date.now() + test * 1000;
  const isOpen = () => Date.now() >= LAUNCH;
  window.AramLaunch = { isOpen, at: LAUNCH };
  // Ya lanzado: "Collection 01 · Vintage" baja a la altura donde estaba "Launching · December 1"
  if (isOpen()) { document.documentElement.classList.add('launched'); return; }

  const root = document.documentElement;
  root.classList.add('wa-locked');
  const es = () => root.lang === 'es';
  const isWa = a => a && /(^|\/\/)wa\.me\//.test(a.getAttribute('href') || '') && !a.hasAttribute('data-wa-free');

  // Aviso al tocar un botón de WhatsApp antes del lanzamiento
  let toast, hideT;
  function notice() {
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'launch-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = es() ? 'Los pedidos por WhatsApp abren el 1 de diciembre' : 'WhatsApp orders open December 1';
    toast.classList.add('on');
    clearTimeout(hideT);
    hideT = setTimeout(() => toast.classList.remove('on'), 2600);
  }
  document.addEventListener('click', e => {
    if (isOpen()) return;
    const a = e.target.closest('a');
    if (isWa(a)) { e.preventDefault(); e.stopPropagation(); notice(); }
  }, true);

  // Cuenta regresiva en la portada
  const eyebrow = null;   // cuenta regresiva quitada (nov 30, Jair)
  let box = null;
  if (eyebrow) {
    box = document.createElement('div');
    box.className = 'hero__count';
    box.setAttribute('aria-label', '');
    eyebrow.insertAdjacentElement('afterend', box);
  }
  const pad = n => String(n).padStart(2, '0');
  function tick() {
    const ms = LAUNCH - Date.now();
    if (ms <= 0) {
      root.classList.remove('wa-locked');
      root.classList.add('launched');
      if (box) box.remove();
      clearInterval(iv);
      return;
    }
    if (!box) return;
    const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    const narrow = matchMedia('(max-width:800px) and (max-aspect-ratio:13/10), (max-width:1100px) and (max-aspect-ratio:4/5)').matches;   // celular: un solo renglón, unidades cortas
    const L = es() ? { t: narrow ? 'Lanzamiento · 1 dic' : 'Lanzamiento · 1 de diciembre', d: narrow ? 'd' : 'días', h: 'h', m: narrow ? 'm' : 'min', s: 's' }
                   : { t: narrow ? 'Launch · Dec 1' : 'Launching · December 1', d: narrow ? 'd' : 'days', h: narrow ? 'h' : 'hrs', m: narrow ? 'm' : 'min', s: narrow ? 's' : 'sec' };
    box.innerHTML = `<span class="hero__count-t">${L.t}</span>
      <span class="hero__count-n"><b>${pad(d)}</b><i>${L.d}</i><b>${pad(h)}</b><i>${L.h}</i><b>${pad(m)}</b><i>${L.m}</i><b>${pad(sec)}</b><i>${L.s}</i></span>`;
    box.setAttribute('aria-label', es() ? `Faltan ${d} días y ${h} horas para el lanzamiento` : `${d} days and ${h} hours until launch`);
  }
  const iv = setInterval(tick, 1000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
})();
