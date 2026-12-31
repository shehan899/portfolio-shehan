import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { BASE_SUN_DIRECTION, MOON_RADIUS } from './orbitalConfig';

const moonVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;

  void main() {
    vUv = uv;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const moonFragmentShader = /* glsl */ `
  uniform sampler2D uMoonTexture;
  uniform vec3 uSunDir;

  varying vec2 vUv;
  varying vec3 vNormalWorld;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 L = normalize(uSunDir);

    vec3 albedo = texture2D(uMoonTexture, vUv).rgb;
    float ndotl = dot(N, L);
    // Physically believable lunar phase with crisp craters & subtle earthshine on the night hemisphere
    float light = smoothstep(-0.03, 0.16, ndotl) * pow(max(ndotl, 0.0), 0.72);
    vec3 color = albedo * vec3(0.95, 0.97, 1.02) * (light * 1.48 + 0.014);

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export default function Moon({
  isMobile = false,
  orbitPhaseRef,
  sunDirRef,
  scrollProgressRef,
}) {
  const moonGroupRef = useRef(null);
  const moonMap = useLoader(THREE.TextureLoader, './textures/moon_2k.jpg');

  const uniforms = useMemo(
    () => ({
      uMoonTexture: { value: moonMap },
      uSunDir: { value: BASE_SUN_DIRECTION.clone() },
    }),
    [moonMap]
  );

  // Realistic distant Moon in Hero; glides smoothly closer into view during the Education (Lunar Orbit) stop
  useFrame(() => {
    const phase = orbitPhaseRef ? orbitPhaseRef.current : 0;
    const sunDir = sunDirRef ? sunDirRef.current : BASE_SUN_DIRECTION;
    const scroll = scrollProgressRef ? scrollProgressRef.current : 0;
    uniforms.uSunDir.value.copy(sunDir);

    if (moonGroupRef.current) {
      // Smoothly bring the Moon into a calm, softly illuminated hero position for Education (~0.84)
      const lunarFocus = Math.exp(-Math.pow((scroll - 0.84) * 7.5, 2));

      const heroX = isMobile ? 2.4 : 4.6;
      const heroY = isMobile ? 10.6 : 10.2;
      const heroZ = -62.0;

      const eduX = isMobile ? 11.2 : 16.5;
      const eduY = 9.2;
      const eduZ = -38.5;

      const arc = phase * Math.PI * 0.85;
      const orbitOffsetX = Math.sin(arc) * 7.0 * (1 - lunarFocus);
      const orbitOffsetY = -(1 - Math.cos(arc)) * 8.0 * (1 - lunarFocus);

      moonGroupRef.current.position.set(
        THREE.MathUtils.lerp(heroX + orbitOffsetX, eduX, lunarFocus),
        THREE.MathUtils.lerp(heroY + orbitOffsetY, eduY, lunarFocus),
        THREE.MathUtils.lerp(heroZ, eduZ, lunarFocus)
      );

      const scale = THREE.MathUtils.lerp(1.0, isMobile ? 1.55 : 2.15, lunarFocus);
      moonGroupRef.current.scale.setScalar(scale);
      moonGroupRef.current.rotation.y = -0.95 + phase * 0.35;
    }
  });

  const segments = isMobile ? 40 : 64;

  return (
    <group ref={moonGroupRef} position={[4.6, 10.2, -62.0]}>
      <mesh>
        <sphereGeometry args={[MOON_RADIUS, segments, segments]} />
        <shaderMaterial
          vertexShader={moonVertexShader}
          fragmentShader={moonFragmentShader}
          uniforms={uniforms}
        />
      </mesh>
    </group>
  );
}
