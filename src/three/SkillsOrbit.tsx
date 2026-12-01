import { Canvas, useFrame } from '@react-three/fiber';
import { Billboard, Float, OrbitControls, RoundedBox } from '@react-three/drei';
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

function Node({ tool, angle, radius }: { tool: Tool; angle: number; radius: number }) {
  const [hover, setHover] = useState(false);
  const ref = useRef<Group>(null);
  const logo = useLogoTexture(tool.logo);
  const label = useLabelTexture(tool.name);
  useFrame((_, dt) => {
    if (!ref.current) return;
    const s = hover ? 1.25 : 1;
    ref.current.scale.setScalar(ref.current.scale.x + (s - ref.current.scale.x) * Math.min(1, dt * 8));
  });
  return (
    <group position={[Math.cos(angle) * radius, Math.sin(angle * 2) * 0.35, Math.sin(angle) * radius]}>
      <Float speed={2} floatIntensity={1.2} rotationIntensity={0.3}>
        <Billboard>
          <group ref={ref} onPointerOver={() => setHover(true)} onPointerOut={() => setHover(false)}>
            <RoundedBox args={[1, 1, 0.3]} radius={0.16} smoothness={4}>
              <meshStandardMaterial color="#ffffff" roughness={0.6} />
            </RoundedBox>
            {logo && <mesh position={[0, 0, 0.16]} renderOrder={5}><planeGeometry args={[0.6, 0.6]} /><meshBasicMaterial map={logo} transparent toneMapped={false} /></mesh>}
            {label && <mesh position={[0, -0.95, 0.05]} renderOrder={20}><planeGeometry args={[1.6, 0.4]} /><meshBasicMaterial map={label} transparent toneMapped={false} depthTest={false} /></mesh>}
          </group>
        </Billboard>
      </Float>
    </group>
  );
}

function Ring() {
  const g = useRef<Group>(null);
  useFrame((_, dt) => { if (g.current) g.current.rotation.y += dt * 0.18; });
  return (
    <group ref={g} rotation={[0.25, 0, 0]}>
      {tools.map((t, i) => <Node key={t.name} tool={t} angle={(i / tools.length) * Math.PI * 2} radius={3.4} />)}
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[3.4, 0.01, 8, 200]} /><meshBasicMaterial color="#111111" transparent opacity={0.35} /></mesh>
    </group>
  );
}

export default function SkillsOrbit() {
  return (
    <Canvas camera={{ position: [0, 1.6, 10.5], fov: 38 }} dpr={[1, 1.6]} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 4]} intensity={1.2} />
      <Float speed={1.5} floatIntensity={0.8}>
        <mesh renderOrder={-10} scale={0.8}><icosahedronGeometry args={[0.9, 1]} /><meshBasicMaterial color="#111111" wireframe transparent opacity={0.25} depthWrite={false} depthTest={false} /></mesh>
      </Float>
      <Ring />
      <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 3} maxPolarAngle={(Math.PI * 2) / 3} />
    </Canvas>
  );
}
