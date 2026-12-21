import { getCopy } from "./i18n";
import { useEffect, useRef } from "react";
import {
  PLAYER_HEIGHT,
  WIDTH,
  newPlayer,
  stepPlayer,
  movementDirection,
  playerBounds,
} from "./physics";

import { chapters, advanceGuide, storyIndex } from "./story";
import { createScene } from "./scenes";
import {
  availablePipe,
  alignedWithPipe,
  ceilingExit,
  createLanguageRoom,
  beginPipe,
  stepPipe,
  beginCastle,
  stepCastle,
} from "./travel";
import { drawWorld, rect } from "./renderWorld";
import { prepareCharacter, sceneBackground } from "./graphics";
import {
  createLife,
  stepLife,
  damagePlayer,
  hitBlock,
  stepScenery,
  createCombat,
  stepCombat,
  stompEnemies,
} from "./interactions";

export default function World({
  stage,
  language = "en",
  collectedCoins,
  defeatedEnemies,
  finalUnlocked,
  playing,
  awaitingStart,
  paused,
  auto,
  reduced,
  controls,
  audio,
  onCoin,
  onFinish,
  onProgress,
  onStart,
  onLife,
  onDefeat,
  onRoom,
  onPipeReady,
}) {
  const canvas = useRef(null);
  const backdrop = useRef(null);
  const initialCoins = useRef(collectedCoins);
  const initialDefeated = useRef(defeatedEnemies);
  const config = useRef({});
  useEffect(() => {
    config.current = {
      playing,
      language,
      awaitingStart,
      paused,
      auto,
      reduced,
      onCoin,
      onFinish,
      onProgress,
      onStart,
      onLife,
      onDefeat,
      finalUnlocked,
      onRoom,
      onPipeReady,
    };
  }, [
    playing,
    language,
    awaitingStart,
    paused,
    auto,
    reduced,
    onCoin,
    onFinish,
    onProgress,
    onStart,
    onLife,
    onDefeat,
    finalUnlocked,
    onRoom,
    onPipeReady,
  ]);
  useEffect(() => {
    const ctx = canvas.current.getContext("2d");
    const sky = backdrop.current.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    const p = newPlayer(),
      collected = new Set(
        [...initialCoins.current]
          .filter((key) => key.startsWith(`${stage}-`))
          .map((key) => Number(key.split("-")[1]))
          .filter(Number.isFinite),
      ),
      keys = new Set();
    let scene = createScene(stage);
    let home = null,
      trip = null,
      castle = null,
      readyPipe = null;
    const life = createLife(),
      combat = createCombat();
    for (const enemy of scene.enemies)
      if (initialDefeated.current.has(`${stage}-${enemy.id}`))
        enemy.dead = true;

    for (const block of scene.solids)
      if (initialCoins.current.has(`${stage}-${block.id}`)) block.used = true;
    let frame,
      last = 0,
      time = 0,
      done = false,
      jump = false,
      report = 0;
    const editable = (e) =>
      e.target.closest("button,a,input,select,textarea,dialog,.live-cv");
    const down = (e) => {
      if (editable(e)) return;
      if (
        [
          "ArrowLeft",
          "ArrowRight",
          "ArrowUp",
          "ArrowDown",
          " ",
          "a",
          "d",
          "w",
          "A",
          "D",
          "W",
          "Shift",
          "x",
          "X",
        ].includes(e.key)
      ) {
        e.preventDefault();
        if (!config.current.playing || config.current.awaitingStart)
          config.current.onStart();
        keys.add(e.key.toLowerCase());
        if (!e.repeat && [" ", "ArrowUp", "w", "W"].includes(e.key))
          jump = true;
      }
    };
    const up = (e) => keys.delete(e.key.toLowerCase());
    const clear = () => {
      keys.clear();
      jump = false;
      controls.current = {};
    };
    let lastBackground = "";
    let viewportWidth = 0,
      viewportHeight = 0,
      dpr = 1;
    const resize = () => {
      if (!canvas.current || !backdrop.current) return;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      lastBackground = "";
      viewportWidth = canvas.current.clientWidth;
      viewportHeight = canvas.current.clientHeight;
      canvas.current.width = Math.round(viewportWidth * dpr);
      canvas.current.height = Math.round(viewportHeight * dpr);
      backdrop.current.width = canvas.current.width;
      backdrop.current.height = canvas.current.height;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas.current);
    resize();
    let character = null,
      disposed = false;
    prepareCharacter()
      .then((assets) => {
        if (!disposed) character = assets;
      })
      .catch(() => {
        // A transient failed request may recover without requiring a page reload.
        if (!disposed)
          prepareCharacter()
            .then((assets) => {
              if (!disposed) character = assets;
            })
            .catch(() => {});
      });
    const guide = { entry: -1, remaining: 0 };
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000 || 0, 1 / 30);
      last = now;
      const c = config.current;
      if (character && !c.paused && !document.hidden) {
        time += dt;
        if (c.playing && trip) {
          if (stepPipe(p, trip, dt)) {
            if (trip.phase === "sink" || trip.phase === "climb") {
              if (scene.id === "languages") {
                scene = home.scene;
                Object.assign(p, home.player);
                trip = beginPipe(p, home.pipe, "rise");
                home = null;
                c.onRoom(null);
              } else {
                scene = createLanguageRoom();
                trip = beginPipe(p, scene.solids[0], "drop");
                c.onRoom("languages");
              }
              clear();
            } else {
              trip = null;
              clear();
            }
          }
        } else if (c.playing && castle) {
          if (stepCastle(p, castle, dt, scene.solids)) {
            done = true;
            c.onFinish(stage);
            audio.current?.effect("finish");
          }
        } else if (c.playing && !done) {
          const wasProtected = life.immune > 0;
          if (stepLife(p, life, dt)) {
            clear();
            guide.entry = -1;
            c.onLife({ dead: false, protected: true, deaths: life.deaths });
            audio.current?.effect("respawn");
          } else if (wasProtected && life.immune === 0)
            c.onLife({ dead: false, protected: false, deaths: life.deaths });
          if (life.dead) {
            stepScenery(scene, dt, false);
          } else {
            const touch = controls.current;
            if (life.immune > 0) {
              guide.entry = storyIndex(
                (p.x / WIDTH) * 100,
                chapters[stage].length,
              );
              guide.remaining = 0;
            }
            const guided =
              c.auto && scene.id !== "languages"
                ? advanceGuide(
                    guide,
                    p,
                    chapters[stage].length,
                    dt,
                    scene.solids,
                    scene.enemies,
                  )
                : null;
            if (!c.auto) guide.entry = -1;
            const direction =
              guided?.direction ?? movementDirection(keys, touch);
            const autoJump = guided?.jump ?? false;
            const pipe = availablePipe(p, scene);
            const usePipe =
              pipe &&
              (keys.has("arrowdown") || touch.crouch || touch.enterPipe);
            if (usePipe) {
              const target = pipe;
              home = { scene, player: { ...p }, pipe: target };
              trip = beginPipe(p, target);
              combat.shots = [];
              clear();
              c.onPipeReady(null);
              readyPipe = null;
              audio.current?.effect("pipe");
            }
            const previousFeet = p.y + PLAYER_HEIGHT;
            if (
              !trip &&
              stepPlayer(
                p,
                {
                  direction,
                  run: keys.has("shift"),
                  jump: jump || touch.jump || autoJump,
                  crouch: keys.has("arrowdown") || touch.crouch,
                },
                dt,
                scene.solids,
                (block) => {
                  if (
                    block.orientation === "ceiling" &&
                    block.destination === "return" &&
                    alignedWithPipe(p, block)
                  ) {
                    trip = beginPipe(p, block, "climb");
                    combat.shots = [];
                    clear();
                    c.onPipeReady(null);
                    readyPipe = null;
                    audio.current?.effect("pipe");
                    return;
                  }
                  const hit = hitBlock(block, scene);
                  if (!hit) return;
                  if (hit.type === "reward") {
                    c.onCoin(stage, hit.id);
                    audio.current?.effect("coin");
                  } else audio.current?.effect(hit.type);
                },
              )
            )
              audio.current?.effect("jump");
            jump = false;
            touch.jump = false;
            scene.coins.forEach((coin, i) => {
              if (
                !collected.has(i) &&
                Math.abs(p.x + 14 - coin.x) < 27 &&
                Math.abs(playerBounds(p).y + playerBounds(p).h / 2 - coin.y) <
                  35
              ) {
                collected.add(i);
                c.onCoin(stage, i);
                audio.current?.effect("coin");
              }
            });
            stepScenery(
              scene,
              dt,
              !trip && (!c.auto || guided?.direction !== 0),
            );
            const firing =
              !trip &&
              (keys.has("x") ||
                touch.attack ||
                (c.auto &&
                  guided?.direction !== 0 &&
                  scene.enemies.some(
                    (e) => !e.dead && e.x > p.x - 10 && e.x - p.x < 270,
                  )));
            const attack = stepCombat(p, scene, combat, dt, firing);
            if (attack.fired) audio.current?.effect("shoot");
            for (const id of attack.defeated) {
              c.onDefeat(stage, id);
              audio.current?.effect("defeat");
            }
            for (const id of stompEnemies(p, scene, previousFeet)) {
              c.onDefeat(stage, id);
              audio.current?.effect("stomp");
            }
            if (!trip && damagePlayer(p, life, scene)) {
              combat.shots = [];
              clear();
              c.onLife({ dead: true, protected: false, deaths: life.deaths });
              audio.current?.effect("death");
            }
            report += dt;
            if (report > 0.12) {
              report = 0;
              if (scene.id !== "languages")
                c.onProgress(Math.round((p.x / WIDTH) * 100));
            }
            const nextPipe =
              !trip && !life.dead
                ? availablePipe(p, scene)?.destination ||
                  (p.grounded && ceilingExit(p, scene) ? "exit" : null)
                : null;
            if (nextPipe !== readyPipe) {
              readyPipe = nextPipe;
              c.onPipeReady(nextPipe);
            }
            if (!trip && scene.id !== "languages" && !life.dead && p.x > 1090) {
              done = true;
              life.immune = 0;
              c.onLife({ dead: false, protected: false, deaths: life.deaths });
              if (stage === 4 && c.finalUnlocked) {
                done = false;
                castle = beginCastle(p);
                c.onRoom("castle-entry");
                clear();
              } else {
                c.onFinish(stage);
                audio.current?.effect("portal");
              }
            }
          }
        } else if (done && stage === 4 && c.playing) {
          stepPlayer(p, { direction: 0 }, dt, scene.solids);
        }
      } else {
        jump = false;
        controls.current.jump = false;
      }
      const compact = viewportHeight <= 560 && viewportWidth >= 500;
      const bottomSpace = viewportHeight < 500 ? 76 : 120;
      const normalScale = Math.max(
        viewportWidth / WIDTH,
        Math.min((viewportHeight * 0.62) / 520, 1.15),
      );
      const scale = compact ? Math.max(0.7, normalScale) : normalScale;
      const playLeft = compact ? viewportWidth * 0.44 : 0;
      const playWidth = viewportWidth - playLeft;
      const camera =
        WIDTH * scale < playWidth
          ? (WIDTH * scale - playWidth) / 2
          : Math.max(
              0,
              Math.min(
                WIDTH * scale - playWidth,
                (p.x + 14) * scale - playWidth * 0.36,
              ),
            );
      const worldTop = compact
        ? viewportHeight - bottomSpace - 46 - 430 * scale
        : viewportHeight - bottomSpace - 520 * scale;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, viewportWidth, viewportHeight);
      ctx.save();
      ctx.beginPath();
      ctx.rect(playLeft, 0, playWidth, viewportHeight);
      ctx.clip();
      const backgroundKey = `${scene.id}-${c.language}-${camera}-${scale}-${worldTop}-${viewportWidth}-${viewportHeight}`;
      if (lastBackground !== backgroundKey) {
        sky.setTransform(dpr, 0, 0, dpr, 0, 0);
        rect(sky, 0, 0, viewportWidth, viewportHeight, scene.sky);
        sky.setTransform(
          dpr * scale,
          0,
          0,
          dpr * scale,
          (playLeft - camera) * dpr,
          worldTop * dpr,
        );
        sky.imageSmoothingEnabled = false;
        sky.drawImage(sceneBackground(scene, c.language), 0, 0);
        lastBackground = backgroundKey;
      }
      ctx.setTransform(
        dpr * scale,
        0,
        0,
        dpr * scale,
        (playLeft - camera) * dpr,
        worldTop * dpr,
      );
      drawWorld(
        ctx,
        p,
        scene,
        collected,
        time,
        done,
        c.reduced,
        character || {},
        life,
        combat,
        c.finalUnlocked,
        trip,
        { left: camera / scale, right: (camera + playWidth) / scale },
        c.language,
      );
      ctx.restore();
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    window.addEventListener("resize", resize);
    frame = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
      window.removeEventListener("resize", resize);
    };
  }, [stage, controls, audio]);
  return (
    <>
      <canvas
        className="world-canvas world-backdrop"
        ref={backdrop}
        aria-hidden="true"
      />
      <canvas
        className="world-canvas world-action"
        ref={canvas}
        aria-label={getCopy(language).gameInstructions}
        role="img"
      />
    </>
  );
}
