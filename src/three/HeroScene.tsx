import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial } from '@react-three/drei';
import { useRef } from 'react';
import type { Group } from 'three';

function Scene() {
  const group = useRef<Group>(null);
  const ring = useRef<Group>(null);
  useFrame((state, dt) => {
    if (group.current) {
      group.current.rotation.y += (state.pointer.x * 0.6 - group.current.rotation.y) * Math.min(1, dt * 2);
      group.current.rotation.x += (-state.pointer.y * 0.4 - group.current.rotation.x) * Math.min(1, dt * 2);
    }
    if (ring.current) ring.current.rotation.z += dt * 0.25;
  });
  return (
    <group ref={group} position={[2.2, 0, 0]}>
      <Float speed={1.6} rotationIntensity={0.6} floatIntensity={1.2}>
        <mesh>
          <icosahedronGeometry args={[1.35, 8]} />
          <MeshDistortMaterial color="#f8c900" distort={0.38} speed={1.8} roughness={0.25} metalness={0.2} />
        </mesh>
      </Float>
      <Float speed={2} floatIntensity={2}>
        <mesh position={[-1.9, 1.3, -0.5]}>
          <torusKnotGeometry args={[0.38, 0.12, 120, 16]} />
          <meshStandardMaterial color="#8fa6ac" wireframe />
        </mesh>
      </Float>
      <Float speed={2.4} floatIntensity={2}>
        <mesh position={[-1.4, -1.5, 0.4]}>
          <octahedronGeometry args={[0.5]} />
          <meshStandardMaterial color="#f3f1ec" roughness={0.3} />
        </mesh>
      </Float>
      <group ref={ring}>
        <mesh rotation={[1.2, 0, 0]}>
          <torusGeometry args={[2.3, 0.012, 8, 160]} />
          <meshBasicMaterial color="#f3f1ec" transparent opacity={0.5} />
        </mesh>
        <mesh position={[2.3, 0, 0]} rotation={[1.2, 0, 0]}>
          <sphereGeometry args={[0.12, 24, 24]} />
          <meshBasicMaterial color="#f8c900" />
        </mesh>
      </group>
    </group>
  );
}

export default function HeroScene() {
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 40 }} dpr={[1, 1.6]} gl={{ alpha: true, antialias: true }} eventSource={document.body} eventPrefix="client" style={{ pointerEvents: 'none' }}>
      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <pointLight position={[-4, -2, 2]} intensity={12} color="#8fa6ac" />
      <Scene />
    </Canvas>
  );
}
