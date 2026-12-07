// Pointer and keyboard input. The canvas is scaled to the window, so every pointer
// position arrives here as client pixels and is converted ONCE to logical 1280x720
// coordinates with the canvas bounding rect (a fraction-to-pixel mix-up here broke
// all clicking in an earlier build, so this conversion is the only place it happens).
import { FIELD } from './config.js';

export const ACTION_PAUSE = 1;
export const ACTION_HINT = 2;
export const ACTION_MUTE = 4;

export function createInput(canvas) {
  let pointerX = FIELD.width / 2;
  let pointerY = FIELD.height / 2;
  let pointerInside = false;
  let clickX = null;
  let clickY = null;
  let actions = 0;

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = FIELD.width / Math.max(1, rect.width);
    const scaleY = FIELD.height / Math.max(1, rect.height);
    return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event.clientX, event.clientY);
    pointerX = p.x;
    pointerY = p.y;
    pointerInside = true;
  });
  canvas.addEventListener('pointerleave', () => {
    pointerInside = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event.clientX, event.clientY);
    clickX = p.x;
    clickY = p.y;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'Escape' || event.code === 'KeyP') actions |= ACTION_PAUSE;
    else if (event.code === 'KeyH') actions |= ACTION_HINT;
    else if (event.code === 'KeyM') actions |= ACTION_MUTE;
  });

  return {
    pointer() {
      return { x: pointerX, y: pointerY, inside: pointerInside };
    },
    /** The last click since the previous call, or null. Consumed once. */
    takeClick() {
      if (clickX === null) return null;
      const click = { x: clickX, y: clickY };
      clickX = null;
      clickY = null;
      return click;
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
