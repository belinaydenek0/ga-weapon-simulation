import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

const UP = new THREE.Vector3(0, 1, 0);

function PartGeometry({ part }) {
  const { shape, dims } = part;
  if (shape === 'cylinder') return <cylinderGeometry args={[dims[0], dims[0], dims[1], 24]} />;
  if (shape === 'torus') return <torusGeometry args={[dims[0], dims[1], 16, 32]} />;
  if (shape === 'sphere') return <sphereGeometry args={[dims[0], 24, 18]} />;
  return <boxGeometry args={dims} />;
}

function pinOffset(part) {
  const { shape, dims } = part;
  if (shape === 'box') return [dims[0] / 2, 0, 0];
  if (shape === 'cylinder') return [dims[0] * 0.85, (dims[1] / 2) * 0.75, 0];
  if (shape === 'torus') return [dims[0], 0, 0];
  return [dims[0], 0, 0];
}

export default function PartObject({ part, selected, speed, onSelect, onDragStart, onDragEnd, onDisassemble }) {
  const group = useRef();
  const { camera, gl } = useThree();
  const draggingRef = useRef(false);
  const plane = useMemo(() => new THREE.Plane(), []);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const targetQ = useMemo(() => new THREE.Quaternion(), []);
  const tmpPos = useMemo(() => new THREE.Vector3(), []);

  const baseQ = useMemo(
    () => new THREE.Quaternion().setFromEuler(new THREE.Euler(...(part.baseRot || [0, 0, 0]))),
    [part.baseRot]
  );

  const isPlaced = part.status === 'placed' || part.status === 'verified';

  useFrame((_, dt) => {
    const g = group.current;
    if (!g || draggingRef.current) return;
    const k = 1 - Math.exp(-dt * 10 * speed);
    tmpPos.set(part.pos[0], part.pos[1], part.pos[2]);
    g.position.lerp(tmpPos, k);
    targetQ.setFromAxisAngle(UP, THREE.MathUtils.degToRad(part.rotDeg)).multiply(baseQ);
    g.quaternion.slerp(targetQ, k);
  });

  // Sürükleme dinleyicileri (window seviyesinde → canvas dışına çıkınca da çalışır)
  useEffect(() => {
    const move = (ev) => {
      if (!draggingRef.current) return;
      const rect = gl.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1
      );
      ray.setFromCamera(ndc, camera);
      if (ray.ray.intersectPlane(plane, hit) && group.current) {
        group.current.position.copy(hit);
      }
    };
    const up = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      const p = group.current.position;
      onDragEnd(part.uid, [p.x, p.y, p.z]);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [camera, gl, plane, hit, ray, onDragEnd, part.uid]);

  const handlePointerDown = (e) => {
    onSelect(part.uid);
    if (isPlaced) return;
    e.stopPropagation();
    draggingRef.current = true;
    onDragStart();
    const n = new THREE.Vector3();
    camera.getWorldDirection(n).negate();
    plane.setFromNormalAndCoplanarPoint(n, group.current.position);
  };

  let emissive = '#000000';
  let emissiveIntensity = 0;
  if (part.status === 'verified') {
    emissive = '#2fd4c8';
    emissiveIntensity = 0.45;
  } else if (part.status === 'misaligned') {
    emissive = '#ff4d63';
    emissiveIntensity = 0.7;
  } else if (selected) {
    emissive = '#4fa8ff';
    emissiveIntensity = 0.35;
  }

  return (
    <group
      ref={group}
      position={part.pos}
      onPointerDown={handlePointerDown}
      onContextMenu={(e) => {
        e.stopPropagation();
        if (isPlaced) onDisassemble(part.uid);
      }}
    >
      <mesh>
        <PartGeometry part={part} />
        <meshStandardMaterial
          color={part.color}
          metalness={0.78}
          roughness={0.34}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      {/* Konnektör pini → parçanın yönü görsel olarak ayırt edilebilir */}
      <mesh position={pinOffset(part)}>
        <boxGeometry args={[0.14, 0.14, 0.14]} />
        <meshStandardMaterial color="#2fd4c8" emissive="#2fd4c8" emissiveIntensity={1.1} />
      </mesh>
    </group>
  );
}