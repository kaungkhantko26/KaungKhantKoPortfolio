import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { useEffect, useRef, useState } from 'react';
import { CanvasTexture, SRGBColorSpace, type Group } from 'three';
import { tools } from '../data/skills';

type Tool = (typeof tools)[number];

function useLogoTexture(src: string) {
  const [tex, setTex] = useState<CanvasTexture | null>(null);
  useEffect(() => {
    let alive = true;
    const img = new Image();
    img.onload = () => {
      if (!alive) return;
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      c.getContext('2d')!.drawImage(img, 0, 0, 256, 256);
      const t = new CanvasTexture(c);
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = 8;
      setTex(t);
    };
    img.width = img.height = 256;
    img.src = src;
    return () => { alive = false; };
  }, [src]);
  return tex;
}

function useLabelTexture(text: string) {
  const [tex, setTex] = useState<CanvasTexture | null>(null);
  useEffect(() => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const g = c.getContext('2d')!;
    g.font = '600 58px "IBM Plex Mono", ui-monospace, monospace';
    const w = g.measureText(text).width + 70;
    g.fillStyle = '#111111';
    g.beginPath(); g.roundRect((512 - w) / 2, 22, w, 84, 42); g.fill();
    g.fillStyle = '#ffffff';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 256, 66);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    setTex(t);
  }, [text]);
  return tex;
}

const keyColors: Record<string, string> = {
  Claude: '#ff7a45', Codex: '#7ed957', Framer: '#3046FF', 'VS Code': '#1fa2ff', Cursor: '#F6C445',
  Figma: '#a259ff', Photoshop: '#31a8ff', Illustrator: '#ff9a00', Notion: '#ff7eb3',
};

function Key({ tool, x, z, i }: { tool: Tool; x: number; z: number; i: number }) {
  const g = useRef<Group>(null);
  const [hover, setHover] = useState(false);
  const [down, setDown] = useState(false);
  const logo = useLogoTexture(tool.logo);
  const label = useLabelTexture(tool.name);
  useFrame((st, dt) => {
    if (!g.current) return;
    const idle = Math.sin(st.clock.elapsedTime * 1.4 + i * 0.7) * 0.04;
    const target = (down ? -0.22 : hover ? 0.28 : 0) + idle;
    g.current.position.y += (target - g.current.position.y) * Math.min(1, dt * 14);
  });
  return (
    <group position={[x, 0, z]}>
      <group ref={g} onPointerOver={e => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; }} onPointerOut={() => { setHover(false); setDown(false); document.body.style.cursor = ''; }} onPointerDown={e => { e.stopPropagation(); setDown(true); }} onPointerUp={() => setDown(false)}>
        <RoundedBox args={[1.7, 0.7, 1.7]} radius={0.14} position={[0, 0.35, 0]}><meshStandardMaterial color={keyColors[tool.name] ?? tool.color} roughness={0.4} emissive={keyColors[tool.name] ?? tool.color} emissiveIntensity={0.25} /></RoundedBox>
        <RoundedBox args={[1.5, 0.22, 1.5]} radius={0.1} position={[0, 0.8, 0]}><meshStandardMaterial color="#ffffff" roughness={0.35} emissive="#ffffff" emissiveIntensity={0.55} /></RoundedBox>
        {logo && <mesh position={[0, 0.925, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.95, 0.95]} /><meshBasicMaterial map={logo} transparent toneMapped={false} /></mesh>}
      </group>
      {label && <mesh position={[0, 0.02, 1.12]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.6, 0.4]} /><meshBasicMaterial map={label} transparent toneMapped={false} /></mesh>}
    </group>
  );
}

function Board() {
  const g = useRef<Group>(null);
  useFrame((st, dt) => {
    if (!g.current) return;
    const k = Math.min(1, dt * 3);
    g.current.rotation.x += (st.pointer.y * -0.12 - g.current.rotation.x) * k;
    g.current.rotation.y += (st.pointer.x * 0.28 - g.current.rotation.y) * k;
  });
  const step = 2.15;
  return (
    <group ref={g}>
      <RoundedBox args={[7.9, 0.3, 7.9]} radius={0.2} position={[0, -0.45, 0]}><meshStandardMaterial color="#111111" roughness={0.6} /></RoundedBox>
      <RoundedBox args={[7.6, 0.3, 7.6]} radius={0.18} position={[0, -0.2, 0]}><meshStandardMaterial color="#FFF3CF" roughness={0.8} emissive="#FFE9A8" emissiveIntensity={0.35} /></RoundedBox>
      {tools.map((t, i) => <Key key={t.name} tool={t} i={i} x={((i % 3) - 1) * step} z={(Math.floor(i / 3) - 1) * step - 0.2} />)}
    </group>
  );
}

export default function SkillsOrbit() {
  return (
    <Canvas camera={{ position: [0, 9, 10.5], fov: 36 }} onCreated={({ camera }) => camera.lookAt(0, 0, 0.3)} dpr={[1, 1.6]} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={1.5} />
      <directionalLight position={[4, 9, 5]} intensity={1.9} />
      <Board />
    </Canvas>
  );
}
