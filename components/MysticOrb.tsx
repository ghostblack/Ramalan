
import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, Float, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';

interface MysticOrbProps {
  isLoading: boolean;
}

const MysticOrb: React.FC<MysticOrbProps> = ({ isLoading }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    if (meshRef.current) {
      meshRef.current.rotation.y = time * (isLoading ? 12 : 0.3);
      meshRef.current.rotation.x = time * (isLoading ? 4 : 0.1);
    }
    
    if (coreRef.current) {
      const pulse = 1 + Math.sin(time * (isLoading ? 12 : 1.5)) * (isLoading ? 0.4 : 0.15);
      coreRef.current.scale.setScalar(pulse);
      coreRef.current.rotation.z = time * (isLoading ? 8 : 0.5);
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = -time * (isLoading ? 10 : 0.8);
      ringRef.current.scale.setScalar((1 + Math.sin(time * 2) * 0.05) * (isLoading ? 0.5 : 1));
    }
  });

  return (
    <group position={[0, 0, 0]}>
      <Float speed={isLoading ? 0 : 1.5} rotationIntensity={0.5} floatIntensity={1}>
        {/* Crystal Ball Outer Glass */}
        <Sphere args={[2.8, 64, 64]}>
          <MeshTransmissionMaterial
            backside
            samples={4}
            thickness={2}
            chromaticAberration={0.02}
            anisotropy={0.1}
            distortion={0.1}
            distortionScale={0.1}
            temporalDistortion={0.1}
            color={isLoading ? "#f59e0b" : "#a5b4fc"}
            attenuationDistance={0.5}
            attenuationColor="#ffffff"
            transparent
            opacity={0.6}
          />
        </Sphere>

        {/* Swirling Nebula Core */}
        <Sphere ref={coreRef} args={[1.8, 64, 64]}>
          <MeshDistortMaterial
            color={isLoading ? "#f59e0b" : "#7c3aed"}
            speed={isLoading ? 8 : 2}
            distort={isLoading ? 0.8 : 0.6}
            radius={1}
            emissive={isLoading ? "#fbbf24" : "#4c1d95"}
            emissiveIntensity={isLoading ? 6 : 2}
          />
        </Sphere>

        {/* Ethereal Glow */}
        <mesh ref={meshRef}>
          <sphereGeometry args={[2.9, 32, 32]} />
          <meshBasicMaterial 
            color={isLoading ? "#f59e0b" : "#8b5cf6"} 
            wireframe 
            transparent 
            opacity={isLoading ? 0.3 : 0.1} 
          />
        </mesh>

        {/* Mystic Orbit Ring */}
        <mesh ref={ringRef} rotation={[Math.PI / 2.5, 0, 0]}>
          <torusGeometry args={[3.5, 0.015, 16, 100]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={isLoading ? 0.1 : 0.4} />
        </mesh>
      </Float>
      
      <pointLight position={[5, 5, 5]} intensity={2} color="#ffffff" />
      <pointLight position={[-5, -5, -5]} intensity={2} color={isLoading ? "#f59e0b" : "#8b5cf6"} />
      <spotLight position={[0, 10, 0]} angle={0.15} penumbra={1} intensity={2} castShadow />
      <ambientLight intensity={0.4} />
    </group>
  );
};

export default MysticOrb;
