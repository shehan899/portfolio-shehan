import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { BASE_SUN_DIRECTION } from './orbitalConfig';

const glareVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const glareFragmentShader = /* glsl */ `
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);

    // Crisp solar core
    float core = exp(-r * r * 68.0);
    // Soft golden corona
    float halo = exp(-r * 3.8) * 0.42;
    // Subtle horizontal anamorphic lens streak (visible mainly at orbital sunrise)
    float streak = exp(-abs(p.y) * 26.0) * exp(-abs(p.x) * 2.6) * 0.48 * uIntensity;

    vec3 coreColor = vec3(1.0, 0.98, 0.92) * core;
    vec3 haloColor = vec3(1.0, 0.71, 0.28) * (halo + streak); // #FFB547 solar gold
    vec3 color = (coreColor + haloColor) * (0.65 + 0.75 * uIntensity);

    float alpha = clamp((core + halo + streak) * (0.65 + 0.55 * uIntensity), 0.0, 1.0);
    if (alpha < 0.005) discard;

    gl_FragColor = vec4(color, alpha);
  }
`;

export default function SunGlare({ sunDirRef }) {
  const meshRef = useRef(null);

  const uniforms = useMemo(
    () => ({
      uIntensity: { value: 0.35 },
    }),
    []
  );

  useFrame(({ camera }) => {
    if (!meshRef.current) return;
    const sunDir = sunDirRef ? sunDirRef.current : BASE_SUN_DIRECTION;

    meshRef.current.position.copy(sunDir).multiplyScalar(135);
    meshRef.current.lookAt(camera.position);

    // Only show soft sunrise lens glare when the sun actually peeks low over the forward horizon
    const isSunrise = sunDir.z < -0.62 && sunDir.y > -0.18 && sunDir.y < 0.14;
    const horizonProximity = isSunrise
      ? 1.0 - THREE.MathUtils.clamp(Math.abs(sunDir.y + 0.02) * 5.5, 0, 1)
      : 0.0;
    meshRef.current.visible = horizonProximity > 0.01;
    if (meshRef.current.material?.uniforms?.uIntensity) {
      meshRef.current.material.uniforms.uIntensity.value = horizonProximity * 1.25;
    }
  });

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[36, 36]} />
      <shaderMaterial
        vertexShader={glareVertexShader}
        fragmentShader={glareFragmentShader}
        uniforms={uniforms}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}
