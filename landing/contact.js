/* Contact: el formulario abre WhatsApp con los datos ya escritos para Aram (no se guarda nada en el sitio) */
(() => {
  const f = document.querySelector('.ct-form'); if (!f) return;
  const msg = f.querySelector('.ct-msg');
  f.addEventListener('submit', e => {
    e.preventDefault();
    const es = document.documentElement.lang === 'es';
    const v = n => (f.elements[n].value || '').trim();
    const name = v('name'), email = v('email'), phone = v('phone'), text = v('message');
    if (!name || !text || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      msg.textContent = es ? 'Escribe tu nombre, un correo válido y tu mensaje.' : 'Please add your name, a valid email and your message.';
      msg.className = 'ct-msg err';
      return;
    }
    const lines = [
      es ? 'Hola Aram, te escribo desde la página de contacto.' : 'Hi Aram, I’m writing from the contact page.',
      '',
      (es ? 'Nombre: ' : 'Name: ') + name,
      (es ? 'Correo: ' : 'Email: ') + email,
    ];
    if (phone) lines.push((es ? 'Teléfono: ' : 'Phone: ') + phone);
    lines.push('', text);
    window.open('https://wa.me/447734884545?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    msg.textContent = es ? 'Se abrió WhatsApp con tu mensaje listo para enviar.' : 'WhatsApp opened with your message ready to send.';
    msg.className = 'ct-msg ok';
  });
})();
