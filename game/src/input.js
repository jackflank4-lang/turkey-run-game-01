// Gobble's Great Escape — keyboard and mouse input. Tracks held keys and
// one-shot presses (jump, dash, start, restart) so the game loop can read
// state without touching DOM events itself.

const held = new Set();
const pressed = new Set();
let mouseClicked = false;
let mouseX = 0;
let mouseY = 0;

export function initInput(canvas) {
  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.key.toLowerCase());
    held.add(event.key.toLowerCase());
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.key.toLowerCase());
  });
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
    mouseClicked = true;
    pressed.add('mouse');
  });
  window.addEventListener('blur', () => held.clear());
}

export function isHeld(...keys) {
  return keys.some((key) => held.has(key));
}

// True only on the frame the key went down; consumed at the end of a frame.
export function wasPressed(...keys) {
  return keys.some((key) => pressed.has(key));
}

export function endFrame() {
  pressed.clear();
  mouseClicked = false;
}

export function clickPosition() {
  return { x: mouseX, y: mouseY, clicked: mouseClicked };
}
