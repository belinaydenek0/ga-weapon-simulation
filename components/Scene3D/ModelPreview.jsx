import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { getModelParts, MODEL_Y } from '../../models/index.js';

function PreviewPart({ def }) {
  const q = React.useMemo(
    () => new THREE.Quaternion().setFromEuler(new THREE.Euler(...(def.baseRot || [0, 0, 0]))),
    [def.baseRot]
  );
  const render = () => {
    const { shape, dims } = def;
    if (shape === 'cylinder') return <cylinderGeometry args={[dims[0], dims[0], dims[1], 20]} />;
    if (shape === 'torus') return <torusGeometry args={[dims[0], dims[1], 12, 24]} />;
    if (shape === 'sphere') return <sphereGeometry args={[dims[0], 20, 14]} />;
    return <boxGeometry args={dims} />;
  };
  return (
    <mesh position={[def.offset[0], def.offset[1], def.offset[2]]} quaternion={q}>
      {render()}
      <meshStandardMaterial color={def.color} metalness={0.8} roughness={0.35} />
    </mesh>
  );
}

export default function ModelPreview({ modelKey, count }) {
  const defs = getModelParts(modelKey).slice(0, count);
  return (
    <Canvas camera={{ position: [0, 0.4, 8], fov: 42 }} dpr={[1, 2]}>
      <color attach="background" args={['#080d14']} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 6]} intensity={1.4} />
      <pointLight position={[-4, 2, 3]} intensity={30} color="#2fd4c8" distance={14} />
      <group position={[0, -0.2, 0]}>
        {defs.map((d) => (
          <PreviewPart key={d.id} def={d} />
        ))}
      </group>
      <OrbitControls autoRotate autoRotateSpeed={1.6} enableZoom={false} enablePan={false} />
    </Canvas>
  );
}