import { FLOOR, PLAYER_HEIGHT, WIDTH } from "./physics.js";
import { getCopy } from "./i18n.js";

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}
function cloud(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  rect(ctx, 8, 22, 94, 23, "#deedf0");
  rect(ctx, 0, 18, 110, 22, "#fffdf1");
  rect(ctx, 16, 6, 30, 34, "#fffdf1");
  rect(ctx, 38, 0, 36, 40, "#fffdf1");
  rect(ctx, 72, 11, 26, 29, "#fffdf1");
  ctx.restore();
}
function hill(ctx, x, y, w, h, color) {
  for (let i = 0; i < h / 15; i++) {
    const half = (w / 2) * Math.sqrt(1 - ((h - i * 15) / h) ** 2);
    rect(ctx, x + w / 2 - half, y + i * 15, half * 2, 16, color);
  }
}
function coin(ctx, x, y, time) {
  const w = 9 + Math.abs(Math.cos(time * 3)) * 7;
  rect(ctx, x - w / 2, y - 11, w, 23, "#c48d29");
  rect(ctx, x - w / 2 + 2, y - 13, w - 4, 23, "#ffd369");
  rect(ctx, x - w / 2 + 3, y - 9, 3, 15, "#fff0ac");
}
function drawPipe(ctx, b, scene, y = b.y, language = "en") {
  const words = getCopy(language);
  rect(ctx, b.x, y, b.w, b.h, "#275e43");
  rect(ctx, b.x + 5, y, b.w - 10, b.h, "#4b9d58");
  rect(ctx, b.x + 12, y, 12, b.h, "#8bc56d");
  const lip = b.orientation === "ceiling" ? y + b.h - 20 : y;
  rect(ctx, b.x - 6, lip, b.w + 12, 20, "#265c41");
  rect(ctx, b.x - 3, lip + 3, b.w + 6, 13, "#62aa5c");
  if (b.destination || b.id === "arrival-pipe") {
    ctx.fillStyle = scene.id === "languages" ? "#f5edc8" : "#244936";
    ctx.font = "bold 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      b.id === "arrival-pipe"
        ? `↓ ${words.entranceSign}`
        : b.destination === "return"
          ? words.exitSign
          : `↓ ${words.languages}`,
      b.x + b.w / 2,
      b.orientation === "ceiling" ? lip + 44 : y - 16,
      150,
    );
    ctx.textAlign = "left";
  }
}
export function drawBackground(ctx, scene, time, language = "en") {
  ctx.direction = language === "ar" ? "rtl" : "ltr";
  rect(ctx, 0, 0, WIDTH, 520, scene.sky);
  if (scene.id === "languages") {
    // Underground chamber: stone ceiling, deep rock seams and luminous crystals.
    for (let y = 0; y < 430; y += 54) {
      for (let x = -50; x < WIDTH; x += 110) {
        rect(
          ctx,
          x + (y % 108 ? 45 : 0),
          y,
          105,
          49,
          y < 108 ? "#29364d" : "#1e2d43",
        );
        rect(ctx, x + 7, y + 6, 55, 3, "#34425b");
      }
    }
    for (let x = 15; x < WIDTH; x += 105) {
      rect(ctx, x, 100, 44, 18, "#34485f");
      rect(ctx, x + 9, 118, 26, 17, "#34485f");
      rect(ctx, x + 17, 135, 10, 17, "#34485f");
    }
    for (const [i, letter] of ["A", "é", "ع", "中"].entries()) {
      const x = 335 + i * 160;
      rect(ctx, x, 377, 22, 53, "#487481");
      rect(ctx, x + 5, 385, 6, 45, "#9ce2d5");
      rect(ctx, x + 25, 396, 13, 34, "#746b9c");
      ctx.fillStyle = "#f3e4ae";
      ctx.font = "bold 29px sans-serif";
      ctx.fillText(letter, x - 5, 360);
    }
    for (const pipe of scene.solids.filter((b) => b.type === "pipe"))
      drawPipe(ctx, pipe, scene, pipe.y, language);
  } else if (scene.id === "hills") {
    cloud(ctx, 505 + Math.sin(time * 0.08) * 20, 57, 0.65);
    cloud(ctx, 860, 35, 1.1);
    cloud(ctx, 1070, 145, 0.65);
    hill(ctx, 630, 218, 390, 212, "#a0cc9d");
    hill(ctx, 920, 265, 310, 165, "#b2d3a0");
    hill(ctx, 748, 290, 260, 140, "#76ae88");
    for (const x of [20, 380, 680, 990]) hill(ctx, x, 400, 92, 30, "#589676");
  } else if (scene.id === "cavern") {
    for (let x = 0; x < 1200; x += 95) {
      const height = 45 + ((x * 7) % 100);
      rect(ctx, x, 0, 70, height / 2, "#1c293e");
      for (let y = height / 2; y < height; y += 10)
        rect(
          ctx,
          x + ((y - height / 2) / 10) * 5,
          y,
          Math.max(6, 70 - ((y - height / 2) / 10) * 10),
          10,
          "#1c293e",
        );
    }
    for (const [x, h] of [
      [590, 120],
      [850, 85],
      [1010, 160],
      [190, 60],
    ]) {
      rect(ctx, x, 430 - h, 20, h, "#458f95");
      rect(ctx, x + 4, 430 - h + 10, 5, h - 10, "#95e5d3");
      rect(ctx, x + 22, 430 - h * 0.65, 15, h * 0.65, "#66589b");
    }
    for (let i = 0; i < 18; i++)
      rect(
        ctx,
        500 + ((i * 91) % 690),
        100 + ((i * 47) % 235),
        3,
        3,
        "#79b6be",
      );
  } else if (scene.id === "sky") {
    for (const [x, y, s] of [
      [70, 290, 1.5],
      [560, 120, 1.7],
      [930, 210, 2],
      [750, 320, 1.3],
      [1090, 50, 0.8],
    ])
      cloud(ctx, x + Math.sin(time * 0.1) * 12, y, s);
    rect(ctx, 1060, 55, 65, 65, "#ffeaba");
    rect(ctx, 1070, 45, 45, 85, "#ffeaba");
  } else if (scene.id === "desert") {
    rect(ctx, 1040, 55, 66, 66, "#efbe70");
    for (const [x, w, h, color] of [
      [575, 340, 210, "#dfb782"],
      [880, 310, 170, "#d2a376"],
    ])
      for (let y = 0; y < h; y += 15) {
        const width = w * (y / h);
        rect(ctx, x + w / 2 - width / 2, FLOOR - h + y, width, 16, color);
      }
    for (const x of [50, 1030]) {
      rect(ctx, x, 362, 12, 68, "#7d9462");
      rect(ctx, x - 14, 380, 14, 10, "#7d9462");
      rect(ctx, x - 18, 359, 8, 31, "#7d9462");
      rect(ctx, x + 12, 391, 18, 10, "#7d9462");
      rect(ctx, x + 23, 375, 7, 26, "#7d9462");
    }
  } else {
    rect(ctx, 1020, 45, 65, 65, "#e6d6a3");
    rect(ctx, 1042, 37, 58, 64, scene.sky);
    for (let i = 0; i < 28; i++)
      rect(
        ctx,
        480 + ((i * 127) % 710),
        35 + ((i * 53) % 220),
        3,
        3,
        "#ead9a9",
      );
    for (const [x, h, w] of [
      [580, 195, 100],
      [720, 145, 150],
      [920, 245, 125],
      [1050, 170, 110],
    ]) {
      rect(ctx, x, FLOOR - h, w, h, "#4a425f");
      for (let t = 0; t < w; t += 28)
        rect(ctx, x + t, FLOOR - h - 18, 17, 20, "#4a425f");
      for (let yy = FLOOR - h + 35; yy < 400; yy += 52)
        for (let xx = x + 20; xx < x + w - 12; xx += 40) {
          rect(ctx, xx, yy, 13, 23, "#b99568");
          rect(ctx, xx + 5, yy, 3, 23, "#4a425f");
        }
    }
  }
}
function enemy(ctx, e, time) {
  if (e.dead && e.deathTimer <= 0) return;
  ctx.save();
  ctx.translate(e.x, e.y);
  if (e.dead) {
    ctx.translate(0, e.h * 0.8);
    ctx.scale(1, 0.2);
    ctx.globalAlpha = e.deathTimer / 0.35;
  }
  if (e.flash > 0) ctx.globalAlpha = 0.45;
  const step = Math.sin(time * 10) * 3;
  if (e.kind === "drone") {
    const wing = Math.sin(time * 15) * 5;
    rect(ctx, -10, 8 + wing, 15, 7, "#e7f5ff");
    rect(ctx, 33, 8 - wing, 15, 7, "#e7f5ff");
    rect(ctx, 3, 3, 32, 20, "#6b88b1");
    rect(ctx, 8, 0, 22, 26, "#6b88b1");
    rect(ctx, 9, 8, 21, 8, "#e7f5ff");
    rect(ctx, 14 + e.direction * 3, 10, 4, 5, "#353a5d");
    rect(ctx, 24 + e.direction * 3, 10, 4, 5, "#353a5d");
    rect(ctx, 15, -7, 7, 7, "#e4ba5a");
  } else if (e.kind === "hopper") {
    rect(ctx, 4, -10, 7, 18, "#82a36a");
    rect(ctx, 19, -14, 7, 22, "#82a36a");
    rect(ctx, 2, 5, 27, 22, "#82a36a");
    rect(ctx, 6, 15, 19, 14, "#b9ce8d");
    rect(ctx, 5, 8, 7, 9, "#fff6dd");
    rect(ctx, 19, 8, 7, 9, "#fff6dd");
    rect(ctx, 8, 10, 3, 6, "#314b42");
    rect(ctx, 20, 10, 3, 6, "#314b42");
    rect(ctx, -3 + step, 29, 15, 6, "#4f7356");
    rect(ctx, 19 - step, 29, 15, 6, "#4f7356");
  } else if (e.kind === "sentry") {
    rect(ctx, 4, 13, 27, 24, "#7e7a94");
    rect(ctx, 0, 4, 34, 18, "#adb2c6");
    rect(ctx, 5, 0, 24, 5, "#adb2c6");
    rect(ctx, 8, 8, 19, 7, "#31334e");
    rect(ctx, 11, 10, 4, 3, "#f4bd69");
    rect(ctx, 22, 10, 4, 3, "#f4bd69");
    rect(ctx, -5, 23, 14, 16, e.hp > 1 ? "#d8b468" : "#9f8b68");
    rect(ctx, -2, 26, 8, 9, "#f6d485");
    rect(ctx, 4 + step, 37, 11, 5, "#494657");
    rect(ctx, 23 - step, 37, 11, 5, "#494657");
    rect(ctx, 8, -9, 18, 3, "#60576f");
    rect(ctx, 8, -9, 9 * e.hp, 3, "#f6d485");
  } else {
    rect(ctx, 5, 0, 22, 6, "#a66e48");
    rect(ctx, 1, 6, 30, 19, "#a66e48");
    rect(ctx, 6, 23, 20, 5, "#e5c4a2");
    rect(ctx, 6, 8, 7, 11, "#fff6e5");
    rect(ctx, 20, 8, 7, 11, "#fff6e5");
    rect(ctx, 8 + e.direction * 2, 12, 3, 6, "#302e34");
    rect(ctx, 22 + e.direction * 2, 12, 3, 6, "#302e34");
    rect(ctx, -2 + step, 26, 14, 5, "#493439");
    rect(ctx, 21 - step, 26, 14, 5, "#493439");
  }
  ctx.restore();
}

export function drawGround(ctx, scene, view = { left: 0, right: WIDTH }) {
  rect(ctx, -WIDTH, FLOOR, WIDTH * 3, 700, scene.soil);
  for (let row = 0; row < 4; row++)
    for (
      let x = Math.floor(view.left / 48) * 48 - 48;
      x < view.right + 48;
      x += 48
    ) {
      const left = x + (row % 2) * 24;
      rect(ctx, left, FLOOR + 18 + row * 26, 46, 24, scene.tile);
      rect(ctx, left + 3, FLOOR + 21 + row * 26, 40, 3, scene.soil);
    }
  rect(ctx, -WIDTH, FLOOR, WIDTH * 3, 12, scene.edge);
  rect(
    ctx,
    -WIDTH,
    FLOOR,
    WIDTH * 3,
    4,
    scene.id === "hills" ? "#a3c677" : scene.accent,
  );
}

export function drawWorld(
  ctx,
  p,
  scene,
  collected,
  time,
  done,
  reduced,
  character,
  life,
  combat,
  finalUnlocked,
  trip = null,
  view = undefined,
  language = "en",
) {
  const words = getCopy(language);
  ctx.direction = language === "ar" ? "rtl" : "ltr";
  drawGround(ctx, scene, view);
  for (const b of scene.solids) {
    if (b.destroyed) continue;
    const y = b.y - Math.sin(((b.bump || 0) / 0.22) * Math.PI) * 9;
    if (b.type === "pipe") {
      if (b.orientation !== "ceiling") drawPipe(ctx, b, scene, y, language);
    } else if (b.type === "cloud") {
      rect(ctx, b.x, y, b.w, b.h, "#c5dce8");
      rect(ctx, b.x - 4, y, b.w + 8, 15, "#fffdf1");
      rect(ctx, b.x + 8, y - 6, b.w - 16, 12, "#fffdf1");
    } else if (b.type === "question") {
      rect(ctx, b.x, y, b.w, b.h, b.used ? "#766454" : "#a87830");
      rect(
        ctx,
        b.x + 3,
        y + 3,
        b.w - 6,
        b.h - 7,
        b.used ? "#ae9780" : scene.accent,
      );
      rect(ctx, b.x + 5, y + 4, b.w - 10, 3, b.used ? "#c1aa91" : "#fff0af");
      ctx.fillStyle = b.used ? "#7c6958" : "#7c512c";
      ctx.font = "bold 25px monospace";
      ctx.fillText(b.used ? "·" : "?", b.x + 13, y + 25);
      for (const dx of [5, 32]) rect(ctx, b.x + dx, y + 5, 2, 2, "#8b6437");
    } else {
      rect(
        ctx,
        b.x,
        y,
        b.w,
        b.h,
        scene.id === "hills" ? "#985f3f" : scene.soil,
      );
      for (let yy = 0; yy < b.h; yy += 16)
        for (let xx = 0; xx < b.w; xx += 40) {
          rect(
            ctx,
            b.x + xx + 2,
            y + yy + 2,
            Math.min(37, b.w - xx - 3),
            Math.min(13, b.h - yy - 2),
            scene.tile,
          );
          rect(
            ctx,
            b.x + xx + 4,
            y + yy + 3,
            Math.min(32, b.w - xx - 5),
            2,
            scene.accent,
          );
        }
    }
  }
  for (let i = 0; i < scene.coins.length; i++)
    if (!collected.has(i)) {
      const c = scene.coins[i];
      coin(
        ctx,
        c.x,
        c.y + (reduced ? 0 : Math.sin(time * 3 + i) * 3),
        reduced ? 0 : time + i,
      );
    }
  for (const particle of scene.particles) {
    ctx.globalAlpha = Math.min(1, particle.life * 3);
    if (particle.type === "reward") coin(ctx, particle.x, particle.y, time);
    else rect(ctx, particle.x, particle.y, 13, 11, scene.tile);
    ctx.globalAlpha = 1;
  }
  for (const e of scene.enemies) enemy(ctx, e, time);
  if (scene.stage === 4) {
    // A real destination: towers, an open doorway, and a flag beside the castle.
    rect(ctx, 1065, 265, 135, 165, "#a78c9d");
    for (const x of [1060, 1170]) {
      rect(ctx, x, 222, 35, 208, "#80677e");
      for (let i = 0; i < 3; i++) rect(ctx, x + i * 13, 210, 9, 20, "#bca1af");
      rect(ctx, x + 11, 250, 13, 25, "#ffe8a2");
    }
    rect(ctx, 1113, 329, 72, 101, finalUnlocked ? "#211f36" : "#59425b");
    rect(ctx, 1121, 316, 56, 16, "#e8d3b8");
    rect(ctx, 1106, 332, 9, 98, "#e8d3b8");
    rect(ctx, 1183, 332, 9, 98, "#e8d3b8");
    ctx.save();
    ctx.translate(-82, 0);
    rect(ctx, 1120, 220, 5, 210, scene.edge);
    rect(ctx, 1117, 212, 11, 11, scene.accent);
    rect(
      ctx,
      1125,
      done ? 365 : 227,
      49,
      29,
      finalUnlocked ? "#fff4d8" : "#9d98ab",
    );
    if (finalUnlocked)
      for (let row = 0; row < 3; row++)
        for (let col = 0; col < 5; col++)
          if ((row + col) % 2 === 0)
            rect(
              ctx,
              1125 + col * 9.8,
              (done ? 365 : 227) + row * 9.6,
              9.8,
              9.6,
              "#574967",
            );
    ctx.fillStyle = "#f5e5b6";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      finalUnlocked ? words.homeSign : words.exploreSign,
      1142,
      200,
      145,
    );
    ctx.restore();
  } else if (scene.id !== "languages") {
    rect(ctx, 1090, 294, 80, 136, scene.edge);
    rect(ctx, 1100, 305, 60, 125, scene.accent);
    rect(ctx, 1107, 315, 46, 115, scene.sky);
    for (let i = 0; i < 5; i++)
      rect(ctx, 1113 + (i % 2) * 24, 335 + i * 15, 6, 6, "#fff0b3");
    ctx.fillStyle = scene.id === "cavern" ? "#d5eee5" : "#365b49";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${words.sections[scene.stage + 1]} →`, 1130, 278, 150);
    ctx.textAlign = "left";
  }
  for (const shot of combat.shots) {
    rect(ctx, shot.x - (shot.vx > 0 ? 15 : 0), shot.y - 3, 18, 6, "#ffe68c");
    rect(ctx, shot.x - 4, shot.y - 5, 9, 10, "#fffad7");
  }
  if (done && scene.stage === 4 && finalUnlocked) {
    for (let i = 0; i < 35; i++)
      rect(
        ctx,
        650 + ((i * 97) % 530),
        ((reduced ? 0 : time * 55) + i * 41) % 390,
        5,
        9,
        ["#f8d978", "#a8d29a", "#e0a7a5", "#b3c6ea"][i % 4],
      );
  }
  const moving = Math.abs(p.vx) > 20;
  const pose = life.dead
    ? "jump"
    : p.crouching
      ? "idle"
      : !p.grounded
        ? "jump"
        : moving
          ? Math.floor(time * (Math.abs(p.vx) > 260 ? 13 : 9)) % 2
            ? "walk1"
            : "walk2"
          : "idle";
  const asset = character[pose] || character.idle;
  if (asset) {
    ctx.save();
    if (trip) {
      ctx.beginPath();
      if (trip.pipe.orientation === "ceiling")
        ctx.rect(-WIDTH, trip.mouth, WIDTH * 3, 1500);
      else ctx.rect(-WIDTH, -1000, WIDTH * 3, trip.pipe.y + 1000);
      ctx.clip();
    }
    ctx.translate(p.x + 14, p.y + PLAYER_HEIGHT);
    if (p.castleFade !== undefined) {
      ctx.globalAlpha = p.castleFade;
      const depth = 0.7 + p.castleFade * 0.3;
      ctx.scale(depth, depth);
    }
    if (life.immune > 0) {
      ctx.fillStyle = "#fff4b355";
      ctx.beginPath();
      ctx.ellipse(0, -42, 37, 54, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!reduced) ctx.globalAlpha = Math.sin(time * 25) > 0 ? 0.5 : 1;
    }
    if (life.dead) {
      ctx.rotate((1.15 - life.timer) * 0.8);
      ctx.globalAlpha = Math.max(0.15, life.timer / 1.15);
    }
    if (p.facing < 0 && pose !== "idle") ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = true;
    // Lower the hips and bend the legs while keeping the custom face intact.
    const squat = p.crouchBlend || 0;
    const headY = -100 + squat * 36;
    const waistY = -36 + squat * 22;
    const chestY = headY + 35;
    const w = asset.width,
      h = asset.height;
    ctx.drawImage(asset.image, 0, 0, w, h * 0.35, -36, headY, 72, 35);
    ctx.drawImage(
      asset.image,
      0,
      h * 0.35,
      w,
      h * 0.29,
      -36,
      chestY,
      72,
      waistY - chestY,
    );
    ctx.drawImage(
      asset.image,
      0,
      h * 0.64,
      w,
      h * 0.36,
      -36 - squat * 3,
      waistY,
      72 + squat * 6,
      2 - waistY,
    );
    ctx.restore();
  }
  ctx.fillStyle = scene.sky;
  ctx.font = "600 12px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    scene.id === "languages"
      ? words.vaultSign
      : scene.stage === 4
        ? words.castleSign
        : words.portalSign,
    scene.id === "languages" ? 600 : 1100,
    465,
    scene.id === "languages" ? 600 : 190,
  );
}
