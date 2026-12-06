const cover = document.getElementById('open-card');
const message = document.getElementById('birthday-message');
const greeting = document.getElementById('birthday-title');
const controls = document.querySelector('.birthday-controls');
const closeButton = document.getElementById('close-card');
const scene = document.getElementById('card-scene');
const flowerView = document.getElementById('flower-view');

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
