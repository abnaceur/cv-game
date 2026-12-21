import { FLOOR, PLAYER_HEIGHT, WIDTH, playerBounds } from "./physics.js";

export const RETRY_DELAY = 1.15;
export const RESPAWN_PROTECTION = 2.4;
export function overlaps(a, b) {
  return (
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
  );
}

export function hitBlock(block, scene) {
  if (block.destroyed || !["brick", "question"].includes(block.type))
    return null;
  block.bump = 0.22;
  if (block.type === "brick") {
    block.destroyed = true;
    for (let i = 0; i < 4; i++)
      scene.particles.push({
        x: block.x + (i % 2) * 20,
        y: block.y + Math.floor(i / 2) * 16,
        vx: (i % 2 ? 1 : -1) * (60 + Math.floor(i / 2) * 35),
        vy: -170 - Math.floor(i / 2) * 60,
        life: 0.8,
        type: "debris",
      });
    return { type: "break", id: block.id };
  }
  if (block.used) return { type: "bump", id: block.id };
  block.used = true;
  scene.particles.push({
    x: block.x + 20,
    y: block.y - 10,
    vx: 0,
    vy: -160,
    life: 0.65,
    type: "reward",
  });
  return { type: "reward", id: block.id };
}

export function stepScenery(scene, dt, moveEnemies = true) {
  for (const b of scene.solids) b.bump = Math.max(0, (b.bump || 0) - dt);
  scene.particles = scene.particles.filter((p) => p.life > 0);
  for (const p of scene.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 600 * dt;
  }
  for (const enemy of scene.enemies) {
    enemy.previousY = enemy.y;
    enemy.flash = Math.max(0, (enemy.flash || 0) - dt);
    enemy.deathTimer = Math.max(0, (enemy.deathTimer || 0) - dt);
  }
  if (moveEnemies)
    for (const enemy of scene.enemies) {
      if (enemy.dead) continue;
      enemy.age += dt;
      if (enemy.kind === "hopper")
        enemy.y = enemy.baseY - Math.max(0, Math.sin(enemy.age * 2.7)) * 52;
      if (enemy.kind === "drone")
        enemy.y = enemy.baseY + Math.sin(enemy.age * 2) * 38;
      enemy.x += enemy.direction * enemy.speed * dt;
      if (enemy.x <= enemy.min) {
        enemy.x = enemy.min;
        enemy.direction = 1;
      }
      if (enemy.x >= enemy.max) {
        enemy.x = enemy.max;
        enemy.direction = -1;
      }
    }
}

export function createLife() {
  return {
    dead: false,
    timer: 0,
    immune: 0,
    deaths: 0,
    respawn: { x: 135, y: FLOOR - PLAYER_HEIGHT },
  };
}

export function damagePlayer(player, life, scene) {
  if (life.dead || life.immune > 0) return false;
  if (
    !scene.enemies.some(
      (enemy) => !enemy.dead && overlaps(playerBounds(player), enemy),
    )
  )
    return false;
  // Keep the local position. Snap down to a solid surface if contact occurred in the air.
  const x = Math.max(8, Math.min(WIDTH - 36, player.x));
  const surfaces = scene.solids.filter(
    (b) =>
      !b.destroyed &&
      x + 28 > b.x &&
      x < b.x + b.w &&
      b.y >= player.y + PLAYER_HEIGHT - 4,
  );
  const floor = Math.min(FLOOR, ...surfaces.map((b) => b.y));
  life.respawn = { x, y: floor - PLAYER_HEIGHT };
  life.dead = true;
  life.timer = RETRY_DELAY;
  life.deaths++;
  player.vx = 0;
  player.vy = -330;
  player.grounded = false;
  player.buffer = 0;
  player.coyote = 0;
  return true;
}

export function stepLife(player, life, dt) {
  life.immune = Math.max(0, life.immune - dt);
  if (!life.dead) return false;
  life.timer -= dt;
  player.vy += 1050 * dt;
  player.y += player.vy * dt;
  if (life.timer > 0) return false;
  Object.assign(player, life.respawn, {
    vx: 0,
    vy: 0,
    grounded: true,
    buffer: 0,
    coyote: 0,
    crouching: false,
    crouchBlend: 0,
  });
  life.dead = false;
  life.immune = RESPAWN_PROTECTION;
  return true;
}

export function defeatEnemy(enemy, scene) {
  if (enemy.dead) return false;
  enemy.dead = true;
  enemy.hp = 0;
  enemy.deathTimer = 0.35;
  for (let i = 0; i < 6; i++)
    scene.particles.push({
      x: enemy.x + enemy.w / 2,
      y: enemy.y + enemy.h / 2,
      vx: (i - 2.5) * 35,
      vy: -100 - Math.abs(i - 2.5) * 25,
      life: 0.5,
      type: "spark",
    });
  return true;
}

export function stompEnemies(player, scene, previousFeet) {
  if (player.vy <= 0) return [];
  for (const enemy of scene.enemies) {
    if (enemy.dead) continue;
    const horizontal = player.x + 28 > enemy.x && player.x < enemy.x + enemy.w;
    const crossed =
      previousFeet <= (enemy.previousY ?? enemy.y) + 8 &&
      player.y + PLAYER_HEIGHT >= enemy.y;
    if (horizontal && crossed && player.y < enemy.y + enemy.h) {
      defeatEnemy(enemy, scene);
      player.y = enemy.y - PLAYER_HEIGHT;
      player.vy = -440;
      player.grounded = false;
      player.coyote = 0;
      return [enemy.id];
    }
  }
  return [];
}

export function createCombat() {
  return { shots: [], cooldown: 0, flash: 0 };
}
export function stepCombat(player, scene, combat, dt, fire) {
  combat.cooldown = Math.max(0, combat.cooldown - dt);
  combat.flash = Math.max(0, combat.flash - dt);
  let fired = false;
  const defeated = [];
  if (fire && combat.cooldown === 0) {
    combat.shots.push({
      x: player.x + 14 + player.facing * 24,
      y: playerBounds(player).y + playerBounds(player).h * 0.58,
      vx: player.facing * 540,
      life: 0.55,
    });
    combat.cooldown = 0.35;
    combat.flash = 0.12;
    fired = true;
  }
  for (const shot of combat.shots) {
    const oldX = shot.x;
    shot.x += shot.vx * dt;
    shot.life -= dt;
    const sweep = {
      x: Math.min(oldX, shot.x) - 6,
      y: shot.y - 6,
      w: Math.abs(shot.x - oldX) + 12,
      h: 12,
    };
    if (scene.solids.some((b) => !b.destroyed && overlaps(sweep, b))) {
      shot.life = 0;
      continue;
    }
    const enemy = scene.enemies.find((e) => !e.dead && overlaps(sweep, e));
    if (enemy) {
      shot.life = 0;
      enemy.hp--;
      enemy.flash = 0.2;
      if (enemy.hp <= 0 && defeatEnemy(enemy, scene)) defeated.push(enemy.id);
    }
  }
  combat.shots = combat.shots.filter((shot) => shot.life > 0);
  return { fired, defeated };
}
