// input.js — mouse + keyboard: click/drag cards onto foes, 1-9 play, F fold,
// E/Space end turn. All actions funnel into the handlers main.js registers.
import { unlockAudio } from './audio.js';

export function bindInput(handlers) {
  document.addEventListener('click', event => {
    unlockAudio();
    const el = event.target.closest('[data-action]');
    if (el) handlers.action(el.dataset.action, el.dataset.arg);
  });
  // Drag a hand card onto a foe (or anywhere to play a non-target card).
  let dragIdx = null;
  document.addEventListener('pointerdown', event => {
    const card = event.target.closest('.hand .card');
    if (card) dragIdx = Number(card.dataset.arg);
  });
  document.addEventListener('pointercancel', () => { dragIdx = null; });
  document.addEventListener('pointerup', event => {
    if (dragIdx === null) return;
    const foe = event.target.closest('.foe[data-action="target"]');
    if (foe) handlers.dragPlay(dragIdx, Number(foe.dataset.arg));
    dragIdx = null;
  });
  document.addEventListener('keydown', event => {
    unlockAudio();
    if (event.target.tagName === 'INPUT') {
      if (event.key === 'Enter') handlers.action('new-run-seeded');
      return;
    }
    if (/^[1-9]$/.test(event.key)) handlers.action('card', String(Number(event.key) - 1));
    else if (event.key === 'e' || event.key === 'E' || event.key === ' ') {
      event.preventDefault(); handlers.action('end-turn');
    }
    else if (event.key === 'f' || event.key === 'F') handlers.action('fold-mode');
    else if (event.key === 'Escape') handlers.action('close-overlay');
  });
}
