function BusinessCharacter({
  leftArmRef,
  rightArmRef,
  leftLegRef,
  rightLegRef,
}) {
  const skin = "#f2b16d";
  const hair = "#1f1712";
  const beard = "#2b1b12";
  const shirt = "#f8fafc";
  const vest = "#7b7f84";
  const vestDark = "#5f6368";
  const pants = "#1f2937";
  const shoes = "#6b3f1d";
  const black = "#111827";

  return (
    <group scale={[1, 1, 1]}>
      {/* ================= HEAD / FACE ================= */}

      {/* Head */}
      <mesh position={[0, 1.62, 0]} scale={[0.9, 1.05, 0.85]} castShadow>
        <sphereGeometry args={[0.42, 48, 48]} />
        <meshStandardMaterial color={skin} roughness={0.65} />
      </mesh>

      {/* Ears */}
      <mesh position={[-0.39, 1.6, 0.02]} scale={[0.55, 0.8, 0.35]} castShadow>
        <sphereGeometry args={[0.12, 24, 24]} />
        <meshStandardMaterial color={skin} roughness={0.65} />
      </mesh>

      <mesh position={[0.39, 1.6, 0.02]} scale={[0.55, 0.8, 0.35]} castShadow>
        <sphereGeometry args={[0.12, 24, 24]} />
        <meshStandardMaterial color={skin} roughness={0.65} />
      </mesh>

      {/* Back hair */}
      <mesh position={[0, 1.83, -0.08]} scale={[1.05, 0.9, 0.82]} castShadow>
        <sphereGeometry args={[0.43, 48, 48]} />
        <meshStandardMaterial color={hair} roughness={0.9} />
      </mesh>

      {/* Top hair */}
      <mesh position={[0, 1.98, 0.03]} scale={[1.05, 0.55, 0.78]} castShadow>
        <sphereGeometry args={[0.36, 48, 48]} />
        <meshStandardMaterial color={hair} roughness={0.9} />
      </mesh>

      {/* Front hair */}
      <mesh position={[-0.08, 1.95, 0.29]} rotation={[0, 0, -0.15]} castShadow>
        <boxGeometry args={[0.48, 0.13, 0.12]} />
        <meshStandardMaterial color="#21160f" roughness={0.9} />
      </mesh>

      {/* Hair curls */}
      {[-0.22, -0.08, 0.06, 0.2].map((x, index) => (
        <mesh
          key={index}
          position={[x, 2.02 + Math.sin(index) * 0.025, 0.24]}
          scale={[1, 0.75, 0.8]}
          castShadow
        >
          <sphereGeometry args={[0.08, 24, 24]} />
          <meshStandardMaterial color="#2a1d14" roughness={0.9} />
        </mesh>
      ))}

      {/* Beard */}
      <mesh position={[0, 1.43, 0.31]} scale={[1.05, 0.55, 0.28]} castShadow>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial color={beard} roughness={0.9} />
      </mesh>

      <mesh position={[-0.27, 1.52, 0.23]} scale={[0.38, 0.75, 0.25]} castShadow>
        <sphereGeometry args={[0.18, 32, 32]} />
        <meshStandardMaterial color={beard} roughness={0.9} />
      </mesh>

      <mesh position={[0.27, 1.52, 0.23]} scale={[0.38, 0.75, 0.25]} castShadow>
        <sphereGeometry args={[0.18, 32, 32]} />
        <meshStandardMaterial color={beard} roughness={0.9} />
      </mesh>

      {/* Mustache */}
      <mesh position={[-0.09, 1.5, 0.39]} rotation={[0, 0, -0.08]} castShadow>
        <capsuleGeometry args={[0.035, 0.16, 8, 16]} />
        <meshStandardMaterial color={beard} roughness={0.9} />
      </mesh>

      <mesh position={[0.09, 1.5, 0.39]} rotation={[0, 0, 0.08]} castShadow>
        <capsuleGeometry args={[0.035, 0.16, 8, 16]} />
        <meshStandardMaterial color={beard} roughness={0.9} />
      </mesh>

      {/* Smile */}
      <mesh position={[0, 1.46, 0.43]} castShadow>
        <boxGeometry args={[0.24, 0.045, 0.025]} />
        <meshStandardMaterial color="#ffffff" roughness={0.35} />
      </mesh>

      {/* Eyebrows */}
      <mesh position={[-0.14, 1.72, 0.39]} rotation={[0, 0, 0.08]} castShadow>
        <boxGeometry args={[0.18, 0.04, 0.025]} />
        <meshStandardMaterial color={black} roughness={0.85} />
      </mesh>

      <mesh position={[0.14, 1.72, 0.39]} rotation={[0, 0, -0.08]} castShadow>
        <boxGeometry args={[0.18, 0.04, 0.025]} />
        <meshStandardMaterial color={black} roughness={0.85} />
      </mesh>

      {/* Eyes */}
      <mesh position={[-0.13, 1.64, 0.42]}>
        <sphereGeometry args={[0.047, 20, 20]} />
        <meshStandardMaterial color={black} />
      </mesh>

      <mesh position={[0.13, 1.64, 0.42]}>
        <sphereGeometry args={[0.047, 20, 20]} />
        <meshStandardMaterial color={black} />
      </mesh>

      {/* ================= BLACK ACADEMIC GLASSES ================= */}

      {/* Left lens */}
      <mesh position={[-0.13, 1.64, 0.465]}>
        <torusGeometry args={[0.105, 0.012, 16, 48]} />
        <meshStandardMaterial color={black} roughness={0.25} metalness={0.35} />
      </mesh>

      {/* Right lens */}
      <mesh position={[0.13, 1.64, 0.465]}>
        <torusGeometry args={[0.105, 0.012, 16, 48]} />
        <meshStandardMaterial color={black} roughness={0.25} metalness={0.35} />
      </mesh>

      {/* Glasses bridge */}
      <mesh position={[0, 1.64, 0.465]}>
        <boxGeometry args={[0.08, 0.018, 0.018]} />
        <meshStandardMaterial color={black} roughness={0.25} metalness={0.35} />
      </mesh>

      {/* Left temple arm */}
      <mesh position={[-0.265, 1.64, 0.4]} rotation={[0, -0.55, 0]}>
        <boxGeometry args={[0.16, 0.015, 0.015]} />
        <meshStandardMaterial color={black} roughness={0.25} metalness={0.35} />
      </mesh>

      {/* Right temple arm */}
      <mesh position={[0.265, 1.64, 0.4]} rotation={[0, 0.55, 0]}>
        <boxGeometry args={[0.16, 0.015, 0.015]} />
        <meshStandardMaterial color={black} roughness={0.25} metalness={0.35} />
      </mesh>

      {/* ================= BODY / OUTFIT ================= */}

      {/* Neck */}
      <mesh position={[0, 1.27, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.16, 0.24, 32]} />
        <meshStandardMaterial color={skin} roughness={0.65} />
      </mesh>

      {/* White shirt */}
      <mesh position={[0, 0.86, 0]} scale={[1.02, 1.12, 0.72]} castShadow>
        <capsuleGeometry args={[0.38, 0.72, 12, 32]} />
        <meshStandardMaterial color={shirt} roughness={0.7} />
      </mesh>

      {/* Grey vest */}
      <mesh position={[0, 0.86, 0.08]} scale={[0.94, 1.08, 0.55]} castShadow>
        <capsuleGeometry args={[0.35, 0.68, 12, 32]} />
        <meshStandardMaterial color={vest} roughness={0.85} />
      </mesh>

      {/* Vest side panels */}
      <mesh position={[-0.29, 0.86, 0.18]} rotation={[0, 0, -0.08]} castShadow>
        <boxGeometry args={[0.08, 0.82, 0.08]} />
        <meshStandardMaterial color={vestDark} roughness={0.9} />
      </mesh>

      <mesh position={[0.29, 0.86, 0.18]} rotation={[0, 0, 0.08]} castShadow>
        <boxGeometry args={[0.08, 0.82, 0.08]} />
        <meshStandardMaterial color={vestDark} roughness={0.9} />
      </mesh>

      {/* Collar */}
      <mesh position={[-0.18, 1.27, 0.32]} rotation={[0, 0, -0.52]} castShadow>
        <boxGeometry args={[0.28, 0.11, 0.05]} />
        <meshStandardMaterial color="#ffffff" roughness={0.45} />
      </mesh>

      <mesh position={[0.18, 1.27, 0.32]} rotation={[0, 0, 0.52]} castShadow>
        <boxGeometry args={[0.28, 0.11, 0.05]} />
        <meshStandardMaterial color="#ffffff" roughness={0.45} />
      </mesh>

      {/* Vest buttons */}
      {[1.08, 0.88, 0.68].map((y) => (
        <mesh key={y} position={[0, y, 0.39]} castShadow>
          <sphereGeometry args={[0.035, 16, 16]} />
          <meshStandardMaterial color={black} />
        </mesh>
      ))}

      {/* Belt */}
      <mesh position={[0, 0.36, 0.05]} castShadow>
        <boxGeometry args={[0.78, 0.11, 0.48]} />
        <meshStandardMaterial color="#5b341d" roughness={0.8} />
      </mesh>

      {/* Belt buckle */}
      <mesh position={[0, 0.36, 0.33]} castShadow>
        <boxGeometry args={[0.17, 0.1, 0.04]} />
        <meshStandardMaterial color="#d97706" metalness={0.4} roughness={0.35} />
      </mesh>

      {/* ================= ARMS / HANDS ================= */}

      {/* Left arm */}
      <group ref={leftArmRef} position={[-0.48, 1.05, 0]} rotation={[0, 0, -0.28]}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <capsuleGeometry args={[0.095, 0.55, 8, 24]} />
          <meshStandardMaterial color={shirt} roughness={0.7} />
        </mesh>

        <mesh position={[0, -0.53, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.1, 8, 24]} />
          <meshStandardMaterial color="#e5e7eb" roughness={0.65} />
        </mesh>

        <mesh position={[0, -0.68, 0.02]} scale={[1.1, 0.9, 0.8]} castShadow>
          <sphereGeometry args={[0.13, 24, 24]} />
          <meshStandardMaterial color={skin} roughness={0.65} />
        </mesh>
      </group>

      {/* Right arm */}
      <group ref={rightArmRef} position={[0.48, 1.05, 0]} rotation={[0, 0, 0.28]}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <capsuleGeometry args={[0.095, 0.55, 8, 24]} />
          <meshStandardMaterial color={shirt} roughness={0.7} />
        </mesh>

        <mesh position={[0, -0.53, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.1, 8, 24]} />
          <meshStandardMaterial color="#e5e7eb" roughness={0.65} />
        </mesh>

        <mesh position={[0, -0.68, 0.02]} scale={[1.1, 0.9, 0.8]} castShadow>
          <sphereGeometry args={[0.13, 24, 24]} />
          <meshStandardMaterial color={skin} roughness={0.65} />
        </mesh>
      </group>

      {/* ================= LEGS / FEET ================= */}

      {/* Left leg */}
      <group ref={leftLegRef} position={[-0.2, -0.02, 0]}>
        <mesh position={[0, 0, 0]} scale={[0.9, 1, 0.9]} castShadow>
          <capsuleGeometry args={[0.13, 0.58, 8, 24]} />
          <meshStandardMaterial color={pants} roughness={0.82} />
        </mesh>

        <mesh position={[0, -0.43, 0.12]} scale={[1.2, 0.55, 1.55]} castShadow>
          <sphereGeometry args={[0.18, 24, 24]} />
          <meshStandardMaterial color={shoes} roughness={0.75} />
        </mesh>
      </group>

      {/* Right leg */}
      <group ref={rightLegRef} position={[0.2, -0.02, 0]}>
        <mesh position={[0, 0, 0]} scale={[0.9, 1, 0.9]} castShadow>
          <capsuleGeometry args={[0.13, 0.58, 8, 24]} />
          <meshStandardMaterial color={pants} roughness={0.82} />
        </mesh>

        <mesh position={[0, -0.43, 0.12]} scale={[1.2, 0.55, 1.55]} castShadow>
          <sphereGeometry args={[0.18, 24, 24]} />
          <meshStandardMaterial color={shoes} roughness={0.75} />
        </mesh>
      </group>
    </group>
  );
}

export default BusinessCharacter;