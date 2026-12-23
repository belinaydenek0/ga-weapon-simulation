import React, { useRef, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Grid } from '@react-three/drei';
import PartObject from './PartObject.jsx';
import TargetSlot from './TargetSlot.jsx';

function CameraRig({ resetSignal }) {
  const controls = useThree((s) => s.controls);
  const last = useRef(-1);

  useEffect(() => {
    if (controls && resetSignal !== last.current) {
      last.current = resetSignal;
      if (resetSignal > 0) controls.reset();
    }
  }, [resetSignal, controls]);

  return null;
}

export default function LabScene({
  parts,
  selectedId,
  speed,
  dragging,
  setDragging,
  onSelect,
  onDrop,
  onDisassemble,
  resetSignal,
}) {
  return (
    <div className="canvas-wrap" onContextMenu={(e) => e.preventDefault()}>
      <Canvas camera={{ position: [0, 0.8, 16], fov: 50 }} dpr={[1, 2]}>
        <color attach="background" args={['#060a10']} />
        <fog attach="fog" args={['#060a10', 20, 40]} />

        <ambientLight intensity={0.55} />
        <directionalLight position={[6, 10, 10]} intensity={1.5} castShadow />
        <pointLight position={[-8, 4, 6]} intensity={45} color="#2f6fb3" distance={30} />
        <pointLight position={[8, -2, 6]} intensity={40} color="#2fd4c8" distance={30} />

        <Stars radius={60} depth={30} count={1200} factor={3} saturation={0} fade speed={0.6} />

        <Grid
          position={[0, -6, 0]}
          args={[60, 60]}
          cellSize={1}
          cellColor="#17324a"
          sectionSize={5}
          sectionColor="#215a7a"
          fadeDistance={45}
          fadeStrength={1.5}
          infiniteGrid
        />

        <OrbitControls
          makeDefault
          enabled={!dragging}
          enablePan
          minDistance={6}
          maxDistance={34}
          target={[0, 0.8, 0]}
        />
        <CameraRig resetSignal={resetSignal} />

        {/* Hedef yuvalar (holografik kontur) */}
        {parts
          .filter((p) => p.status === 'detached' || p.status === 'misaligned')
          .map((p) => (
            <TargetSlot key={'slot-' + p.uid} part={p} highlight={selectedId === p.uid} />
          ))}

        {/* Parçalar */}
        {parts.map((p) => (
          <PartObject
            key={p.uid}
            part={p}
            selected={selectedId === p.uid}
            speed={speed}
            onSelect={onSelect}
            onDragStart={() => setDragging(true)}
            onDragEnd={(uid, pos) => {
              setDragging(false);
              onDrop(uid, pos);
            }}
            onDisassemble={onDisassemble}
          />
        ))}
      </Canvas>
    </div>
  );
}