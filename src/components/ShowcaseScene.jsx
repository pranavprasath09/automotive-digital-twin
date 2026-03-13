import React, { useRef, useMemo, useCallback, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, Environment, ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

// Target size for all models — consistent across both vehicles
const TARGET_SIZE = 3.6; // longest dimension in world units
const MODEL_Y_OFFSET = 0; // sits on ground plane at y=0

// ─── Vehicle Model ───────────────────────────────────────────────
const VehicleModel = React.memo(function VehicleModel({ modelPath, mouseTarget, lastInteractionRef }) {
  const gltf = useGLTF(modelPath);
  const wrapperRef = useRef();
  const currentRotation = useRef({ x: 0, y: 0 });
  const baseRotation = useRef(0);

  // Dispose cloned scene on unmount
  const sceneRef = useRef(null);
  useEffect(() => {
    return () => {
      if (sceneRef.current) {
        sceneRef.current.traverse((child) => {
          if (child.isMesh) {
            child.geometry?.dispose();
            if (Array.isArray(child.material)) {
              child.material.forEach(m => m.dispose());
            } else {
              child.material?.dispose();
            }
          }
        });
      }
    };
  }, []);

  // Process the model: normalize scale and center at origin
  const { processedScene, modelCenter } = useMemo(() => {
    const cloned = gltf.scene.clone(true);

    // Force update all world matrices before measuring
    cloned.updateMatrixWorld(true);

    // Measure the true world-space bounding box
    const box = new THREE.Box3().setFromObject(cloned);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    // Scale so the longest dimension matches TARGET_SIZE
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = maxDim > 0 ? TARGET_SIZE / maxDim : 1;

    // Apply scale to root
    cloned.scale.setScalar(scale);

    // After scaling, re-measure to get exact scaled bounds
    cloned.updateMatrixWorld(true);
    const scaledBox = new THREE.Box3().setFromObject(cloned);
    const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
    const scaledMin = scaledBox.min;

    // Shift so the model is centered horizontally and sits on y=0
    cloned.position.set(
      cloned.position.x - scaledCenter.x,
      cloned.position.y - scaledMin.y + MODEL_Y_OFFSET,
      cloned.position.z - scaledCenter.z
    );

    // Set up materials
    cloned.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          child.material.envMapIntensity = 1.5;
        }
      }
    });

    // Compute the visual center height for orbit target
    cloned.updateMatrixWorld(true);
    const finalBox = new THREE.Box3().setFromObject(cloned);
    const finalCenter = finalBox.getCenter(new THREE.Vector3());

    sceneRef.current = cloned;
    return { processedScene: cloned, modelCenter: finalCenter };
  }, [gltf.scene]);

  useFrame(() => {
    if (!wrapperRef.current) return;
    const now = performance.now();

    // Slow base rotation when idle
    if (now - (lastInteractionRef?.current || 0) > 2000) {
      baseRotation.current += 0.001;
    }

    // Mouse-follow rotation with heavy lerp damping
    const targetX = mouseTarget.current.y * 0.17; // ±10 deg vertical
    const targetY = mouseTarget.current.x * 0.44 + baseRotation.current; // ±25 deg horizontal

    currentRotation.current.x += (targetX - currentRotation.current.x) * 0.05;
    currentRotation.current.y += (targetY - currentRotation.current.y) * 0.05;

    wrapperRef.current.rotation.x = currentRotation.current.x;
    wrapperRef.current.rotation.y = currentRotation.current.y;
  });

  return (
    <group ref={wrapperRef}>
      <primitive object={processedScene} />
    </group>
  );
});

// ─── Light Sweep ─────────────────────────────────────────────────
const LightSweep = React.memo(function LightSweep({ accentColor }) {
  const lightRef = useRef();

  useFrame(({ clock }) => {
    if (!lightRef.current) return;
    const t = clock.getElapsedTime();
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
      {/* Key light — upper left, warm white */}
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
      {/* Fill light — cool blue from right */}
      <pointLight position={[5, 3, 2]} intensity={0.8} color="#6688cc" />
      {/* Rim light — accent color from behind */}
      <spotLight
        position={[0, 3, -5]}
        angle={0.6}
        penumbra={0.5}
        intensity={1.5}
        color={accentColor}
        castShadow={false}
      />
      {/* Ground bounce — subtle warm from below */}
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

// ─── Camera Reset ────────────────────────────────────────────────
// Imperatively reset camera + controls on every mount so navigating
// away and back always starts from the canonical view.
function CameraReset() {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(0, 1.8, 4.5);
    camera.lookAt(0, 0.8, 0);
    camera.updateProjectionMatrix();
  }, [camera]);

  return null;
}

// ─── Controls wrapper ────────────────────────────────────────────
const SceneControls = React.memo(function SceneControls() {
  const controlsRef = useRef();

  // Reset controls target on mount
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0.8, 0);
      controlsRef.current.update();
    }
  }, []);

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableZoom={true}
      minDistance={2.5}
      maxDistance={6}
      minPolarAngle={Math.PI * 0.25}
      maxPolarAngle={Math.PI * 0.55}
      target={[0, 0.8, 0]}
      enableDamping
      dampingFactor={0.05}
    />
  );
});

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

  const lastInteractionRef = useRef(0);

  const handleMouseMove = useCallback((e) => {
    const b = boundsRef.current;
    if (b.width === 0) return;
    mouseTarget.current.x = ((e.clientX - b.left) / b.width - 0.5) * 2;
    mouseTarget.current.y = ((e.clientY - b.top) / b.height - 0.5) * 2;
    lastInteractionRef.current = performance.now();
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
        camera={{ position: [0, 1.8, 4.5], fov: 40 }}
        dpr={[1, 2]}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <CameraReset />
          <LightingRig accentColor={accentColor} />
          <VehicleModel
            modelPath={modelPath}
            mouseTarget={mouseTarget}
            lastInteractionRef={lastInteractionRef}
          />
          <GroundPlane accentColor={accentColor} />
          <Environment preset="studio" background={false} />
          <SceneControls />
        </Suspense>
      </Canvas>
    </div>
  );
});

// Preload both models
useGLTF.preload('/models/porsche918.glb');
useGLTF.preload('/models/bmwm5.glb');
