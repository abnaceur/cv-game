import { useEffect, useMemo } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

const WELCOME_ASSETS = {
  title: "/welcome/title.png",
  subtitle: "/welcome/subtitle.png",
  controlsPanel: "/welcome/controls-panel.png",
  letsGoSign: "/welcome/lets-go-sign.png",
};

function WelcomeImage({
  texture,
  position = [0, 0, 0],
  size = [4, 2],
}) {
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

function WelcomeSection() {
  const texturePaths = useMemo(
    () => [
      WELCOME_ASSETS.title,
      WELCOME_ASSETS.subtitle,
      WELCOME_ASSETS.controlsPanel,
      WELCOME_ASSETS.letsGoSign,
    ],
    []
  );

  const textures = useTexture(texturePaths);

  useEffect(() => {
    textures.forEach((texture) => {
      if (!texture) return;

      texture.colorSpace = THREE.SRGBColorSpace;
      texture.magFilter = THREE.NearestFilter;
      texture.minFilter = THREE.LinearFilter;
      texture.generateMipmaps = false;
      texture.needsUpdate = true;
    });
  }, [textures]);

  const [title, , controlsPanel, letsGoSign] = textures;

  return (
    <group position={[-7.5, 1.4, -1]}>
      <WelcomeImage
        texture={title}
        position={[0, 0.2, 0]}
        size={[8.5, 6]}
      />

      {/* <WelcomeImage
        texture={subtitle}
        position={[0, 1.35, 0.02]}
        size={[6.9, 0.85]}
      /> */}

      <WelcomeImage
        texture={controlsPanel}
        position={[0, -3, 0]}
        size={[7.2, 3.1]}
      />

      <WelcomeImage
        texture={letsGoSign}
        position={[5.1, -6.1, 0.06]}
        size={[2.6, 1.5]}
      />
    </group>
  );
}

export default WelcomeSection;
