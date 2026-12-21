import { PLAYER_HEIGHT, stepPlayer } from "./physics.js";

export const PIPE_TIME = 0.7;
export const CASTLE_DOOR = 1142;
export function availablePipe(player, scene) {
  if (!player.grounded) return null;
  return (
    scene.solids.find(
      (b) =>
        b.destination &&
        b.orientation !== "ceiling" &&
        player.x + 14 >= b.x + 7 &&
        player.x + 14 <= b.x + b.w - 7 &&
        Math.abs(player.y + PLAYER_HEIGHT - b.y) < 4,
    ) || null
  );
}
export function createLanguageRoom() {
  return {
    id: "languages",
    stage: -1,
    name: "The underground language vault",
    sky: "#182238",
    soil: "#253b52",
    tile: "#46617b",
    edge: "#72a6b1",
    accent: "#a5e8df",
    solids: [
      {
        id: "arrival-pipe",
        x: 160,
        y: -100,
        w: 88,
        h: 330,
        type: "pipe",
        orientation: "ceiling",
      },
      {
        id: "exit-pipe",
        x: 985,
        y: -100,
        w: 88,
        h: 385,
        type: "pipe",
        orientation: "ceiling",
        destination: "return",
      },
      { id: "vault-step", x: 555, y: 365, w: 90, h: 65, type: "ruin" },
    ],
    enemies: [],
    coins: [],
    particles: [],
  };
}
export function alignedWithPipe(player, pipe) {
  return player.x + 14 >= pipe.x + 9 && player.x + 14 <= pipe.x + pipe.w - 9;
}
export function ceilingExit(player, scene) {
  return (
    scene.solids.find(
      (pipe) =>
        pipe.orientation === "ceiling" &&
        pipe.destination === "return" &&
        alignedWithPipe(player, pipe),
    ) || null
  );
}
export function beginPipe(player, pipe, phase = "sink") {
  player.x = pipe.x + pipe.w / 2 - 14;
  player.vx = 0;
  player.vy = 0;
  player.crouching = false;
  player.crouchBlend = 0;
  const mouth = pipe.orientation === "ceiling" ? pipe.y + pipe.h : pipe.y;
  if (phase === "drop") player.y = mouth - PLAYER_HEIGHT - 24;
  else if (phase === "climb") player.y = mouth;
  else player.y = mouth - PLAYER_HEIGHT + (phase === "rise" ? 100 : 0);
  return { pipe, phase, mouth, elapsed: 0 };
}
export function stepPipe(player, trip, dt) {
  trip.elapsed = Math.min(PIPE_TIME, trip.elapsed + dt);
  const t = trip.elapsed / PIPE_TIME;
  const smooth = t * t * (3 - 2 * t);
  if (trip.phase === "drop")
    player.y = trip.mouth - PLAYER_HEIGHT - 24 + smooth * (PLAYER_HEIGHT + 48);
  else if (trip.phase === "climb")
    player.y = trip.mouth - smooth * (PLAYER_HEIGHT + 24);
  else
    player.y =
      trip.mouth -
      PLAYER_HEIGHT +
      (trip.phase === "sink" ? smooth : 1 - smooth) * 100;
  player.grounded = !["drop", "climb"].includes(trip.phase);
  if (trip.elapsed >= PIPE_TIME && trip.phase === "drop") player.vy = 100;
  return trip.elapsed >= PIPE_TIME;
}
export function beginCastle(player) {
  player.crouching = false;
  player.castleFade = 1;
  return { phase: "walk", elapsed: 0, complete: false };
}
export function stepCastle(player, entrance, dt, solids) {
  if (entrance.complete) return false;
  if (entrance.phase === "walk") {
    stepPlayer(
      player,
      { direction: player.x < CASTLE_DOOR ? 1 : 0 },
      dt,
      solids,
    );
    if (player.x >= CASTLE_DOOR && player.grounded) {
      player.x = CASTLE_DOOR;
      player.vx = 0;
      entrance.phase = "enter";
    }
  } else {
    entrance.elapsed = Math.min(1, entrance.elapsed + dt);
    player.castleFade = 1 - entrance.elapsed;
    if (entrance.elapsed >= 1) {
      entrance.complete = true;
      return true;
    }
  }
  return false;
}
