import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';

/**
 * Normalizes a loaded NASA GLB model to a consistent scale and tunes PBR reflections.
 */
function prepareNormalizedModel(scene, targetSize = 3.2) {
  const clone = scene.clone(true);
  const box = new THREE.Box3().setFromObject(clone);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scaleFactor = targetSize / maxDim;
  clone.scale.setScalar(scaleFactor);
  clone.position.copy(center).multiplyScalar(-scaleFactor);

  clone.traverse((child) => {
    if (!child.isMesh || !child.material) return;
    const mat = child.material.clone();
    if ('metalness' in mat) {
      mat.metalness = Math.min(Math.max(mat.metalness ?? 0.52, 0.55), 0.86);
      mat.roughness = Math.min(Math.max(mat.roughness ?? 0.36, 0.22), 0.46);
      mat.envMapIntensity = 1.4;
    }
    child.material = mat;
  });

  return clone;
}

/**
 * Hero right-side satellite: Official NASA OSTM/Jason-2 Earth Observation Satellite
 * (solar arrays, gold MLI foil, dish & instruments). Glides gently into frame during the intro
 * and floats on the right without obstructing the left-aligned hero typography.
 */
function HeroSatellite({ isMobile = false, reducedMotion = false, introProgressRef }) {
  const groupRef = useRef(null);
  const { scene } = useGLTF('./models/jason2.glb');
  const model = useMemo(
    () => prepareNormalizedModel(scene, isMobile ? 1.55 : 3.25),
    [scene, isMobile]
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    const intro = introProgressRef ? introProgressRef.current : 1;
    // Slide in gently from right-distance between intro progress 0.45 and 0.85
    const entry = THREE.MathUtils.smoothstep(intro, 0.42, 0.86);

    const baseX = isMobile ? 1.55 : 4.25;
    const baseY = isMobile ? 3.55 : 2.15;
    const baseZ = isMobile ? 1.2 : 2.1;

    const driftX = reducedMotion ? 0 : Math.sin(t * 0.16) * 0.18;
    const driftY = reducedMotion ? 0 : Math.cos(t * 0.21) * 0.1;

    groupRef.current.position.set(
      baseX + (1 - entry) * 3.8 + driftX,
      baseY + (1 - entry) * 0.6 + driftY,
      baseZ - (1 - entry) * 2.5
    );

    groupRef.current.rotation.set(
      0.34 + (reducedMotion ? 0 : Math.sin(t * 0.1) * 0.04),
      -0.78 + (reducedMotion ? 0 : Math.cos(t * 0.09) * 0.06),
      -0.28
    );
  });

  return (
    <group
      ref={groupRef}
      position={isMobile ? [1.55, 3.55, 1.2] : [4.25, 2.15, 2.1]}
      rotation={[0.34, -0.78, -0.28]}
    >
      <primitive object={model} />
    </group>
  );
}

/**
 * Distant International Space Station passing slowly across the deep background sky.
 */
function DistantISS({ reducedMotion = false }) {
  const groupRef = useRef(null);
  const { scene } = useGLTF('./models/iss.glb');
  const model = useMemo(() => prepareNormalizedModel(scene, 2.1), [scene]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = reducedMotion ? 16 : clock.getElapsedTime();
    const cycle = ((t * 0.0085 + 0.18) % 1) * 2 - 1;
    groupRef.current.position.set(cycle * 44, 9.6 - Math.abs(cycle) * 2.2, -46);
    groupRef.current.rotation.set(0.24, -0.42 + cycle * 0.18, 0.12);
  });

  return (
    <group ref={groupRef} position={[-12, 9.2, -46]}>
      <primitive object={model} />
    </group>
  );
}

/**
 * Distinct, non-duplicated NASA spacecraft along the Projects & Lunar orbital corridor:
 * - TRMM (Earth Observation / AgriPulse)
 * - Hubble Space Telescope (Systems / UniFlow)
 * - LRO (Lunar Reconnaissance Orbiter / ODOS POS & Study)
 */
function OrbitalFleet({ scrollProgressRef, activeProjectId, onSelectProject, reducedMotion }) {
  const fleetRef = useRef(null);
  const hubbleGltf = useGLTF('./models/hubble.glb');
  const lroGltf = useGLTF('./models/lro.glb');
  const trmmGltf = useGLTF('./models/trmm.glb');

  const hubbleModel = useMemo(() => prepareNormalizedModel(hubbleGltf.scene, 2.8), [hubbleGltf.scene]);
  const lroModel = useMemo(() => prepareNormalizedModel(lroGltf.scene, 2.3), [lroGltf.scene]);
  const trmmModel = useMemo(() => prepareNormalizedModel(trmmGltf.scene, 2.4), [trmmGltf.scene]);

  useFrame(({ clock }) => {
    if (!fleetRef.current) return;
    const progress = scrollProgressRef ? scrollProgressRef.current : 0;
    fleetRef.current.visible = progress > 0.32;
    if (!reducedMotion && fleetRef.current.visible) {
      fleetRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.25) * 0.14;
    }
  });

  const handleClick = (id) => (e) => {
    e.stopPropagation();
    if (onSelectProject) onSelectProject(id);
  };

  const setCursor = (val) => () => {
    document.body.style.cursor = val;
  };

  return (
    <group ref={fleetRef} visible={false}>
      {/* NASA TRMM — Earth Observation (AgriPulse) */}
      <group
        position={[11.0, 8.2, -31.0]}
        rotation={[0.25, -0.6, 0.12]}
        scale={activeProjectId === 'agripulse-app' ? 0.62 : 0.54}
        onClick={handleClick('agripulse-app')}
        onPointerOver={setCursor('pointer')}
        onPointerOut={setCursor('auto')}
      >
        <primitive object={trmmModel} />
      </group>

      {/* NASA Hubble Space Telescope (UniFlow) */}
      <group
        position={[16.8, 6.2, -34.0]}
        rotation={[0.2, -0.82, -0.24]}
        scale={activeProjectId === 'uniflow-system' ? 0.66 : 0.58}
        onClick={handleClick('uniflow-system')}
        onPointerOver={setCursor('pointer')}
        onPointerOut={setCursor('auto')}
      >
        <primitive object={hubbleModel} />
      </group>

      {/* NASA Lunar Reconnaissance Orbiter (ODOS / Lunar Approach) */}
      <group
        position={[13.2, 4.6, -37.0]}
        rotation={[-0.18, -0.45, 0.16]}
        scale={
          activeProjectId === 'odos-pos-system' || activeProjectId === 'odos-study-app'
            ? 0.64
            : 0.54
        }
        onClick={handleClick('odos-pos-system')}
        onPointerOver={setCursor('pointer')}
        onPointerOut={setCursor('auto')}
      >
        <primitive object={lroModel} />
      </group>
    </group>
  );
}

export default function Satellites({
  isMobile = false,
  reducedMotion = false,
  scrollProgressRef,
  introProgressRef,
  activeProjectId = null,
  onSelectProject,
}) {
  return (
    <group>
      <HeroSatellite
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        introProgressRef={introProgressRef}
      />
      <DistantISS reducedMotion={reducedMotion} />
      <OrbitalFleet
        scrollProgressRef={scrollProgressRef}
        activeProjectId={activeProjectId}
        onSelectProject={onSelectProject}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

useGLTF.preload('./models/jason2.glb');
useGLTF.preload('./models/iss.glb');
useGLTF.preload('./models/hubble.glb');
useGLTF.preload('./models/lro.glb');
useGLTF.preload('./models/trmm.glb');
