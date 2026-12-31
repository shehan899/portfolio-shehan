import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { EARTH_POSITION, EARTH_RADIUS } from './orbitalConfig';

const starVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;

  varying float vAlpha;
  varying vec3 vColor;

  uniform float uPixelRatio;

  void main() {
    vAlpha = aAlpha;
    vColor = aColor;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(aSize * uPixelRatio * (120.0 / max(-mvPosition.z, 25.0)), 1.0, 3.4);
  }
`;

const starFragmentShader = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered);
    if (dist > 0.5) discard;

    float core = smoothstep(0.5, 0.04, dist);
    float alpha = pow(core, 2.0) * vAlpha;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

const meteorVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const meteorFragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    // Tapered photographic meteor: bright leading head (vUv.x -> 1) fading into thin tail (vUv.x -> 0)
    float along = smoothstep(0.0, 0.92, vUv.x);
    float head = exp(-pow((vUv.x - 0.94) * 14.0, 2.0));
    float across = exp(-pow((vUv.y - 0.5) * 6.5, 2.0));
    float alpha = (along * 0.55 + head * 1.15) * across * uOpacity;
    vec3 col = mix(vec3(0.55, 0.85, 1.0), vec3(1.0, 0.96, 0.88), head);
    gl_FragColor = vec4(col, alpha);
  }
`;

function createNaturalStarData(count, minRadius, maxRadius) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);

  const starColors = [
    new THREE.Color('#F5F7FA'),
    new THREE.Color('#CBE4FF'),
    new THREE.Color('#8DD8F8'),
    new THREE.Color('#FFF1DC'),
    new THREE.Color('#FFD9A8'),
  ];

  for (let i = 0; i < count; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const r = minRadius + Math.random() * (maxRadius - minRadius);

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    // Restrained natural magnitude distribution
    const mag = Math.pow(Math.random(), 5.4);
    sizes[i] = 0.75 + mag * 2.2;
    alphas[i] = 0.12 + mag * 0.72;

    const c = starColors[Math.floor(Math.random() * starColors.length)];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  return { positions, colors, sizes, alphas };
}

/**
 * Rare, subtle, short-lived meteor streak near Earth's atmospheric horizon.
 */
function AtmosphericMeteor({ reducedMotion = false }) {
  const meshRef = useRef(null);
  const stateRef = useRef({
    active: false,
    timer: 7.5,
    progress: 0,
    start: new THREE.Vector3(),
    end: new THREE.Vector3(),
  });

  const uniforms = useMemo(() => ({ uOpacity: { value: 0 } }), []);

  useFrame(({ camera }, delta) => {
    if (reducedMotion || !meshRef.current) return;
    const dt = Math.min(delta, 0.05);
    const s = stateRef.current;

    if (!s.active) {
      s.timer -= dt;
      meshRef.current.visible = false;
      if (s.timer <= 0) {
        s.active = true;
        s.progress = 0;
        const side = (Math.random() - 0.5) * 22;
        const entryY = EARTH_POSITION.y + EARTH_RADIUS + 4.8 + Math.random() * 4.0;
        const entryZ = -28 - Math.random() * 14;
        s.start.set(side, entryY + 2.4, entryZ);
        s.end.set(side - 6.5, entryY - 2.6, entryZ - 1.5);
      }
      return;
    }

    s.progress += dt * 1.45;
    if (s.progress >= 1) {
      s.active = false;
      s.timer = 13 + Math.random() * 16;
      meshRef.current.visible = false;
      return;
    }

    meshRef.current.visible = true;
    meshRef.current.position.lerpVectors(s.start, s.end, s.progress);
    meshRef.current.lookAt(camera.position);
    meshRef.current.rotateZ(-0.68);
    if (meshRef.current.material?.uniforms?.uOpacity) {
      meshRef.current.material.uniforms.uOpacity.value = Math.sin(s.progress * Math.PI) * 0.9;
    }
  });

  return (
    <mesh ref={meshRef} visible={false}>
      <planeGeometry args={[3.4, 0.14]} />
      <shaderMaterial
        vertexShader={meteorVertexShader}
        fragmentShader={meteorFragmentShader}
        uniforms={uniforms}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function Starfield({ isMobile = false, reducedMotion = false }) {
  const skyRef = useRef(null);
  const milkyWayMap = useLoader(THREE.TextureLoader, './textures/milky_way_2k.jpg');

  const count = isMobile ? 900 : 2200;
  const starData = useMemo(() => createNaturalStarData(count, 115, 200), [count]);

  const starUniforms = useMemo(
    () => ({
      uPixelRatio: {
        value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1,
      },
    }),
    []
  );

  useFrame((_, delta) => {
    if (reducedMotion || !skyRef.current) return;
    const dt = Math.min(delta, 0.05);
    skyRef.current.rotation.y += dt * 0.0009;
  });

  return (
    <group>
      <group ref={skyRef}>
        {/* Subtle photographic Milky Way background for authentic deep-space depth */}
        <mesh rotation={[0.52, 0.85, 0.38]}>
          <sphereGeometry args={[220, 32, 24]} />
          <meshBasicMaterial
            map={milkyWayMap}
            side={THREE.BackSide}
            transparent
            opacity={0.22}
            depthWrite={false}
          />
        </mesh>

        {/* Natural, restrained round stars */}
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[starData.positions, 3]} />
            <bufferAttribute attach="attributes-aColor" args={[starData.colors, 3]} />
            <bufferAttribute attach="attributes-aSize" args={[starData.sizes, 1]} />
            <bufferAttribute attach="attributes-aAlpha" args={[starData.alphas, 1]} />
          </bufferGeometry>
          <shaderMaterial
            vertexShader={starVertexShader}
            fragmentShader={starFragmentShader}
            uniforms={starUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      <AtmosphericMeteor reducedMotion={reducedMotion} />
    </group>
  );
}
