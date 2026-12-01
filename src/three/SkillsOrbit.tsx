import { Canvas, useFrame } from '@react-three/fiber';
import { Billboard, Float, Html, OrbitControls, RoundedBox } from '@react-three/drei';
import { useRef, useState } from 'react';
import type { Group } from 'three';
import { tools } from '../data/skills';

function Node({ tool, angle, radius }: { tool: (typeof tools)[number]; angle: number; radius: number }) {
  const [hover, setHover] = useState(false);
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    if (!ref.current) return;
    const s = hover ? 1.25 : 1;
    ref.current.scale.setScalar(ref.current.scale.x + (s - ref.current.scale.x) * Math.min(1, dt * 8));
  });
  return (
    <group position={[Math.cos(angle) * radius, Math.sin(angle * 2) * 0.35, Math.sin(angle) * radius]}>
      <Float speed={2} floatIntensity={1.2} rotationIntensity={0.5}>
        <Billboard><group ref={ref} onPointerOver={() => setHover(true)} onPointerOut={() => setHover(false)}>
          <RoundedBox args={[1, 1, 0.3]} radius={0.16} smoothness={4}>
            <meshStandardMaterial color={tool.color} roughness={0.35} metalness={0.15} />
          </RoundedBox>
          <Html center transform distanceFactor={4.2} position={[0, 0, 0.18]} style={{ pointerEvents: 'none' }}>
            <span style={{ color: tool.ink, font: '700 34px "Space Grotesk",sans-serif' }}>{tool.mark}</span>
          </Html>
          <Html center distanceFactor={8} position={[0, -0.85, 0]} style={{ pointerEvents: 'none' }}>
            <span className="orbit-label">{tool.name}</span>
          </Html>
        </group></Billboard>
      </Float>
    </group>
  );
}

function Ring() {
  const g = useRef<Group>(null);
  useFrame((_, dt) => { if (g.current) g.current.rotation.y += dt * 0.18; });
  return (
    <group ref={g} rotation={[0.25, 0, 0]}>
      {tools.map((t, i) => <Node key={t.name} tool={t} angle={(i / tools.length) * Math.PI * 2} radius={3} />)}
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[3, 0.01, 8, 200]} /><meshBasicMaterial color="#f3f1ec" transparent opacity={0.35} /></mesh>
    </group>
  );
}

export default function SkillsOrbit() {
  return (
    <Canvas camera={{ position: [0, 1.6, 8.5], fov: 38 }} dpr={[1, 1.6]} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 5, 4]} intensity={1.5} />
      <Float speed={1.5} floatIntensity={0.8}>
        <mesh><icosahedronGeometry args={[0.9, 1]} /><meshStandardMaterial color="#f8c900" wireframe /></mesh>
      </Float>
      <Ring />
      <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 3} maxPolarAngle={(Math.PI * 2) / 3} />
    </Canvas>
  );
}
