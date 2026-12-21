import { useEffect, useMemo } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

const BACKGROUND_ASSETS = {
  cloudsLeft: "/background/clouds-left.png",
  cloudsRight: "/background/clouds-right.png",
  mountainsLeft: "/background/mountains-left.png",
  mountainsRight: "/background/mountains-right.png",
  treeLeft: "/background/tree-left.png",
  bushesLeft: "/background/bushes-left.png",
  signRight: "/background/sign-right.png",
  rocksRight: "/background/rocks-right.png",
};

const BACKGROUND_ITEMS = [
  {
    key: "cloudsLeft",
    position: [-16.5, 3.05, 0],
    size: [5, 4],
  },
  {
    key: "cloudsRight",
    position: [14.5, 3.1, -9],
    size: [10, 8],
  },
  {
    key: "mountainsLeft",
    position: [-11.8, -0.7, -8],
    size: [30, 26],
  },
  {
    key: "mountainsRight",
    position: [21.5, -0.9, -8],
    size: [30, 26],
  },
  // {
  //   key: "treeLeft",
  //   position: [-18.2, -1.45, -5],
  //   size: [3.5, 4.1],
  // },
  // {
  //   key: "bushesLeft",
  //   position: [-15.9, -2.55, -4.8],
  //   size: [4.3, 1.25],
  // },
  // {
  //   key: "signRight",
  //   position: [14.8, -1.85, -5],
  //   size: [3.4, 2.35],
  // },
  // {
  //   key: "rocksRight",
  //   position: [17.6, -2.55, -4.8],
  //   size: [2.6, 1.25],
  // },
];

function BackgroundImage({ texture, position, size }) {
  return (
    <mesh position={position}>
      <planeGeometry args={size} />
      <meshBasicMaterial
        map={texture}
        transparent
        alphaTest={0.01}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}

function BackgroundDecorations() {
  const texturePaths = useMemo(
    () => Object.values(BACKGROUND_ASSETS),
    []
  );

  const textures = useTexture(texturePaths);

  const textureMap = useMemo(
    () => ({
      cloudsLeft: textures[0],
      cloudsRight: textures[1],
      mountainsLeft: textures[2],
      mountainsRight: textures[3],
      treeLeft: textures[4],
      bushesLeft: textures[5],
      signRight: textures[6],
      rocksRight: textures[7],
    }),
    [textures]
  );

  useEffect(() => {
    Object.values(textureMap).forEach((texture) => {
      if (!texture) return;

      texture.colorSpace = THREE.SRGBColorSpace;
      texture.magFilter = THREE.NearestFilter;
      texture.minFilter = THREE.LinearFilter;
      texture.generateMipmaps = false;
      texture.needsUpdate = true;
    });
  }, [textureMap]);

  return (
    <group>
      {BACKGROUND_ITEMS.map((item) => (
        <BackgroundImage
          key={item.key}
          texture={textureMap[item.key]}
          position={item.position}
          size={item.size}
        />
      ))}
    </group>
  );
}

export default BackgroundDecorations;