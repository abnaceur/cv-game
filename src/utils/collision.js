// utils/collision.js

export function createBox({ x, y, width, height }) {
  return {
    left: x - width / 2,
    right: x + width / 2,
    bottom: y,
    top: y + height,
  };
}

export function createCenteredBox({ x, y, width, height }) {
  return {
    left: x - width / 2,
    right: x + width / 2,
    bottom: y - height / 2,
    top: y + height / 2,
  };
}

export function isBoxColliding(a, b) {
  return (
    a.left < b.right &&
    a.right > b.left &&
    a.bottom < b.top &&
    a.top > b.bottom
  );
}

export function resolveHorizontalCollision({
  currentX,
  nextX,
  currentY,
  playerWidth,
  playerHeight,
  collisions,
}) {
  const nextPlayerBox = createBox({
    x: nextX,
    y: currentY,
    width: playerWidth,
    height: playerHeight,
  });

  for (const collision of collisions) {
    const collisionBox = createCenteredBox(collision);

    if (isBoxColliding(nextPlayerBox, collisionBox)) {
      return currentX;
    }
  }

  return nextX;
}

export function resolveVerticalLanding({
  currentY,
  nextY,
  playerX,
  playerWidth,
  collisions,
}) {
  if (nextY >= currentY) return null;

  const playerLeft = playerX - playerWidth / 2;
  const playerRight = playerX + playerWidth / 2;
  let highestLanding = null;

  for (const collision of collisions) {
    const box = createCenteredBox(collision);
    const overlapsX = playerRight > box.left && playerLeft < box.right;
    const crossedTop = currentY >= box.top && nextY <= box.top;

    if (overlapsX && crossedTop) {
      highestLanding = highestLanding === null
        ? box.top
        : Math.max(highestLanding, box.top);
    }
  }

  return highestLanding;
}
