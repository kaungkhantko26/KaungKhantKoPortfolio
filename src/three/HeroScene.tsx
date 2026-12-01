import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import { useRef } from 'react';
import type { Group } from 'three';

const toys = [
  { pos: [-5.2, 2.2, -1], color: '#F6C445', geo: 'ico', s: 0.7 },
  { pos: [5.4, -2.2, -1], color: '#B4231B', geo: 'torus', s: 0.6 },
  { pos: [-4.6, -2.4, 0], color: '#ff9ec4', geo: 'box', s: 0.55 },
  { pos: [4.6, 2.6, -2], color: '#b8e35a', geo: 'octa', s: 0.6 },
  { pos: [0.5, 3.1, -3], color: '#ffffff', geo: 'box', s: 0.35 },
] as const;

function Toy({ t }: { t: (typeof toys)[number] }) {
  const ref = useRef<Group>(null);
  useFrame((_, dt) => { if (ref.current) { ref.current.rotation.x += dt * 0.5; ref.current.rotation.y += dt * 0.7; } });
  return (
    <Float speed={1.6} floatIntensity={1.4}>
      <group position={[t.pos[0], t.pos[1], t.pos[2]]} scale={t.s}>
        <group ref={ref}>
          <mesh>
            {t.geo === 'ico' && <icosahedronGeometry args={[1, 0]} />}
            {t.geo === 'torus' && <torusGeometry args={[1, 0.38, 12, 24]} />}
            {t.geo === 'box' && <boxGeometry args={[1.4, 1.4, 1.4]} />}
            {t.geo === 'octa' && <octahedronGeometry args={[1.1, 0]} />}
            <meshStandardMaterial color={t.color} flatShading roughness={0.7} />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

function Scene() {
  const g = useRef<Group>(null);
  useFrame((state, dt) => {
    if (!g.current) return;
    g.current.position.x += (state.pointer.x * 0.5 - g.current.position.x) * Math.min(1, dt * 2);
    g.current.position.y += (state.pointer.y * 0.3 - g.current.position.y) * Math.min(1, dt * 2);
  });
  return <group ref={g}>{toys.map((t, i) => <Toy key={i} t={t} />)}</group>;
}

export default function HeroScene() {
  return (
    <Canvas camera={{ position: [0, 0, 8], fov: 40 }} dpr={[1, 1.6]} gl={{ alpha: true, antialias: true }} eventSource={document.body} eventPrefix="client" style={{ pointerEvents: 'none' }}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 5]} intensity={1.8} />
      <Scene />
    </Canvas>
  );
}
