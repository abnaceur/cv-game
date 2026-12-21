export function resolveVerticalCollision({
  currentY,
  nextY,
  currentX,
  playerWidth,
  playerHeight,
  collisions,
  grounded,
  onCollision
}) {
  let resultY = nextY;
  let wasGrounded = grounded;
  
  const playerLeft = currentX - playerWidth / 2;
  const playerRight = currentX + playerWidth / 2;
  
  for (const collision of collisions) {
    const collLeft = collision.x - collision.width / 2;
    const collRight = collision.x + collision.width / 2;
    const collTop = collision.y + collision.height / 2;
    
    // Check horizontal overlap
    const horizontalOverlap = playerRight > collLeft && playerLeft < collRight;
    
    if (!horizontalOverlap) continue;
    
    // Check if player is falling onto the platform
    const playerBottomCurrent = currentY - playerHeight / 2;
    const playerBottomNext = nextY - playerHeight / 2;
    
    // Was above platform and will be at or below platform top
    const wasAbove = playerBottomCurrent <= collTop;
    const willBeOnOrBelow = playerBottomNext >= collTop;
    const isFalling = nextY < currentY; // Moving downward
    
    if (wasAbove && willBeOnOrBelow && isFalling) {
      resultY = collTop + playerHeight / 2;
      wasGrounded = true;
      if (onCollision) onCollision();
      break;
    }
  }
  
  return { y: resultY, grounded: wasGrounded };
}