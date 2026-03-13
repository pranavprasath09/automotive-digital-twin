import React, { useRef, useMemo, useCallback, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, Environment, ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

// ─── Vehicle Model ───────────────────────────────────────────────
const VehicleModel = React.memo(function VehicleModel({ modelPath, accentColor, mouseTarget }) {
  const gltf = useGLTF(modelPath);
  const groupRef = useRef();
  const currentRotation = useRef({ x: 0, y: 0 });
  const baseRotation = useRef(0);
  const isInteracting = useRef(false);
  const lastInteraction = useRef(0);

  const scene = useMemo(() => {
    const cloned = gltf.scene.clone(true);
    // Center and scale the model
    const box = new THREE.Box3().setFromObject(cloned);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = 3.0 / maxDim;
    cloned.scale.setScalar(scale);
    cloned.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

    cloned.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          child.material.envMapIntensity = 1.5;
        }
      }
    });

    return cloned;
  }, [gltf.scene]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const now = performance.now();

    // Slow base rotation when not interacting
    if (!isInteracting.current && now - lastInteraction.current > 2000) {
      baseRotation.current += 0.001;
    }

    // Mouse-follow rotation with heavy damping
    const targetX = mouseTarget.current.y * 0.17; // ±10 deg vertical
    const targetY = mouseTarget.current.x * 0.44 + baseRotation.current; // ±25 deg horizontal

    currentRotation.current.x += (targetX - currentRotation.current.x) * 0.05;
    currentRotation.current.y += (targetY - currentRotation.current.y) * 0.05;

    groupRef.current.rotation.x = currentRotation.current.x;
    groupRef.current.rotation.y = currentRotation.current.y;
  });

  return <primitive ref={groupRef} object={scene} />;
});

// ─── Light Sweep ─────────────────────────────────────────────────
const LightSweep = React.memo(function LightSweep({ accentColor }) {
  const lightRef = useRef();

  useFrame(({ clock }) => {
    if (!lightRef.current) return;
    const t = clock.getElapsedTime();
    // Sweep every 8 seconds
    const sweep = Math.sin(t * 0.785) * 6;
    lightRef.current.position.x = sweep;
  });

  return (
    <spotLight
      ref={lightRef}
      position={[0, 5, 3]}
      angle={0.3}
      penumbra={1}
      intensity={0.6}
      color={accentColor}
      castShadow={false}
    />
  );
});

// ─── Cinematic Lighting Rig ──────────────────────────────────────
const LightingRig = React.memo(function LightingRig({ accentColor }) {
  return (
    <>
      {/* Key light - upper left, warm white */}
      <spotLight
        position={[-5, 6, 5]}
        angle={0.5}
        penumbra={0.8}
        intensity={2.5}
        color="#fff5e6"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0001}
      />
      {/* Fill light - cool blue from right */}
      <pointLight position={[5, 3, 2]} intensity={0.8} color="#6688cc" />
      {/* Rim light - accent color from behind */}
      <spotLight
        position={[0, 3, -5]}
        angle={0.6}
        penumbra={0.5}
        intensity={1.5}
        color={accentColor}
        castShadow={false}
      />
      {/* Ground bounce - subtle warm from below */}
      <pointLight position={[0, -2, 0]} intensity={0.3} color="#ffddaa" />
      {/* Ambient fill */}
      <ambientLight intensity={0.15} />
      {/* Animated sweep light */}
      <LightSweep accentColor={accentColor} />
    </>
  );
});

// ─── Ground Plane ────────────────────────────────────────────────
const GroundPlane = React.memo(function GroundPlane({ accentColor }) {
  return (
    <ContactShadows
      position={[0, 0, 0]}
      opacity={0.5}
      scale={15}
      blur={2.5}
      far={6}
      color={accentColor}
    />
  );
});

// ─── Controls wrapper ────────────────────────────────────────────
function SceneControls({ mouseTarget }) {
  const controlsRef = useRef();

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableZoom={true}
      minDistance={3}
      maxDistance={10}
      minPolarAngle={Math.PI * 0.25}
      maxPolarAngle={Math.PI * 0.55}
      target={[0, 0.8, 0]}
      enableDamping
      dampingFactor={0.05}
    />
  );
}

// ─── Main Scene Export ───────────────────────────────────────────
export const ShowcaseScene = React.memo(function ShowcaseScene({ modelPath, accentColor }) {
  const mouseTarget = useRef({ x: 0, y: 0 });
  const containerRef = useRef();
  const boundsRef = useRef({ width: 0, height: 0, left: 0, top: 0 });

  // Cache container bounds
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      boundsRef.current = { width: r.width, height: r.height, left: r.left, top: r.top };
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleMouseMove = useCallback((e) => {
    const b = boundsRef.current;
    if (b.width === 0) return;
    // Normalize to -1..1
    mouseTarget.current.x = ((e.clientX - b.left) / b.width - 0.5) * 2;
    mouseTarget.current.y = ((e.clientY - b.top) / b.height - 0.5) * 2;
  }, []);

  const handleMouseLeave = useCallback(() => {
    mouseTarget.current.x = 0;
    mouseTarget.current.y = 0;
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <Canvas
        shadows
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 2, 6], fov: 40 }}
        dpr={[1, 2]}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <LightingRig accentColor={accentColor} />
          <VehicleModel
            modelPath={modelPath}
            accentColor={accentColor}
            mouseTarget={mouseTarget}
          />
          <GroundPlane accentColor={accentColor} />
          <Environment preset="studio" background={false} />
          <SceneControls mouseTarget={mouseTarget} />
        </Suspense>
      </Canvas>
    </div>
  );
});

// Preload both models
useGLTF.preload('/models/porsche918.glb');
useGLTF.preload('/models/bmwm5.glb');
