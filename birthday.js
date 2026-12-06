const cover = document.getElementById('open-card');
const message = document.getElementById('birthday-message');
const greeting = document.getElementById('birthday-title');
const controls = document.querySelector('.birthday-controls');
const closeButton = document.getElementById('close-card');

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
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setCardOpen(false);
});
