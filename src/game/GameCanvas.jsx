import { Suspense, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import World from "./World";
import Player from "./Player";
import { CV_SECTIONS, getActiveSection, WORLD_LIMITS } from "./worldConfig";

function CameraFollow({ playerRef }) {
  useFrame(({ camera }) => {
    if (!playerRef.current) return;
    const targetX = THREE.MathUtils.clamp(
      playerRef.current.position.x + 2.4,
      WORLD_LIMITS.minX + 4,
      WORLD_LIMITS.maxX - 4
    );
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 5.2, 1 / 60);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.25, 5.2, 1 / 60);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, 14, 5.2, 1 / 60);
    camera.lookAt(camera.position.x, -0.85, 0);
  });
  return null;
}

function LoadingScreen() {
  return (
    <div className="loading-screen" role="status">
      <span className="loading-mark">CV</span>
      <span>Preparing the journey…</span>
    </div>
  );
}

function GameHUD({ section, rideState, trainNearby, inputRef }) {
  const press = (key) => (event) => {
    event.preventDefault();
    inputRef.current[key] = true;
  };
  const release = (key) => (event) => {
    event.preventDefault();
    inputRef.current[key] = false;
  };

  const jumpPress = (event) => {
    event.preventDefault();
    inputRef.current.jump = true;
    inputRef.current.jumpHeld = true;
  };

  const jumpRelease = (event) => {
    event.preventDefault();
    inputRef.current.jumpHeld = false;
  };

  const status = rideState === "arrived"
    ? "Journey complete"
    : rideState === "riding"
      ? "On the move"
      : rideState === "boarding"
        ? "All aboard"
        : section.id === "journey"
          ? "Board the train"
          : "Explore the CV";

  return (
    <div className="game-ui">
      <header className="hud-top">
        <div className="brand-lockup">
          <span className="brand-icon">CV</span>
          <div><strong>My Universe</strong><span>Interactive résumé</span></div>
        </div>
        <div className={`status-pill status-${rideState}`}><i />{status}</div>
      </header>

      <nav className="journey-nav" aria-label="CV journey progress">
        {CV_SECTIONS.map((item, index) => {
          const activeIndex = CV_SECTIONS.findIndex((entry) => entry.id === section.id);
          const state = index === activeIndex ? "active" : index < activeIndex ? "visited" : "";
          return <span key={item.id} className={state}><i />{item.label}</span>;
        })}
      </nav>

      <div className="context-card" aria-live="polite">
        <span className="context-eyebrow">{rideState === "arrived" ? "Journey complete" : "Now exploring"}</span>
        <strong>{rideState === "arrived" ? "Thanks for visiting" : section.label}</strong>
        <small>{rideState === "arrived" ? "You reached the end of this interactive CV." : rideState === "riding" ? "Sit back — the train is carrying you forward." : "Move right to continue your story."}</small>
      </div>

      {rideState === "exploring" && (
        <div className="desktop-help">
          <span><kbd>A</kbd><kbd>D</kbd> Move</span>
          <span><kbd>Shift</kbd> Run</span>
          <span><kbd>Space</kbd> Jump</span>
          <span><kbd>E</kbd> Interact</span>
        </div>
      )}

      {trainNearby && rideState === "exploring" && (
        <button className="board-prompt" onClick={() => { inputRef.current.interact = true; }}>
          <span>Next chapter</span><strong>Press E to board</strong>
        </button>
      )}

      {rideState === "exploring" && (
        <div className="touch-controls" aria-label="Touch controls">
          <div>
            <button aria-label="Move left" onPointerDown={press("left")} onPointerUp={release("left")} onPointerCancel={release("left")}>←</button>
            <button aria-label="Move right" onPointerDown={press("right")} onPointerUp={release("right")} onPointerCancel={release("right")}>→</button>
          </div>
          <div>
            <button className="run-control" aria-label="Run" onPointerDown={press("run")} onPointerUp={release("run")} onPointerCancel={release("run")}>RUN</button>
            <button aria-label="Jump" onPointerDown={jumpPress} onPointerUp={jumpRelease} onPointerCancel={jumpRelease}>↑</button>
          </div>
        </div>
      )}
    </div>
  );
}

function GameCanvas() {
  const playerRef = useRef(null);
  const trainRef = useRef(null);
  const inputRef = useRef({
    left: false,
    right: false,
    run: false,
    jump: false,
    jumpHeld: false,
    interact: false,
  });
  const [loaded, setLoaded] = useState(false);
  const [playerX, setPlayerX] = useState(-8);
  const [trainNearby, setTrainNearby] = useState(false);
  const [rideState, setRideState] = useState("exploring");
  const section = useMemo(() => getActiveSection(playerX), [playerX]);

  return (
    <section className="game-shell" aria-label="Interactive CV game">
      {!loaded && <LoadingScreen />}
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [-15, 1.25, 14], fov: 48 }}
        onCreated={() => setLoaded(true)}
      >
        <color attach="background" args={["#078bc3"]} />
        <fog attach="fog" args={["#078bc3", 25, 46]} />
        <ambientLight intensity={1.15} />
        <directionalLight position={[5, 8, 6]} intensity={1.45} castShadow />
        <Suspense fallback={null}>
          <World
            trainRef={trainRef}
            rideState={rideState}
            onRideStart={() => setRideState("riding")}
            onRideComplete={() => setRideState("arrived")}
          />
          <Player
            ref={playerRef}
            inputRef={inputRef}
            trainRef={trainRef}
            rideState={rideState}
            onPositionChange={setPlayerX}
            onTrainNearby={setTrainNearby}
            onBoardTrain={() => setRideState("boarding")}
          />
        </Suspense>
        <CameraFollow playerRef={playerRef} />
      </Canvas>
      <GameHUD section={section} rideState={rideState} trainNearby={trainNearby} inputRef={inputRef} />
    </section>
  );
}

export default GameCanvas;
