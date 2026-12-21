import { useEffect, useRef } from "react";
import { CHARACTER_FRAMES } from "../game/playerAnimations";

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export default function PhaserRuntime() {
  const hostRef = useRef(null);

  useEffect(() => {
    if (!hostRef.current) return undefined;
    document.body.classList.add("phaser-runtime");
    let cancelled = false; let game; let onConfig;
    const start = async () => {
    const Phaser = (await import("phaser")).default;
    if (cancelled) return;
    const runtime = window.__journeyConfig ?? {
      stage: 0, progress: 0, auto: false, paused: false, reducedMotion: false,
      input: { left: false, right: false, up: false, down: false, jump: false },
    };
    class CareerJourneyScene extends Phaser.Scene {
      constructor() { super("career-journey"); }

      preload() {
        this.load.spritesheet("abdeljalil", "/player/v3/character-atlas.webp", { frameWidth: 362, frameHeight: 400 });
        this.load.svg("balloon", "/journey/balloon.svg");
        this.load.svg("parachute", "/journey/parachute.svg");
        this.load.spritesheet("kenney-tiles", "/vendor/kenney-pixel-platformer/tiles.png", { frameWidth: 18, frameHeight: 18, spacing: 1 });
      }

      create() {
        this.stageId = -1;
        this.entities = [];
        this.keys = this.input.keyboard.addKeys("A,D,W,S,LEFT,RIGHT,UP,DOWN,SPACE,SHIFT");
        this.reportElapsed = 0;
        this.totalCollected = 0;
        this.completed = false;
        this.scale.on("resize", () => this.layout());
        this.setStage(runtime.stage, runtime.progress);
      }

      clearEntities() {
        this.colliders?.forEach((collider) => collider.destroy());
        this.colliders = [];
        this.entities.forEach((entity) => entity?.destroy?.());
        this.entities = [];
        this.player = null; this.vehicle = null; this.passenger = null;
        this.ground = null; this.terrain = []; this.nodes = [];
      }

      addCharacter(frame = CHARACTER_FRAMES.idleFront1) {
        const sprite = this.add.sprite(0, 0, "abdeljalil", frame).setOrigin(.5, 1);
        this.entities.push(sprite);
        this.player = sprite;
        return sprite;
      }

      setStage(stage, initialProgress = 0) {
        if (!this.sys.isActive() || stage === this.stageId) return;
        const previousStage = this.stageId;
        this.clearEntities();
        this.stageId = stage;
        this.simX = stage === 4 ? 50 : stage === 0 ? 14 : stage === 1 ? 8 : 12;
        this.simY = 25;
        this.simProgress = initialProgress || 0;
        this.qualifications = 0;
        this.jumpTimer = 0;
        this.completed = false;
        this.playerPlaced = false; this.autoJumpTimer = 0;
        this.coyoteTime = 0; this.jumpBuffer = 0; this.previousJump = false; this.vehiclePreviousJump = false; this.wasGrounded = true;
        if (stage === 0 && previousStage === 5) this.totalCollected = 0;

        if ([0, 1, 3, 5].includes(stage)) { this.addCharacter(); this.enablePlatformPhysics(); }
        if (stage === 2) {
          this.vehicle = this.add.image(0, 0, "balloon").setOrigin(.5, .5);
          this.passenger = this.add.sprite(0, 0, "abdeljalil", CHARACTER_FRAMES.idleFront1).setOrigin(.5, 1);
          this.entities.push(this.vehicle, this.passenger);
        }
        if (stage === 4) {
          this.vehicle = this.add.image(0, 0, "parachute").setOrigin(.5, .5);
          this.passenger = this.add.sprite(0, 0, "abdeljalil", CHARACTER_FRAMES.jumpFall).setOrigin(.5, 0);
          this.entities.push(this.vehicle, this.passenger);
        }
        this.createTerrain();
        this.createNodes();
        this.layout();
      }

      enablePlatformPhysics() {
        this.physics.add.existing(this.player);
        this.player.body.setGravityY(1650).setMaxVelocity(330, 900).setDragX(1450).setCollideWorldBounds(true);
        this.player.body.setSize(150, 350).setOffset(106, 44);
        this.ground = this.add.rectangle(0, 0, 10, 10, 0x000000, 0);
        this.physics.add.existing(this.ground, true);
        this.entities.push(this.ground);
        this.colliders ??= [];
        this.colliders.push(this.physics.add.collider(this.player, this.ground));
      }

      createTerrain() {
        this.terrain = [];
        if (![0, 1, 3, 5].includes(this.stageId)) return;
        for (let index = 0; index < 42; index += 1) {
          const tile = this.add.image(0, 0, "kenney-tiles", index % 4).setOrigin(.5, 0).setDepth(-1);
          tile.tileIndex = index; this.terrain.push(tile); this.entities.push(tile);
        }
      }

      createNodes() {
        this.nodes = Array.from({ length: this.stageId === 1 ? 12 : this.stageId === 3 ? 5 : 6 }, (_, index) => {
          const shape = this.add.polygon(0, 0, [0, -13, 12, -6, 12, 7, 0, 14, -12, 7, -12, -6], 0xd8ff72, .92).setStrokeStyle(3, 0x0a2c42, 1);
          shape.threshold = (index + 1) / (this.stageId === 1 ? 13 : this.stageId === 3 ? 6 : 7);
          shape.collected = false;
          this.entities.push(shape);
          if (!runtime.reducedMotion) this.tweens.add({ targets: shape, scale: 1.16, duration: 550 + index * 35, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
          return shape;
        });
      }

      layoutNodes() {
        const w = this.scale.width; const h = this.scale.height;
        this.nodes?.forEach((node, index) => {
          const count = this.nodes.length;
          const px = (index + 1) / (count + 1);
          let x = w * (.12 + px * .76); let y = h * (.63 - (index % 2) * .1);
          if (this.stageId === 1) { x = w * (.08 + px * .84); y = h * (.64 - (index % 3) * .065); }
          if (this.stageId === 2) { x = w * (.18 + px * .67); y = h * (.28 + (index % 3) * .16); }
          if (this.stageId === 3) y = h * .57;
          if (this.stageId === 4) { x = w * (.13 + px * .72); y = h * (.24 + (index % 3) * .15); }
          node.setPosition(x, y).setVisible(!node.collected);
        });
      }

      layoutTerrain() {
        if (!this.terrain?.length) return;
        const w = this.scale.width; const h = this.scale.height; const size = w < 700 ? 42 : 54;
        const groundY = h * (this.stageId === 3 ? .8 : .84);
        this.terrain.forEach((tile, index) => tile.setDisplaySize(size, size).setPosition(index * size + size / 2, groundY));
        if (this.ground) {
          this.ground.setPosition(w / 2, groundY + size / 2).setSize(w + size * 2, size);
          this.ground.body.updateFromGameObject();
        }
      }

      collectNodes() {
        const metric = [0, 1, 3, 5].includes(this.stageId) ? clamp((this.simX - 8) / 82, 0, 1) : this.simProgress;
        this.nodes?.forEach((node) => {
          if (!node.collected && metric >= node.threshold) {
            node.collected = true; this.totalCollected += 1;
            this.tweens.killTweensOf(node); node.setVisible(false);
          }
        });
      }

      characterSize() {
        const mobile = this.scale.width < 700;
        return mobile ? [72, 80] : [100, 110];
      }

      layout() {
        const w = this.scale.width; const h = this.scale.height;
        if (!w || !h) return;
        const [cw, ch] = this.characterSize();
        if (this.player && Math.abs(this.player.displayWidth - cw) > 1) this.player.setDisplaySize(cw, ch);

        if (this.stageId === 0 && this.player && !this.playerPlaced) { this.player.setPosition(w * this.simX / 100, h * .78); this.playerPlaced = true; }
        if (this.stageId === 1 && this.player && !this.playerPlaced) { this.player.setPosition(w * this.simX / 100, h * .72); this.playerPlaced = true; }
        if (this.stageId === 2 && this.vehicle) {
          const width = clamp(w * .15, 130, 210); const height = width * 460 / 320;
          const lift = this.jumpTimer > 0 ? Math.sin(this.jumpTimer / .34 * Math.PI) * h * .04 : 0;
          const vx = w * this.simX / 100; const vy = h * (1 - this.simY / 100) - height * .5 - lift;
          this.vehicle.setDisplaySize(width, height).setPosition(vx, vy);
          this.passenger.setDisplaySize(cw * .48, ch * .48).setPosition(vx, vy + height * .47);
        }
        if (this.stageId === 3 && this.player && !this.playerPlaced) { this.player.setPosition(w * this.simX / 100, h * .72); this.playerPlaced = true; }
        if (this.stageId === 4 && this.vehicle) {
          const width = clamp(w * .19, 150, 270); const height = width * 390 / 360;
          const lift = this.jumpTimer > 0 ? Math.sin(this.jumpTimer / .34 * Math.PI) * h * .035 : 0;
          const vx = w * this.simX / 100; const vy = h * (.1 + this.simProgress * .5) - lift;
          this.vehicle.setDisplaySize(width, height).setPosition(vx, vy);
          this.passenger.setDisplaySize(cw * .5, ch * .5).setPosition(vx, vy + height * .43);
        }
        if (this.stageId === 5 && this.player && !this.playerPlaced) { this.player.setPosition(w * this.simX / 100, h * .78); this.playerPlaced = true; }
        this.layoutTerrain();
        this.layoutNodes();
      }

      controls() {
        const pad = this.input.gamepad?.getPad(0);
        const input = runtime.input ?? {};
        return {
          left: input.left || this.keys.A.isDown || this.keys.LEFT.isDown || (pad?.axes[0]?.getValue() ?? 0) < -.25,
          right: input.right || this.keys.D.isDown || this.keys.RIGHT.isDown || (pad?.axes[0]?.getValue() ?? 0) > .25,
          up: input.up || this.keys.W.isDown || this.keys.UP.isDown,
          down: input.down || this.keys.S.isDown || this.keys.DOWN.isDown,
          jump: input.jump || this.keys.SPACE.isDown,
          run: this.keys.SHIFT.isDown,
        };
      }

      updatePlatformer(dt, input) {
        const body = this.player.body; const grounded = body.blocked.down || body.touching.down;
        this.coyoteTime = grounded ? .11 : Math.max(0, this.coyoteTime - dt);
        const pressed = input.jump && !this.previousJump;
        this.previousJump = input.jump;
        this.jumpBuffer = pressed ? .14 : Math.max(0, this.jumpBuffer - dt);
        if (this.jumpBuffer > 0 && this.coyoteTime > 0) {
          body.setVelocityY(-590); this.jumpBuffer = 0; this.coyoteTime = 0;
          if (this.stageId === 3) this.qualifications = Math.min(5, this.qualifications + 1);
        }
        if (!input.jump && body.velocity.y < -230) body.setVelocityY(-230);
        const direction = Number(input.right) - Number(input.left) || (runtime.auto ? 1 : 0);
        const speed = input.run || runtime.auto ? 285 : 190;
        if (direction) body.setAccelerationX(direction * 1650).setMaxVelocity(speed, 900);
        else body.setAccelerationX(0).setDragX(1550);
        if (direction) this.player.setFlipX(direction > 0);
        if (!this.wasGrounded && grounded && body.velocity.y >= 0) this.cameras.main.shake(runtime.reducedMotion ? 0 : 55, .0022);
        this.wasGrounded = grounded;
        this.isGrounded = grounded;
        this.simX = clamp(this.player.x / this.scale.width * 100, 4, 96);
        this.simY = clamp((1 - this.player.y / this.scale.height) * 100, 0, 100);
        return { grounded, direction, speed: Math.abs(body.velocity.x) };
      }

      finishStage() {
        if (this.completed) return;
        this.completed = true;
        window.dispatchEvent(new CustomEvent("journey-engine-complete", { detail: { stage: this.stageId } }));
      }

      report() {
        window.dispatchEvent(new CustomEvent("journey-engine-state", { detail: {
          stage: this.stageId, x: this.simX, y: this.simY, progress: this.simProgress,
          jumping: [0, 1, 3, 5].includes(this.stageId) ? !this.isGrounded : this.jumpTimer > 0, qualifications: this.qualifications,
          collectibles: this.totalCollected,
          finished: this.stageId === 5 && this.simX > 57,
        } }));
      }

      update(_time, deltaMs) {
        if (runtime.stage !== this.stageId) this.setStage(runtime.stage, runtime.progress);
        if (runtime.paused) return;
        const dt = Math.min(deltaMs / 1000, .034); const input = this.controls();
        const direction = Number(input.right) - Number(input.left); const automatic = runtime.auto ? 1 : 0;
        const vehicleJumpPressed = input.jump && !this.vehiclePreviousJump;
        this.vehiclePreviousJump = input.jump;
        if ([2, 4].includes(this.stageId) && vehicleJumpPressed) this.jumpTimer = .34;
        else this.jumpTimer = Math.max(0, this.jumpTimer - dt);

        let platformState;
        if ([0, 1, 3, 5].includes(this.stageId)) {
          if ([1, 3].includes(this.stageId) && runtime.auto) { this.autoJumpTimer -= dt; input.jump = this.autoJumpTimer <= 0; if (input.jump) this.autoJumpTimer = this.stageId === 1 ? 1.35 : .8; }
          platformState = this.updatePlatformer(dt, input);
        }
        if (this.stageId === 0 && this.simX >= 90) this.finishStage();
        if (this.stageId === 1) { this.simProgress = clamp((this.simX - 8) / 82, 0, 1); if (this.simX >= 90) this.finishStage(); }
        if (this.stageId === 2) { this.simX = clamp(this.simX + (direction + automatic * .28) * dt * 25, 10, 82); this.simY = clamp(this.simY + (Number(input.up) - Number(input.down)) * dt * 22 + (vehicleJumpPressed ? 6 : 0), 12, 53); if (runtime.auto || input.right) this.simProgress = clamp(this.simProgress + dt * .09, 0, 1); if (this.simProgress >= 1) this.finishStage(); }
        if (this.stageId === 3 && this.qualifications >= 5 && (runtime.auto || this.simX >= 88)) this.finishStage();
        if (this.stageId === 4) { this.simX = clamp(this.simX + direction * dt * 18, 16, 84); this.simProgress = clamp(this.simProgress + dt * (runtime.auto ? .14 : .075) - (vehicleJumpPressed ? .035 : 0), 0, 1); if (this.simProgress >= 1) this.finishStage(); }

        const moving = direction !== 0 || runtime.auto;
        if (this.player) {
          const airborne = platformState && !platformState.grounded;
          const running = platformState?.speed > 225;
          const frames = airborne ? [this.player.body.velocity.y < 0 ? CHARACTER_FRAMES.jumpTakeoff : CHARACTER_FRAMES.jumpFall] : running ? CHARACTER_FRAMES.run : moving ? CHARACTER_FRAMES.walk : [CHARACTER_FRAMES.idleFront1, CHARACTER_FRAMES.idleFront2];
          this.player.setFrame(frames[Math.floor(this.time.now / (moving ? 105 : 650)) % frames.length]);
          if (direction) this.player.setFlipX(direction > 0);
        }
        this.collectNodes();
        this.layout();
        this.reportElapsed += deltaMs;
        if (this.reportElapsed >= 100) { this.reportElapsed = 0; this.report(); }
      }
    }

    game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: hostRef.current,
      transparent: true,
      scale: { mode: Phaser.Scale.RESIZE, width: "100%", height: "100%" },
      physics: { default: "arcade", arcade: { gravity: { y: 0 }, fixedStep: true, fps: 60 } },
      input: { gamepad: true },
      render: { antialias: true, powerPreference: "high-performance", roundPixels: false },
      scene: CareerJourneyScene,
      banner: false,
    });

    onConfig = (event) => Object.assign(runtime, event.detail);
    window.addEventListener("journey-engine-config", onConfig);
    };
    start();
    return () => {
      cancelled = true;
      if (onConfig) window.removeEventListener("journey-engine-config", onConfig);
      game?.destroy(true);
      document.body.classList.remove("phaser-runtime");
    };
  }, []);

  return <div ref={hostRef} className="phaser-engine" aria-hidden="true" />;
}
