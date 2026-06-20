import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function Particles() {
  const meshRef = useRef<THREE.Points>(null);
  const count = 1500;

  const [positions, colors] = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#10b981'),
      new THREE.Color('#06b6d4'),
      new THREE.Color('#22d3ee'),
      new THREE.Color('#14b8a6'),
      new THREE.Color('#34d399'),
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 30;
      positions[i3 + 1] = (Math.random() - 0.5) * 30;
      positions[i3 + 2] = (Math.random() - 0.5) * 15;

      const color = palette[Math.floor(Math.random() * palette.length)];
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    return [positions, colors];
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime * 0.1;
    meshRef.current.rotation.y = time * 0.15;
    meshRef.current.rotation.x = Math.sin(time * 0.2) * 0.05;

    const posArr = meshRef.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      posArr[i3 + 1] += Math.sin(time * 2 + i * 0.01) * 0.002;
    }
    meshRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        vertexColors
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// DNA Double Helix
function DNAHelix() {
  const groupRef = useRef<THREE.Group>(null);
  const sphereCount = 40;

  const helixData = useMemo(() => {
    const data = [];
    for (let i = 0; i < sphereCount; i++) {
      const t = (i / sphereCount) * Math.PI * 4;
      const y = (i / sphereCount) * 10 - 5;
      data.push({
        pos1: [Math.cos(t) * 1.2, y, Math.sin(t) * 1.2] as [number, number, number],
        pos2: [Math.cos(t + Math.PI) * 1.2, y, Math.sin(t + Math.PI) * 1.2] as [number, number, number],
        showBar: i % 3 === 0,
      });
    }
    return data;
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y = t * 0.3;
    groupRef.current.position.y = Math.sin(t * 0.4) * 0.5;
  });

  return (
    <group ref={groupRef} position={[-6, 0, -5]}>
      {helixData.map((d, i) => (
        <group key={i}>
          <mesh position={d.pos1}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshBasicMaterial color="#10b981" transparent opacity={0.4} />
          </mesh>
          <mesh position={d.pos2}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshBasicMaterial color="#06b6d4" transparent opacity={0.4} />
          </mesh>
          {d.showBar && (
            <mesh position={[
              (d.pos1[0] + d.pos2[0]) / 2,
              (d.pos1[1] + d.pos2[1]) / 2,
              (d.pos1[2] + d.pos2[2]) / 2,
            ]}>
              <boxGeometry args={[2.4, 0.02, 0.02]} />
              <meshBasicMaterial color="#22d3ee" transparent opacity={0.15} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

// Floating molecular structures
function Molecule({ position }: { position: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const speed = 0.3 + Math.random() * 0.3;

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime * speed;
    groupRef.current.rotation.x = t;
    groupRef.current.rotation.z = t * 0.7;
    groupRef.current.position.y = position[1] + Math.sin(t) * 0.5;
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Central atom */}
      <mesh>
        <sphereGeometry args={[0.15, 12, 12]} />
        <meshBasicMaterial color="#10b981" transparent opacity={0.2} wireframe />
      </mesh>
      {/* Bonds and atoms */}
      {[0, 1, 2, 3].map((i) => {
        const angle = (i / 4) * Math.PI * 2;
        const bx = Math.cos(angle) * 0.6;
        const bz = Math.sin(angle) * 0.6;
        return (
          <group key={i}>
            <mesh position={[bx, 0, bz]}>
              <sphereGeometry args={[0.08, 8, 8]} />
              <meshBasicMaterial color="#06b6d4" transparent opacity={0.25} />
            </mesh>
            <mesh position={[bx / 2, 0, bz / 2]} rotation={[0, -angle, 0]}>
              <boxGeometry args={[0.6, 0.015, 0.015]} />
              <meshBasicMaterial color="#14b8a6" transparent opacity={0.15} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// Cell-like sphere
function Cell({ position, size }: { position: [number, number, number]; size: number }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime * 0.2;
    meshRef.current.rotation.x = t;
    meshRef.current.rotation.y = t * 0.6;
    meshRef.current.position.y = position[1] + Math.sin(t + position[0]) * 0.3;
  });

  return (
    <mesh ref={meshRef} position={position}>
      <icosahedronGeometry args={[size, 1]} />
      <meshBasicMaterial color="#10b981" wireframe transparent opacity={0.07} />
    </mesh>
  );
}

export default function ParticleBackground() {
  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.3} />
        <Particles />
        <DNAHelix />
        <Molecule position={[5, 2, -3]} />
        <Molecule position={[-3, -3, -4]} />
        <Molecule position={[6, -2, -5]} />
        <Cell position={[4, 1, -6]} size={1.5} />
        <Cell position={[-5, 3, -7]} size={2} />
        <Cell position={[0, -4, -8]} size={1.8} />
      </Canvas>
    </div>
  );
}
