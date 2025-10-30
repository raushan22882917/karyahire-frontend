
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float, Text3D, MeshWobbleMaterial } from '@react-three/drei';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function FloatingShape({ position, color, type }: { position: [number, number, number], color: string, type: 'sphere' | 'box' | 'torus' }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
      meshRef.current.rotation.y += 0.01;
    }
  });

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      <mesh ref={meshRef} position={position}>
        {type === 'sphere' && <sphereGeometry args={[1, 32, 32]} />}
        {type === 'box' && <boxGeometry args={[1, 1, 1]} />}
        {type === 'torus' && <torusGeometry args={[0.8, 0.3, 16, 32]} />}
        <MeshWobbleMaterial color={color} factor={0.6} speed={2} />
      </mesh>
    </Float>
  );
}

function MotivationalText() {
  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
      <Text3D
        position={[0, 2, 0]}
        font="/fonts/helvetiker_regular.typeface.json"
        size={0.8}
        height={0.1}
        curveSegments={12}
        bevelEnabled
        bevelThickness={0.02}
        bevelSize={0.02}
        bevelOffset={0}
        bevelSegments={5}
      >
        SUCCESS
        <meshStandardMaterial color="#4F46E5" />
      </Text3D>
    </Float>
  );
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#8B5CF6" />
      
      <FloatingShape position={[-3, 1, 0]} color="#3B82F6" type="sphere" />
      <FloatingShape position={[3, -1, 0]} color="#8B5CF6" type="box" />
      <FloatingShape position={[0, -2, -2]} color="#F59E0B" type="torus" />
      <FloatingShape position={[-2, -1, -1]} color="#10B981" type="sphere" />
      <FloatingShape position={[2, 2, -1]} color="#EF4444" type="box" />
      
      <MotivationalText />
      
      <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
    </>
  );
}

const FloatingObjects = () => {
  return (
    <div className="absolute inset-0 opacity-20 hover:opacity-30 transition-opacity duration-500">
      <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
        <Scene />
      </Canvas>
    </div>
  );
};

export default FloatingObjects;
