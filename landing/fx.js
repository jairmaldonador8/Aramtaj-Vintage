/* Precios: en inglés en dólares (US$ 185); en español en pesos al tipo de cambio del día ($3,630 MXN).
   El tipo de cambio viene de /api/fx y se guarda 6 horas en el navegador. Si todavía no llega
   (o falla), se muestra en dólares: nunca un precio en pesos con un tipo de cambio inventado.
   Cuando llega, avisa con el evento "aram:fx" para que la página vuelva a pintar los precios. */
(() => {
  const KEY = 'at_fx', TTL = 6 * 3600e3;
  let rate = null;
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (c && c.rate > 5 && c.rate < 60) { rate = c.rate; if (Date.now() - c.t > TTL) refresh(); }
    else refresh();
  } catch (e) { refresh(); }

  function refresh() {
    fetch('/api/fx', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(d => {
      if (!d || !(d.rate > 5 && d.rate < 60)) return;
      const changed = rate !== d.rate;
      rate = d.rate;
      try { localStorage.setItem(KEY, JSON.stringify({ rate, t: Date.now() })); } catch (e) {}
      if (changed) dispatchEvent(new Event('aram:fx'));
    }).catch(() => {});
  }

  const isEs = () => (document.documentElement.lang || '').startsWith('es');
  const usd = n => 'US$ ' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const mxnValue = n => Math.round(Number(n) * rate / 10) * 10;   // redondeado a 10 pesos
  const mxn = v => '$' + v.toLocaleString('en-US') + ' MXN';

  window.AramFX = {
    get rate() { return rate; },
    // precio de una pieza en el idioma actual (o forzado con es = true/false)
    price(n, es = isEs()) { return es && rate ? mxn(mxnValue(n)) : usd(n); },
    // suma de varias piezas (en pesos suma los precios ya redondeados, igual que los ve la clienta)
    total(list, es = isEs()) {
      return es && rate ? mxn(list.reduce((a, n) => a + mxnValue(n), 0)) : usd(list.reduce((a, n) => a + Number(n), 0));
    },
    usd
  };
})();
