import { useMemo } from "react";
import { GROUND_Y, WORLD_LIMITS } from "./worldConfig";

const WIDTH = WORLD_LIMITS.maxX - WORLD_LIMITS.minX + 12;
const CENTER_X = (WORLD_LIMITS.maxX + WORLD_LIMITS.minX) / 2;

function Ground() {
  const details = useMemo(
    () => Array.from({ length: 170 }, (_, index) => {
      const x = WORLD_LIMITS.minX - 4 + (index / 169) * WIDTH;
      const offset = Math.sin(index * 2.13) * 0.11;
      return { x, y: GROUND_Y - 0.62 - (index % 5) * 0.31, offset };
    }),
    []
  );

  return (
    <group>
      <mesh position={[CENTER_X, GROUND_Y - 2.5, 0.25]} receiveShadow>
        <boxGeometry args={[WIDTH, 5, 0.35]} />
        <meshStandardMaterial color="#7b3f18" roughness={0.95} />
      </mesh>
      <mesh position={[CENTER_X, GROUND_Y - 0.13, 0.46]} receiveShadow>
        <boxGeometry args={[WIDTH, 0.26, 0.42]} />
        <meshStandardMaterial color="#58bd35" roughness={0.8} />
      </mesh>
      <mesh position={[CENTER_X, GROUND_Y - 0.025, 0.5]} receiveShadow>
        <boxGeometry args={[WIDTH, 0.07, 0.46]} />
        <meshStandardMaterial color="#a2ee58" roughness={0.65} />
      </mesh>
      {details.map(({ x, y, offset }, index) => (
        <mesh key={index} position={[x, y, 0.48]}>
          <boxGeometry args={[0.12 + Math.abs(offset), 0.08, 0.03]} />
          <meshStandardMaterial color={index % 3 === 0 ? "#a85d24" : "#4f2812"} roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

export default Ground;
