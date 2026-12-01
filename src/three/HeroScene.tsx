import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import { useRef } from 'react';
import type { Group } from 'three';
import { tools } from '../data/skills';
import { keyColors, useLogoTexture } from './toolIcon';

type Tool = (typeof tools)[number];
type Spot = { x: number; y: number; s: number; tilt: number };

const pick = (names: Tool['name'][]) => names.map(n => tools.find(t => t.name === n)!);
const iconsFor = {
  designer: pick(['Figma', 'Photoshop', 'Illustrator', 'Framer', 'Notion', 'Claude']),
  developer: pick(['VS Code', 'Cursor', 'Claude', 'Codex', 'Figma', 'Notion']),
  all: pick(['Figma', 'VS Code', 'Claude', 'Photoshop', 'Codex', 'Framer']),
};

// Positions are fractions of the visible half-width / half-height, kept clear of the copy and the desk.
const wide: Spot[] = [
  { x: -0.87, y: 0.56, s: 1, tilt: 0.16 }, { x: 0.89, y: 0.5, s: 0.95, tilt: -0.18 },
  { x: -0.88, y: -0.66, s: 0.95, tilt: -0.14 }, { x: 0.88, y: -0.56, s: 1.1, tilt: 0.15 },
  { x: 0.07, y: 0.6, s: 0.72, tilt: 0.1 }, { x: 0.06, y: -0.74, s: 0.78, tilt: -0.1 },
];
const compact: Spot[] = [
  { x: 0.1, y: 0.63, s: 0.56, tilt: 0.14 }, { x: 0.9, y: 0.66, s: 0.56, tilt: -0.16 },
  { x: -0.78, y: -0.87, s: 0.56, tilt: -0.14 }, { x: 0.64, y: -0.83, s: 0.56, tilt: 0.14 },
  { x: -0.3, y: -0.87, s: 0.5, tilt: 0.12 }, { x: 0.18, y: -0.82, s: 0.56, tilt: -0.12 },
];

function Icon({ tool, spot, i }: { tool: Tool; spot: Spot; i: number }) {
  const ref = useRef<Group>(null);
  const logo = useLogoTexture(tool.logo);
  const { viewport } = useThree();
  // Sway instead of spinning, so the logo always stays readable.
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime + i * 1.3;
    ref.current.rotation.set(Math.sin(t * 0.8) * 0.16, Math.sin(t * 0.6) * 0.38, spot.tilt);
  });
  const color = keyColors[tool.name] ?? tool.color;
  return (
    <group position={[spot.x * viewport.width / 2, spot.y * viewport.height / 2, 0]} scale={spot.s * 0.62}>
      <Float speed={1.6} rotationIntensity={0} floatIntensity={0.5}>
        <group ref={ref}>
          <RoundedBox args={[1.5, 1.5, 0.5]} radius={0.2} smoothness={4}><meshStandardMaterial color={color} roughness={0.45} emissive={color} emissiveIntensity={0.2} /></RoundedBox>
          <RoundedBox args={[1.32, 1.32, 0.2]} radius={0.1} smoothness={4} position={[0, 0, 0.2]}><meshBasicMaterial color="#ffffff" toneMapped={false} /></RoundedBox>
          {logo && <mesh position={[0, 0, 0.33]}><planeGeometry args={[0.86, 0.86]} /><meshBasicMaterial map={logo} transparent toneMapped={false} /></mesh>}
        </group>
      </Float>
    </group>
  );
}

function Scene({ role }: { role: keyof typeof iconsFor }) {
  const g = useRef<Group>(null);
  const { size } = useThree();
  useFrame((state, dt) => {
    if (!g.current) return;
    g.current.position.x += (state.pointer.x * 0.16 - g.current.position.x) * Math.min(1, dt * 2);
    g.current.position.y += (state.pointer.y * 0.1 - g.current.position.y) * Math.min(1, dt * 2);
  });
  // One-column layout: the copy fills the screen, so leave the background clean.
  if (size.width <= 960) return null;
  const spots = size.width >= 1600 ? wide : compact;
  return <group ref={g}>{iconsFor[role].map((t, i) => <Icon key={t.name} tool={t} spot={spots[i]} i={i} />)}</group>;
}

export default function HeroScene({ role = 'all' }: { role?: keyof typeof iconsFor }) {
  return (
    <Canvas camera={{ position: [0, 0, 8], fov: 40 }} dpr={[1, 1.6]} gl={{ alpha: true, antialias: true }} eventSource={document.body} eventPrefix="client" style={{ pointerEvents: 'none' }}>
      <ambientLight intensity={1.3} />
      <directionalLight position={[3, 5, 5]} intensity={1.8} />
      <Scene role={role} />
    </Canvas>
  );
}
