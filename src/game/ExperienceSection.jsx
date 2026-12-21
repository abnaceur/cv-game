import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { TRAIN_CONFIG } from "./worldConfig";

const ASSETS = {
  title: "/experience/experience_title.png",
  station: "/experience/full_station.png",
  train: "/experience/full_train.png",
  platform: "/experience/platform_edge.png",
  railTracks: "/experience/rail_tracks.png",
  cloudSmall: "/experience/cloud_small.png",
  cloudLarge: "/experience/cloud_large.png",
  sparkle: "/experience/sparkle_fx.png",
  welcomeBoard: "/experience/welcome_board.png",
};

function ImagePlane({ texture, position, size, opacity = 1 }) {
  return (
    <mesh position={position}>
      <planeGeometry args={size} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={opacity}
        alphaTest={0.04}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}

function MovingTrain({ texture, trainRef, rideState, onRideStart, onRideComplete }) {
  const departureDelay = useRef(0);
  const started = useRef(false);
  const completed = useRef(false);

  useFrame((_, delta) => {
    if (!trainRef.current || rideState === "exploring" || rideState === "arrived") return;
    departureDelay.current += delta;
    if (departureDelay.current < 0.55) return;

    if (!started.current) {
      started.current = true;
      onRideStart();
    }

    const destination = TRAIN_CONFIG.startX + TRAIN_CONFIG.travelDistance;
    trainRef.current.position.x = Math.min(
      destination,
      trainRef.current.position.x + TRAIN_CONFIG.speed * delta
    );

    if (trainRef.current.position.x >= destination && !completed.current) {
      completed.current = true;
      onRideComplete();
    }
  });

  return (
    <group ref={trainRef} position={[TRAIN_CONFIG.startX, -2.2, 0.45]}>
      <ImagePlane texture={texture} position={[0, 0, 0]} size={[15.5, 10.35]} />
    </group>
  );
}

function ExperienceSection({ trainRef, rideState, onRideStart, onRideComplete }) {
  const paths = useMemo(() => Object.values(ASSETS), []);
  const textures = useTexture(paths);
  const textureMap = useMemo(
    () => Object.fromEntries(Object.keys(ASSETS).map((key, i) => [key, textures[i]])),
    [textures]
  );

  useEffect(() => {
    Object.values(textureMap).forEach((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.magFilter = THREE.NearestFilter;
      texture.minFilter = THREE.LinearFilter;
      texture.generateMipmaps = false;
      texture.needsUpdate = true;
    });
  }, [textureMap]);

  return (
    <group>
      <ImagePlane texture={textureMap.cloudLarge} position={[29, 3.7, -7.1]} size={[6.4, 4.2]} opacity={0.72} />
      <ImagePlane texture={textureMap.cloudSmall} position={[40, 4.4, -7]} size={[3.7, 2.5]} opacity={0.75} />
      <ImagePlane texture={textureMap.title} position={[34, 3.25, -0.05]} size={[7.2, 4.8]} />
      <ImagePlane texture={textureMap.station} position={[34, -2.45, 0.15]} size={[19, 12.67]} />

      <ImagePlane texture={textureMap.railTracks} position={[62, -5.2, 0.06]} size={[38, 5.1]} />
      <ImagePlane texture={textureMap.railTracks} position={[91, -5.2, 0.06]} size={[38, 5.1]} />
      {[50, 61.5, 73, 84.5, 96].map((x) => (
        <ImagePlane
          key={x}
          texture={textureMap.platform}
          position={[x, -5.18, 0.12]}
          size={[14.5, 9.67]}
        />
      ))}

      <MovingTrain
        texture={textureMap.train}
        trainRef={trainRef}
        rideState={rideState}
        onRideStart={onRideStart}
        onRideComplete={onRideComplete}
      />

      <ImagePlane texture={textureMap.sparkle} position={[49.8, -1.2, 0.52]} size={[2.2, 1.5]} opacity={rideState === "exploring" ? 0.85 : 0} />
      <ImagePlane texture={textureMap.welcomeBoard} position={[99, 1.6, 0.05]} size={[7, 4.67]} />
    </group>
  );
}

export default ExperienceSection;
