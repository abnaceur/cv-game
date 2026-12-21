import { Text } from "@react-three/drei";

const zones = [
  {
    title: "WELCOME",
    subtitle: "Start your journey",
    position: [-15, -1.75, 0],
    color: "#facc15",
  },
  {
    title: "ABOUT",
    subtitle: "Who I am",
    position: [-8, -1.75, 0],
    color: "#38bdf8",
  },
  {
    title: "EXPERIENCE",
    subtitle: "Leadership & delivery",
    position: [0, -1.75, 0],
    color: "#a78bfa",
  },
  {
    title: "SKILLS",
    subtitle: "AI, Cloud, DevOps",
    position: [7, -1.75, 0],
    color: "#34d399",
  },
  {
    title: "PROJECTS",
    subtitle: "Platforms & products",
    position: [14, -1.75, 0],
    color: "#fb7185",
  },
  {
    title: "CONTACT",
    subtitle: "Let's connect",
    position: [19, -1.75, 0],
    color: "#f97316",
  },
];

function ZoneSign({ title, subtitle, position, color }) {
  return (
    <group position={position}>
      <mesh position={[0, -0.55, -0.15]} castShadow>
        <boxGeometry args={[0.12, 1.3, 0.12]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>

      <mesh position={[0, 0.25, -0.15]} castShadow>
        <boxGeometry args={[2.6, 0.95, 0.18]} />
        <meshStandardMaterial color={color} />
      </mesh>

      <Text
        position={[0, 0.45, -0.02]}
        fontSize={0.23}
        color="#111827"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.015}
        outlineColor="#ffffff"
      >
        {title}
      </Text>

      <Text
        position={[0, 0.13, -0.02]}
        fontSize={0.12}
        color="#111827"
        anchorX="center"
        anchorY="middle"
      >
        {subtitle}
      </Text>
    </group>
  );
}

function CVZones() {
  return (
    <>
      {zones.map((zone) => (
        <ZoneSign key={zone.title} {...zone} />
      ))}
    </>
  );
}

export default CVZones;