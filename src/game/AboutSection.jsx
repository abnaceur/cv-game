import { useEffect, useMemo } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

const ABOUT_ASSETS = {
  title: "/about/title_about_me.png",
  professionalSummary: "/about/professional_summary_card.png",
  founderBuilder: "/about/founder_builder_card.png",
};

function AboutImage({ texture, position = [0, 0, 0], size = [4, 2] }) {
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

function AboutSection() {
  const texturePaths = useMemo(
    () => [
      ABOUT_ASSETS.title,
      ABOUT_ASSETS.professionalSummary,
      ABOUT_ASSETS.founderBuilder,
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

  const [title, professionalSummary, founderBuilder] = textures;

  return (
    <group position={[12, 1.15, -1]}>
      <AboutImage
        texture={title}
        position={[0, 2.2, 0]}
        size={[9, 5]}
      />

      <AboutImage
        texture={professionalSummary}
        position={[0, -0.7, 0.02]}
        size={[9, 5]}
      />

      <AboutImage
        texture={founderBuilder}
        position={[0, -4.3, 0.02]}
        size={[9, 5]}
      />
    </group>
  );
}

export default AboutSection;