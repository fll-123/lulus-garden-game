// Keyboard, mouse and touch input for the garden.
// Arrow keys / WASD move Lulu; Space acts on the nearest plot; 1/2/3 pick a
// seed; P pauses; R restarts; a click acts on the plot under the pointer.
export function createInput(canvas) {
  const keys = new Set();
  const state = {
    move: { x: 0, y: 0 },
    actionPlot: null,
    seed: 'carrot',
    pressed: new Set(),
  };
  let clickPlot = null;
  let onClick = null;

  function keyName(event) {
    return event.key.length === 1 ? event.key.toLowerCase() : event.key;
  }

  window.addEventListener('keydown', (event) => {
    const key = keyName(event);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    if (!keys.has(key)) state.pressed.add(key);
    keys.add(key);
  });
  window.addEventListener('keyup', (event) => keys.delete(keyName(event)));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    clickPlot = { x, y };
    if (onClick) onClick(x, y);
  });

  function updateMove() {
    const left = keys.has('ArrowLeft') || keys.has('a');
    const right = keys.has('ArrowRight') || keys.has('d');
    const up = keys.has('ArrowUp') || keys.has('w');
    const down = keys.has('ArrowDown') || keys.has('s');
    state.move.x = (right ? 1 : 0) - (left ? 1 : 0);
    state.move.y = (down ? 1 : 0) - (up ? 1 : 0);
    if (state.move.x !== 0 && state.move.y !== 0) {
      state.move.x *= Math.SQRT1_2;
      state.move.y *= Math.SQRT1_2;
    }
    if (keys.has('1')) state.seed = 'carrot';
    if (keys.has('2')) state.seed = 'tomato';
    if (keys.has('3')) state.seed = 'sunflower';
    if (keys.has('4')) state.seed = 'pumpkin';
  }

  return {
    state,
    updateMove,
    takePressed() {
      const out = state.pressed;
      state.pressed = new Set();
      return out;
    },
    takeClick() {
      const out = clickPlot;
      clickPlot = null;
      return out;
    },
    onCanvasClick(handler) {
      onClick = handler;
    },
  };
}
