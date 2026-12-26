const booking = document.querySelector('#booking');
const lightbox = document.querySelector('#lightbox');
const form = document.querySelector('#booking-form');
const result = document.querySelector('#booking-result');
const menu = document.querySelector('#mobile-nav');
const toggle = document.querySelector('.menu-toggle');
const dateInput = form.elements.date;
let preparedText = '';
const config = window.ROSELIA_CONFIG || {};
const whatsapp = String(config.whatsapp || '').replace(/\D/g, '');
const hasContact = !config.demo && /^\d{10,15}$/.test(whatsapp);
const whatsappDialog = document.querySelector('#whatsapp-dialog');
const greeting = 'Olá! Gostaria de saber mais sobre as maquiagens da Rosélia.';
const whatsappUrl = hasContact
  ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(greeting)}`
  : `https://wa.me/?text=${encodeURIComponent(greeting)}`;
document.querySelector('#whatsapp-number').textContent = config.whatsappDisplay || '';
document.querySelector('#whatsapp-explanation').textContent = config.demo
  ? 'Número de exemplo. Ao abrir o WhatsApp, escolha um contato para compartilhar a mensagem.'
  : 'Abra o WhatsApp para conversar com o studio.';
document.querySelector('#whatsapp-open').href = whatsappUrl;
document.querySelectorAll('[data-whatsapp]').forEach(button => button.addEventListener('click', () => {
  if (hasContact) window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  else showDialog(whatsappDialog);
}));
document.querySelector('#location-address').textContent = [config.address, config.city].filter(Boolean).join(' · ');
document.querySelector('#contact-hours').textContent = config.hours ? `Atendimento · ${config.hours}` : '';
const email = document.querySelector('#email-link');
email.href = `mailto:${config.email || ''}`;
document.querySelector('#contact-email').textContent = config.email || '';
document.querySelector('#maps-link').href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(config.mapsQuery || [config.address, config.city].filter(Boolean).join(', '))}`;
if (!config.demo) {
  document.querySelector('[data-demo-note]').hidden = true;
  document.querySelector('#maps-link').firstChild.textContent = 'Abrir no mapa ';
}
if (hasContact) {
  document.querySelector('#booking-note').textContent = 'O envio acontece pelo WhatsApp. A reserva depende da confirmação da equipe.';
}
const ticker = document.querySelector('.ticker');
const tickerControl = document.querySelector('.ticker-control');
tickerControl.addEventListener('click', () => {
  const paused = ticker.classList.toggle('paused');
  tickerControl.setAttribute('aria-pressed', String(paused));
  tickerControl.setAttribute('aria-label', paused ? 'Retomar barra animada' : 'Pausar barra animada');
  tickerControl.title = paused ? 'Retomar animação' : 'Pausar animação';
  tickerControl.textContent = paused ? '▶' : 'Ⅱ';
});

function localDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}
dateInput.min = localDate();

function closeMenu() {
  menu.hidden = true;
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Abrir menu');
}
toggle.addEventListener('click', () => {
  const open = menu.hidden;
  menu.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
});
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
window.matchMedia('(min-width: 961px)').addEventListener('change', closeMenu);

function showDialog(dialog) {
  dialog.showModal();
  document.body.classList.add('dialog-open');
}
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    }
  });
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
});
function editBooking() {
  form.hidden = false;
  result.hidden = true;
  document.querySelector('#copy-status').textContent = '';
}
document.querySelectorAll('[data-book]').forEach(button => button.addEventListener('click', () => {
  closeMenu();
  editBooking();
  if (button.dataset.service) form.elements.service.value = button.dataset.service;
  dateInput.min = localDate();
  showDialog(booking);
}));
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const [year, month, day] = String(data.get('date')).split('-');
  const name = String(data.get('name')).trim();
  if (!name) {
    form.elements.name.setCustomValidity('Informe seu nome.');
    form.elements.name.reportValidity();
    return;
  }
  preparedText = [
    'Solicitação de maquiagem — Rosélia Studio',
    `Nome: ${name}`,
    `Experiência: ${data.get('service')}`,
    `Data desejada: ${day}/${month}/${year}`,
    `Horário desejado: ${data.get('time')}`,
    ...(String(data.get('notes')).trim() ? [`Observações: ${String(data.get('notes')).trim()}`] : []),
    'Aguardando confirmação de disponibilidade.'
  ].join('\n');
  document.querySelector('#booking-summary').textContent = preparedText;
  if (hasContact) {
    const send = document.querySelector('#send-booking');
    send.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(preparedText)}`;
    send.hidden = false;
    document.querySelector('#result-instruction').textContent = 'Envie pelo WhatsApp para consultar a disponibilidade com o studio.';
  }
  form.hidden = true;
  result.hidden = false;
  document.querySelector(hasContact ? '#send-booking' : '#copy-booking').focus();
});
form.elements.name.addEventListener('input', () => form.elements.name.setCustomValidity(''));
document.querySelector('#edit-booking').addEventListener('click', () => {
  editBooking();
  form.elements.name.focus();
});
document.querySelector('#copy-booking').addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText(preparedText);
    status.textContent = 'Detalhes copiados.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector('#booking-summary'));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Selecione e copie os detalhes destacados ou baixe o arquivo.';
  }
});
document.querySelector('#download-booking').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([preparedText], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'solicitacao-roselia.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

const filters = [...document.querySelectorAll('[data-filter]')];
const gallery = [...document.querySelectorAll('.gallery-item')];
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(item => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  gallery.forEach(item => {
    item.hidden = button.dataset.filter !== 'all' && item.dataset.category !== button.dataset.filter;
  });
}));
gallery.forEach(item => item.addEventListener('click', () => {
  const image = document.querySelector('#lightbox-img');
  image.src = item.dataset.src;
  image.alt = item.dataset.caption;
  document.querySelector('#lightbox-caption').textContent = item.dataset.caption;
  showDialog(lightbox);
}));
