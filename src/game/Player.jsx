import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import {
  resolveHorizontalCollision,
  resolveVerticalLanding,
} from "../utils/collision";
import {
  ATLAS_COLUMNS,
  ATLAS_ROWS,
  CHARACTER_ATLAS,
  CHARACTER_FRAMES,
} from "./playerAnimations";
import {
  GROUND_Y,
  PLAYER_START,
  TRAIN_CONFIG,
  WORLD_LIMITS,
} from "./worldConfig";

const PLAYER_HEIGHT = 3.6;
const PLAYER_WIDTH = PLAYER_HEIGHT * (362 / 400);
const PLAYER_COLLISION_WIDTH = 1.05;
const PLAYER_COLLISION_HEIGHT = 3.35;

const WALK_SPEED = 5.8;
const RUN_SPEED = 9;
const JUMP_FORCE = 9.7;
const GRAVITY = 22;
const COYOTE_TIME = 0.11;
const JUMP_BUFFER_TIME = 0.13;
const LAND_DURATION = 0.22;
const BOARD_FRAME_TIME = 0.18;

const COLLISIONS = [];

function PlayerSprite({ frameIndex, flipX }) {
  const texture = useTexture(CHARACTER_ATLAS);
  const frameUvs = useMemo(() => {
    const column = frameIndex % ATLAS_COLUMNS;
    const row = Math.floor(frameIndex / ATLAS_COLUMNS);
    const left = column / ATLAS_COLUMNS;
    const right = (column + 1) / ATLAS_COLUMNS;
    const bottom = 1 - (row + 1) / ATLAS_ROWS;
    const top = 1 - row / ATLAS_ROWS;
    return new Float32Array([
      left, top,
      right, top,
      left, bottom,
      right, bottom,
    ]);
  }, [frameIndex]);

  return (
    <mesh
      position={[0, PLAYER_HEIGHT / 2, 0]}
      scale={[flipX ? -1 : 1, 1, 1]}
    >
      <planeGeometry args={[PLAYER_WIDTH, PLAYER_HEIGHT]}>
        <bufferAttribute attach="attributes-uv" args={[frameUvs, 2]} />
      </planeGeometry>
      <meshBasicMaterial
        map={texture}
        map-colorSpace={THREE.SRGBColorSpace}
        map-magFilter={THREE.LinearFilter}
        map-minFilter={THREE.LinearFilter}
        map-generateMipmaps={false}
        map-wrapS={THREE.ClampToEdgeWrapping}
        map-wrapT={THREE.ClampToEdgeWrapping}
        transparent
        alphaTest={0.045}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}

const Player = forwardRef(function Player(
  { inputRef, trainRef, rideState, onPositionChange, onTrainNearby, onBoardTrain },
  ref
) {
  const playerRef = useRef(null);
  const velocityXRef = useRef(0);
  const velocityYRef = useRef(0);
  const groundedRef = useRef(true);
  const coyoteRef = useRef(COYOTE_TIME);
  const jumpBufferRef = useRef(0);
  const distanceRef = useRef(0);
  const idleTimerRef = useRef(0);
  const landingTimerRef = useRef(0);
  const boardingTimerRef = useRef(0);
  const arrivalTimerRef = useRef(0);
  const lastDirectionRef = useRef("front");
  const nearbyRef = useRef(false);
  const lastReportRef = useRef(0);
  const poseRef = useRef("0-false");
  const previousRideStateRef = useRef(rideState);
  const [pose, setPose] = useState({ frameIndex: CHARACTER_FRAMES.idleFront1, flipX: false });

  useImperativeHandle(ref, () => playerRef.current);

  const setAnimationPose = (frameIndex, flipX = false) => {
    const key = `${frameIndex}-${flipX}`;
    if (poseRef.current === key) return;
    poseRef.current = key;
    setPose({ frameIndex, flipX });
  };

  useEffect(() => {
    const down = (event) => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(event.code)) {
        event.preventDefault();
      }
      if (event.code === "ArrowLeft" || event.code === "KeyA") inputRef.current.left = true;
      if (event.code === "ArrowRight" || event.code === "KeyD") inputRef.current.right = true;
      if (event.code === "ShiftLeft" || event.code === "ShiftRight") inputRef.current.run = true;
      if (["Space", "ArrowUp", "KeyW"].includes(event.code)) {
        if (!event.repeat) inputRef.current.jump = true;
        inputRef.current.jumpHeld = true;
      }
      if (event.code === "KeyE" || event.code === "Enter") inputRef.current.interact = true;
    };

    const up = (event) => {
      if (event.code === "ArrowLeft" || event.code === "KeyA") inputRef.current.left = false;
      if (event.code === "ArrowRight" || event.code === "KeyD") inputRef.current.right = false;
      if (event.code === "ShiftLeft" || event.code === "ShiftRight") inputRef.current.run = false;
      if (["Space", "ArrowUp", "KeyW"].includes(event.code)) inputRef.current.jumpHeld = false;
    };

    const clear = () => {
      inputRef.current.left = false;
      inputRef.current.right = false;
      inputRef.current.run = false;
      inputRef.current.jumpHeld = false;
    };

    window.addEventListener("keydown", down, { passive: false });
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [inputRef]);

  useFrame((state, delta) => {
    if (!playerRef.current) return;
    const dt = Math.min(delta, 0.033);
    const player = playerRef.current;
    const input = inputRef.current;

    if (rideState !== previousRideStateRef.current) {
      if (rideState === "boarding") boardingTimerRef.current = 0;
      if (rideState === "arrived") arrivalTimerRef.current = 0;
      previousRideStateRef.current = rideState;
    }

    if (rideState !== "exploring") {
      velocityXRef.current = 0;
      if (trainRef.current) {
        const targetX = trainRef.current.position.x + TRAIN_CONFIG.doorOffsetX;
        player.position.x = rideState === "boarding"
          ? THREE.MathUtils.damp(player.position.x, targetX, 13, dt)
          : targetX;
        player.position.y = TRAIN_CONFIG.passengerY;
      }

      if (rideState === "boarding") {
        boardingTimerRef.current += dt;
        const frame = Math.min(
          CHARACTER_FRAMES.board.length - 1,
          Math.floor(boardingTimerRef.current / BOARD_FRAME_TIME)
        );
        setAnimationPose(CHARACTER_FRAMES.board[frame], true);
      } else if (rideState === "arrived") {
        arrivalTimerRef.current += dt;
        const frame = Math.floor(arrivalTimerRef.current * 2.4) % CHARACTER_FRAMES.arrive.length;
        setAnimationPose(CHARACTER_FRAMES.arrive[frame]);
      } else {
        const frame = Math.floor(state.clock.elapsedTime * 0.8) % 2;
        setAnimationPose(frame ? CHARACTER_FRAMES.idleSide2 : CHARACTER_FRAMES.idleSide1, true);
      }

      if (state.clock.elapsedTime - lastReportRef.current > 0.12) {
        onPositionChange(player.position.x);
        lastReportRef.current = state.clock.elapsedTime;
      }
      return;
    }

    const moveInput = Number(input.right) - Number(input.left);
    if (moveInput > 0) lastDirectionRef.current = "right";
    if (moveInput < 0) lastDirectionRef.current = "left";

    if (groundedRef.current) coyoteRef.current = COYOTE_TIME;
    else coyoteRef.current = Math.max(0, coyoteRef.current - dt);

    if (input.jump) {
      jumpBufferRef.current = JUMP_BUFFER_TIME;
      input.jump = false;
    } else {
      jumpBufferRef.current = Math.max(0, jumpBufferRef.current - dt);
    }

    if (jumpBufferRef.current > 0 && coyoteRef.current > 0) {
      velocityYRef.current = JUMP_FORCE;
      groundedRef.current = false;
      coyoteRef.current = 0;
      jumpBufferRef.current = 0;
      landingTimerRef.current = 0;
    }
    if (!input.jumpHeld && velocityYRef.current > 4.4) velocityYRef.current = 4.4;

    const targetSpeed = moveInput * (input.run ? RUN_SPEED : WALK_SPEED);
    velocityXRef.current = THREE.MathUtils.damp(
      velocityXRef.current,
      targetSpeed,
      groundedRef.current ? 16 : 6.5,
      dt
    );

    const currentX = player.position.x;
    const attemptedX = THREE.MathUtils.clamp(
      currentX + velocityXRef.current * dt,
      WORLD_LIMITS.minX,
      WORLD_LIMITS.maxX
    );
    const nextX = resolveHorizontalCollision({
      currentX,
      nextX: attemptedX,
      currentY: player.position.y,
      playerWidth: PLAYER_COLLISION_WIDTH,
      playerHeight: PLAYER_COLLISION_HEIGHT,
      collisions: COLLISIONS,
    });
    if (nextX === currentX && attemptedX !== currentX) velocityXRef.current = 0;
    distanceRef.current += Math.abs(nextX - currentX);

    const wasGrounded = groundedRef.current;
    velocityYRef.current -= GRAVITY * dt;
    let nextY = player.position.y + velocityYRef.current * dt;
    const platformY = resolveVerticalLanding({
      currentY: player.position.y,
      nextY,
      playerX: nextX,
      playerWidth: PLAYER_COLLISION_WIDTH,
      collisions: COLLISIONS,
    });
    const landingY = platformY ?? GROUND_Y;
    const grounded = velocityYRef.current <= 0 && nextY <= landingY;
    if (grounded) {
      nextY = landingY;
      velocityYRef.current = 0;
    }
    if (!wasGrounded && grounded) landingTimerRef.current = LAND_DURATION;
    groundedRef.current = grounded;
    landingTimerRef.current = Math.max(0, landingTimerRef.current - dt);

    player.position.x = nextX;
    player.position.y = nextY;

    const trainDoorX = TRAIN_CONFIG.startX + TRAIN_CONFIG.doorOffsetX;
    const nearby = grounded && Math.abs(nextX - trainDoorX) < 1.2;
    if (nearby !== nearbyRef.current) {
      nearbyRef.current = nearby;
      onTrainNearby(nearby);
    }
    if (nearby && (input.interact || input.right)) {
      input.interact = false;
      input.right = false;
      onBoardTrain();
    } else {
      input.interact = false;
    }

    const direction = Math.sign(velocityXRef.current) || moveInput;
    const facingRight = (direction || (lastDirectionRef.current === "right" ? 1 : -1)) > 0;
    const speed = Math.abs(velocityXRef.current);

    if (!grounded) {
      const frame = velocityYRef.current > 4.8
        ? CHARACTER_FRAMES.jumpTakeoff
        : velocityYRef.current > -1.8
          ? CHARACTER_FRAMES.jumpApex
          : CHARACTER_FRAMES.jumpFall;
      setAnimationPose(frame, facingRight);
    } else if (landingTimerRef.current > 0) {
      const frame = landingTimerRef.current > LAND_DURATION * 0.52
        ? CHARACTER_FRAMES.landImpact
        : CHARACTER_FRAMES.landRecover;
      setAnimationPose(frame, facingRight);
    } else if (speed > WALK_SPEED + 0.8) {
      const frame = Math.floor(distanceRef.current * 1.75) % CHARACTER_FRAMES.run.length;
      setAnimationPose(CHARACTER_FRAMES.run[frame], facingRight);
      idleTimerRef.current = 0;
    } else if (speed > 0.22) {
      const frame = Math.floor(distanceRef.current * 2.55) % CHARACTER_FRAMES.walk.length;
      setAnimationPose(CHARACTER_FRAMES.walk[frame], facingRight);
      idleTimerRef.current = 0;
    } else {
      idleTimerRef.current += dt;
      const gestureFrame = idleTimerRef.current % 4.2 > 3.55;
      if (lastDirectionRef.current === "front") {
        setAnimationPose(gestureFrame ? CHARACTER_FRAMES.idleFront2 : CHARACTER_FRAMES.idleFront1);
      } else {
        setAnimationPose(
          gestureFrame ? CHARACTER_FRAMES.idleSide2 : CHARACTER_FRAMES.idleSide1,
          lastDirectionRef.current === "right"
        );
      }
    }

    const airborneScaleY = grounded ? 1 : 1.025;
    const airborneScaleX = grounded ? 1 : 0.982;
    player.rotation.z = THREE.MathUtils.damp(
      player.rotation.z,
      speed > 0.22 && grounded ? (facingRight ? -0.018 : 0.018) : 0,
      12,
      dt
    );
    player.scale.x = THREE.MathUtils.damp(player.scale.x, airborneScaleX, 14, dt);
    player.scale.y = THREE.MathUtils.damp(player.scale.y, airborneScaleY, 14, dt);

    if (state.clock.elapsedTime - lastReportRef.current > 0.12) {
      onPositionChange(nextX);
      lastReportRef.current = state.clock.elapsedTime;
    }
  });

  return (
    <group ref={playerRef} position={[PLAYER_START.x, PLAYER_START.y, 0.62]}>
      <PlayerSprite frameIndex={pose.frameIndex} flipX={pose.flipX} />
    </group>
  );
});

export default Player;
