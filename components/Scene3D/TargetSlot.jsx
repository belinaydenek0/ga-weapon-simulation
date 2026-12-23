import React, { useMemo } from 'react';
import * as THREE from 'three';

export default function TargetSlot({ part, highlight }) {
  const baseQ = useMemo(
    () => new THREE.Quaternion().setFromEuler(new THREE.Euler(...(part.baseRot || [0, 0, 0]))),
    [part.baseRot]
  );
  const dims = part.shape === 'box' ? part.dims : [part.dims[0] * 2, part.dims[1] || part.dims[0] * 2, part.dims[0] * 2];

  return (
    <mesh position={part.targetPos} quaternion={baseQ}>
      <boxGeometry args={dims} />
      <meshBasicMaterial
        color={part.color}
        wireframe
        transparent
        opacity={highlight ? 0.65 : 0.13}
        depthWrite={false}
      />
    </mesh>
  );
}