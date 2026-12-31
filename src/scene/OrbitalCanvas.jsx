import React, { Component, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import Earth from './Earth';
import Moon from './Moon';
import Satellites from './Satellites';
import Starfield from './Starfield';
import Planets from './Planets';
import SunGlare from './SunGlare';
import CameraRig from './CameraRig';
import {
  BASE_SUN_DIRECTION,
  ORBIT_PERIOD_SECONDS,
  computeSunDirection,
  detectWebGLSupport,
  getInitialOrbitOverride,
} from './orbitalConfig';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Advances the living 3-minute orbital clock and drives the single consistent Sun light
 * plus realistic PBR orbital reflections for NASA spacecraft models.
 */
function OrbitalLightingAndClock({ orbitPhaseRef, sunDirRef, reducedMotion }) {
  const dirLightRef = useRef(null);
  const overrideRef = useRef(getInitialOrbitOverride());

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (overrideRef.current !== null) {
      orbitPhaseRef.current = overrideRef.current;
    } else {
      const rate = reducedMotion ? 1 / (ORBIT_PERIOD_SECONDS * 4) : 1 / ORBIT_PERIOD_SECONDS;
      orbitPhaseRef.current = (orbitPhaseRef.current + dt * rate) % 1;
    }

    computeSunDirection(orbitPhaseRef.current, sunDirRef.current);

    if (dirLightRef.current) {
      dirLightRef.current.position.copy(sunDirRef.current).multiplyScalar(110);
    }
  });

  return (
    <>
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="circle"
          intensity={5.4}
          color="#FFF7EA"
          position={[-14, 7, 8]}
          scale={8}
        />
        <Lightformer
          form="rect"
          intensity={1.25}
          color="#FFB547"
          position={[8, 2, 6]}
          scale={[6, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.75}
          color="#4DA8FF"
          position={[0, -12, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[24, 24, 1]}
        />
      </Environment>

      <directionalLight
        ref={dirLightRef}
        position={BASE_SUN_DIRECTION.clone().multiplyScalar(110)}
        intensity={3.5}
        color="#FFF6EA"
      />
      <hemisphereLight args={['#D8E8FF', '#0C1C33', 0.36]} />
    </>
  );
}

function StaticOrbitalFallback() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-[#03060D] pointer-events-none"
    >
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'radial-gradient(1px 1px at 14% 22%, #F5F7FA 100%, transparent), radial-gradient(1.5px 1.5px at 78% 18%, #8DD8F8 100%, transparent), radial-gradient(1px 1px at 42% 35%, #F5F7FA 100%, transparent), radial-gradient(1px 1px at 88% 40%, #FFB547 100%, transparent)',
        }}
      />
      <div
        className="absolute left-1/2 -bottom-[62vh] -translate-x-1/2 w-[170vw] max-w-[2200px] h-[95vh] rounded-[100%] overflow-hidden"
        style={{
          boxShadow:
            '0 -8px 42px rgba(77, 168, 255, 0.45), 0 -2px 12px rgba(141, 216, 248, 0.7)',
          backgroundImage: 'url(./textures/earth_day_2k.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: '72% 45%',
        }}
      />
    </div>
  );
}

export default function OrbitalCanvas({
  scrollProgressRef,
  introProgressRef,
  isMobile,
  reducedMotion,
  activeProjectId,
  onSelectProject,
}) {
  const [webglAvailable, setWebglAvailable] = useState(() => detectWebGLSupport());
  const initialPhase = getInitialOrbitOverride() ?? 0;
  const orbitPhaseRef = useRef(initialPhase);
  const sunDirRef = useRef(computeSunDirection(initialPhase, new THREE.Vector3()));

  useEffect(() => {
    // No forced loading blocker; canvas streams textures immediately
  }, []);

  if (!webglAvailable) {
    return <StaticOrbitalFallback />;
  }

  return (
    <WebGLErrorBoundary fallback={<StaticOrbitalFallback />}>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 w-full h-full bg-[#03060D] select-none"
      >
        <Canvas
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{
            fov: isMobile ? 52 : 42,
            near: 0.1,
            far: 450,
            position: [0, 2.4, 11.4],
          }}
          gl={{
            antialias: !isMobile,
            powerPreference: 'high-performance',
            toneMapping: THREE.AgXToneMapping,
            toneMappingExposure: 1.05,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setWebglAvailable(false);
            });
          }}
        >
          <color attach="background" args={['#03060D']} />

          <OrbitalLightingAndClock
            orbitPhaseRef={orbitPhaseRef}
            sunDirRef={sunDirRef}
            reducedMotion={reducedMotion}
          />

          <Suspense fallback={null}>
            <Starfield isMobile={isMobile} reducedMotion={reducedMotion} />
            <Planets />
            <SunGlare sunDirRef={sunDirRef} />
            <Earth
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              orbitPhaseRef={orbitPhaseRef}
              sunDirRef={sunDirRef}
            />
            <Moon
              isMobile={isMobile}
              orbitPhaseRef={orbitPhaseRef}
              sunDirRef={sunDirRef}
              scrollProgressRef={scrollProgressRef}
            />
            <Satellites
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              scrollProgressRef={scrollProgressRef}
              introProgressRef={introProgressRef}
              activeProjectId={activeProjectId}
              onSelectProject={onSelectProject}
            />
          </Suspense>

          <CameraRig
            scrollProgressRef={scrollProgressRef}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
