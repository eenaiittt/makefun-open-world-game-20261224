// Keyboard and mouse, translated into intent. The game reads intent,
// never raw events, so screenshots can pose the hero with the same shape.
export function makeInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const input = {
    mx: 0, my: 0, run: false, mouseX: 640, mouseY: 300, mouseDown: false,
    consume(code) {
      if (!pressed.has(code)) return false;
      pressed.delete(code);
      return true;
    },
    update() {
      input.mx = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) -
                 (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
      input.my = (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0) -
                 (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0);
      input.run = keys.has("ShiftLeft") || keys.has("ShiftRight");
    },
  };
  addEventListener("keydown", (event) => {
    if (event.repeat) return;
    keys.add(event.code);
    pressed.add(event.code);
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code))
      event.preventDefault();
  });
  addEventListener("keyup", (event) => keys.delete(event.code));
  canvas.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * 1280;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * 720;
  });
  canvas.addEventListener("mousedown", () => { input.mouseDown = true; pressed.add("MouseSwing"); });
  addEventListener("mouseup", () => { input.mouseDown = false; });
  return input;
}

// Aim comes from the mouse in screen space, converted through the camera.
export function aimAngle(input, player, cam) {
  const wx = cam.x + input.mouseX, wy = cam.y + input.mouseY;
  return Math.atan2(wy - player.y, wx - player.x);
}
