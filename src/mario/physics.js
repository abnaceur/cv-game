export const FLOOR = 430;
export const PLAYER_HEIGHT = 76;
export const CROUCH_HEIGHT = 44;
// Keep y anchored to the standing body so changing pose never moves the feet.
export function playerBounds(p) {
  const h = p.crouching ? CROUCH_HEIGHT : PLAYER_HEIGHT;
  return { x: p.x, y: p.y + PLAYER_HEIGHT - h, w: 28, h };
}
export const WIDTH = 1200;
export const platforms = [
  { x: 520, y: 330, w: 120, h: 30, type: "brick" },
  { x: 704, y: 250, w: 120, h: 30, type: "block" },
  { x: 886, y: 350, w: 64, h: 80, type: "pipe" },
];
export function newPlayer() {
  return {
    x: 135,
    y: FLOOR - PLAYER_HEIGHT,
    vx: 0,
    vy: 0,
    grounded: true,
    coyote: 0.1,
    buffer: 0,
    facing: 1,
    crouching: false,
    crouchBlend: 0,
  };
}
export function stepPlayer(
  p,
  input,
  dt,
  solids = platforms,
  onHeadHit = () => {},
) {
  dt = Math.min(dt, 1 / 30);
  const ceiling = solids.some(
    (b) =>
      !b.destroyed &&
      p.x + 28 > b.x &&
      p.x < b.x + b.w &&
      p.y < b.y + b.h &&
      p.y + PLAYER_HEIGHT > b.y + 2,
  );
  p.crouching = Boolean(input.crouch || (p.crouching && ceiling));
  p.crouchBlend +=
    ((p.crouching ? 1 : 0) - p.crouchBlend) * Math.min(1, dt * 22);
  const headOffset = p.crouching ? PLAYER_HEIGHT - CROUCH_HEIGHT : 0;
  p.buffer = input.jump ? 0.14 : Math.max(0, p.buffer - dt);
  p.coyote = p.grounded ? 0.1 : Math.max(0, p.coyote - dt);
  const target = input.direction * (p.crouching ? 95 : input.run ? 330 : 245);
  p.vx += (target - p.vx) * Math.min(1, dt * (input.direction ? 12 : 18));
  if (input.direction) p.facing = input.direction;
  let jumped = false;
  if (p.buffer > 0 && p.coyote > 0) {
    p.vy = -620;
    p.grounded = false;
    p.buffer = 0;
    p.coyote = 0;
    jumped = true;
  }
  p.vy += 1500 * dt;
  const oldX = p.x,
    oldY = p.y;
  p.x = Math.max(8, Math.min(WIDTH - 36, p.x + p.vx * dt));
  for (const b of solids) {
    if (b.destroyed) continue;
    if (
      p.y + PLAYER_HEIGHT > b.y + 2 &&
      p.y + headOffset < b.y + b.h &&
      p.x + 28 > b.x &&
      p.x < b.x + b.w
    ) {
      if (oldX + 28 <= b.x) p.x = b.x - 28;
      else if (oldX >= b.x + b.w) p.x = b.x + b.w;
    }
  }
  p.y += p.vy * dt;
  p.grounded = false;
  for (const b of solids) {
    if (b.destroyed) continue;
    if (p.x + 28 <= b.x || p.x >= b.x + b.w) continue;
    if (
      p.vy >= 0 &&
      oldY + PLAYER_HEIGHT <= b.y + 2 &&
      p.y + PLAYER_HEIGHT >= b.y
    ) {
      p.y = b.y - PLAYER_HEIGHT;
      p.vy = 0;
      p.grounded = true;
    } else if (
      p.vy < 0 &&
      oldY + headOffset >= b.y + b.h &&
      p.y + headOffset < b.y + b.h
    ) {
      p.y = b.y + b.h - headOffset;
      p.vy = 50;
      onHeadHit(b);
    }
  }
  if (p.y + PLAYER_HEIGHT >= FLOOR) {
    p.y = FLOOR - PLAYER_HEIGHT;
    p.vy = 0;
    p.grounded = true;
  }
  return jumped;
}

export function movementDirection(keys, touch = {}) {
  return (
    Number(Boolean(keys.has("arrowright") || keys.has("d") || touch.right)) -
    Number(Boolean(keys.has("arrowleft") || keys.has("a") || touch.left))
  );
}
