const cover = document.getElementById('open-card');
const message = document.getElementById('birthday-message');
const greeting = document.getElementById('birthday-title');
const controls = document.querySelector('.birthday-controls');
const closeButton = document.getElementById('close-card');
const scene = document.getElementById('card-scene');
const flowerView = document.getElementById('flower-view');
const card = document.querySelector('.birthday-card');
const flowerCanvas = document.getElementById('gl');

function bindDrag(surface, onMove, { skipMouse = false } = {}) {
  let pointer = null;
  let lastX = 0;
  let lastY = 0;
  let dragged = false;

  surface.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || pointer !== null) return;
    if (skipMouse && event.pointerType === 'mouse') return;
    pointer = event.pointerId;
    lastX = event.clientX;
    lastY = event.clientY;
    dragged = false;
    event.target.setPointerCapture(pointer);
  });

  surface.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointer) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    if (!dragged) {
      if (Math.hypot(dx, dy) < 5) return;
      dragged = true;
      surface.dataset.dragging = '';
      surface.setPointerCapture(pointer);
    }
    lastX = event.clientX;
    lastY = event.clientY;
    onMove(dx, dy);
  });

  function endDrag(event) {
    if (event.pointerId !== pointer) return;
    pointer = null;
    delete surface.dataset.dragging;
  }

  surface.addEventListener('pointerup', endDrag);
  surface.addEventListener('pointercancel', endDrag);
  surface.addEventListener('lostpointercapture', (event) => {
    if (event.target === surface) endDrag(event);
  });
  surface.addEventListener('click', (event) => {
    if (dragged && event.detail > 0) event.stopPropagation();
  }, true);
}

let cardX = 0;
let cardY = 0;
bindDrag(card, (dx, dy) => {
  cardX = Math.max(-85, Math.min(85, cardX + dx));
  cardY = Math.max(-65, Math.min(65, cardY + dy));
  const x = Math.tanh(cardX / 45);
  const y = Math.tanh(cardY / 36);
  const travelX = Math.min(36, window.innerWidth * 0.045);
  card.style.translate = `${x * travelX}px ${y * 24}px`;
  const pitch = -y * 8;
  const yaw = x * 9;
  card.style.rotate = pitch || yaw ? `${pitch} ${yaw} 0 ${Math.hypot(pitch, yaw)}deg` : 'none';
});

bindDrag(flowerCanvas, (dx, dy) => {
  flowerCanvas.dispatchEvent(new CustomEvent('birthday:flower-drag', { detail: { dx, dy } }));
}, { skipMouse: true });

function setFlowersOnly(flowersOnly) {
  document.body.dataset.view = flowersOnly ? 'flowers' : 'card';
  scene.inert = flowersOnly;
  closeButton.hidden = flowersOnly;
  flowerView.textContent = flowersOnly ? 'Show card' : 'Just flowers';
  flowerView.setAttribute('aria-expanded', String(!flowersOnly));
}

function setCardOpen(open) {
  if (open === (document.body.dataset.cardState === 'open')) return;

  document.body.dataset.cardState = open ? 'open' : 'closed';
  cover.setAttribute('aria-expanded', String(open));

  if (open) {
    message.inert = false;
    controls.inert = false;
    greeting.focus({ preventScroll: true });
    cover.inert = true;
  } else {
    cover.inert = false;
    cover.focus({ preventScroll: true });
    message.inert = true;
    controls.inert = true;
  }

  document.dispatchEvent(new Event(open ? 'birthday:opened' : 'birthday:closed'));
}

cover.addEventListener('click', () => setCardOpen(true));
closeButton.addEventListener('click', () => setCardOpen(false));
flowerView.addEventListener('click', () => setFlowersOnly(document.body.dataset.view !== 'flowers'));
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (document.body.dataset.view === 'flowers') {
    setFlowersOnly(false);
    greeting.focus({ preventScroll: true });
  } else {
    setCardOpen(false);
  }
});
document.addEventListener('birthday:flowers-unavailable', () => {
  const shouldRefocus = document.body.dataset.view === 'flowers' || document.activeElement === flowerView;
  setFlowersOnly(false);
  flowerView.hidden = true;
  if (shouldRefocus) greeting.focus({ preventScroll: true });
});
