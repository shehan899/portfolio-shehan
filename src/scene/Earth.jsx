import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import {
  BASE_SUN_DIRECTION,
  EARTH_POSITION,
  EARTH_RADIUS,
} from './orbitalConfig';

const earthVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vPositionWorld;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vPositionWorld = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const earthFragmentShader = /* glsl */ `
  uniform sampler2D uDayTexture;
  uniform sampler2D uNightTexture;
  uniform sampler2D uSpecularTexture;
  uniform sampler2D uNormalTexture;
  uniform sampler2D uCloudsTexture;
  uniform vec3 uSunDir;
  uniform float uCloudDrift;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vPositionWorld;

  void main() {
    vec3 Ngeom = normalize(vNormalWorld);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(cameraPosition - vPositionWorld);

    vec3 daySample = texture2D(uDayTexture, vUv).rgb;
    vec3 nightSample = texture2D(uNightTexture, vUv).rgb;
    float specMask = texture2D(uSpecularTexture, vUv).r;
    vec3 normalMap = texture2D(uNormalTexture, vUv).rgb * 2.0 - 1.0;

    // Analytical NaN-free sphere tangent frame
    vec3 upRef = abs(Ngeom.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 T = normalize(cross(upRef, Ngeom));
    vec3 B = cross(Ngeom, T);
    float landRelief = 0.55 * (1.0 - specMask * 0.92);
    vec3 N = normalize(Ngeom + (T * normalMap.x + B * normalMap.y) * landRelief);

    float ndotlGeom = dot(Ngeom, L);
    float ndotl = dot(N, L);

    // High-contrast orbital solar terminator: near side falls dramatically into dark shadow
    float dayFactor = smoothstep(-0.16, 0.14, ndotlGeom);
    float nightFactor = 1.0 - smoothstep(-0.22, 0.06, ndotlGeom);

    // Rich deep dark navy ocean (no washed-out grey haze!) + crisp photographic continents
    vec3 deepOcean = vec3(0.005, 0.022, 0.068);
    vec3 richDay = pow(daySample, vec3(1.32)) * 0.88;
    vec3 surfaceAlbedo = mix(richDay, mix(deepOcean, richDay * vec3(0.32, 0.56, 0.95), 0.28), specMask);

    // Project real cloud shadows onto Earth's surface by offsetting cloud UV opposite to sun tangent
    vec2 sunUvOffset = vec2(dot(L, T), dot(L, B)) * 0.0036;
    vec2 cloudShadowUv = vec2(vUv.x - uCloudDrift, vUv.y) + sunUvOffset;
    float cloudShadowSample = texture2D(uCloudsTexture, cloudShadowUv).r;
    float cloudShadow = 1.0 - smoothstep(0.12, 0.76, cloudShadowSample) * 0.76 * dayFactor;

    // Dramatic foreground shadow falloff: near side falls cleanly into deep orbital shadow
    float viewGrazing = 1.0 - max(dot(Ngeom, V), 0.0);
    float nearFalloff = smoothstep(0.08, 0.52, viewGrazing);

    // Strong contrast directional lighting (no milky ambient lift)
    float diffuse = pow(max(ndotl, 0.0), 0.92);
    vec3 litDay = surfaceAlbedo * (diffuse * 1.48 + 0.003) * cloudShadow * (0.28 + 0.78 * nearFalloff);

    // Soft metallic solar reflection on deep navy ocean
    vec3 H = normalize(L + V);
    float specTight = pow(max(dot(Ngeom, H), 0.0), 96.0) * 0.58;
    float specSoft = pow(max(dot(Ngeom, H), 0.0), 16.0) * 0.18;
    float oceanSun = specMask * smoothstep(-0.08, 0.28, ndotlGeom) * cloudShadow;
    litDay += vec3(0.68, 0.84, 1.0) * (specTight + specSoft) * oceanSun;

    // Warm golden NASA Black Marble city lights emerging strictly on the dark night hemisphere
    vec3 cityLights = pow(nightSample, vec3(1.12)) * vec3(1.0, 0.76, 0.40) * 2.2 * nightFactor;
    vec3 nightBase = deepOcean * 0.025 * nightFactor;

    // Subtle warm solar-gold scatter right at the terminator
    float twilight = exp(-pow((ndotlGeom + 0.04) * 10.5, 2.0));
    vec3 twilightBand = vec3(0.95, 0.52, 0.22) * twilight * 0.10;

    // Crisp, thin bright blue atmospheric scattering line tightly concentrated at the horizon
    float tightHorizon = pow(viewGrazing, 6.2);
    float outerEdge = pow(viewGrazing, 12.5);
    float sunLitLimb = smoothstep(-0.28, 0.20, ndotlGeom);
    vec3 limbScatter = mix(vec3(0.10, 0.48, 1.0), vec3(0.82, 0.95, 1.0), outerEdge)
      * (tightHorizon * 0.65 + outerEdge * 1.45) * (0.04 + 1.12 * sunLitLimb);

    vec3 color = mix(nightBase + cityLights, litDay, dayFactor) + twilightBand + limbScatter;

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const cloudsVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vPositionWorld;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vPositionWorld = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const cloudsFragmentShader = /* glsl */ `
  uniform sampler2D uCloudsTexture;
  uniform vec3 uSunDir;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vPositionWorld;

  void main() {
    vec3 Ngeom = normalize(vNormalWorld);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(cameraPosition - vPositionWorld);

    // Sample cloud density + finite-difference neighbors to compute real 3D cumulus bump normals!
    float epsU = 0.00055;
    float epsV = 0.0011;
    float cCenter = texture2D(uCloudsTexture, vUv).r;
    float density = smoothstep(0.12, 0.86, cCenter);
    if (density < 0.015) discard;

    float cRight = texture2D(uCloudsTexture, vUv + vec2(epsU, 0.0)).r;
    float cUp = texture2D(uCloudsTexture, vUv + vec2(0.0, epsV)).r;

    vec3 upRef = abs(Ngeom.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 T = normalize(cross(upRef, Ngeom));
    vec3 B = cross(Ngeom, T);

    // Perturbed 3D cloud normal gives dramatic sunlit rims and cool-blue undersides
    float dU = (cRight - cCenter) * 9.5;
    float dV = (cUp - cCenter) * 9.5;
    vec3 Ncloud = normalize(Ngeom - T * dU - B * dV);

    float ndotlGeom = dot(Ngeom, L);
    float ndotlCloud = dot(Ncloud, L);

    float dayLight = smoothstep(-0.18, 0.16, ndotlGeom);
    float cloudSun = clamp(ndotlCloud * 1.45 + 0.15, 0.0, 1.0);
    float twilight = exp(-pow((ndotlGeom + 0.03) * 9.5, 2.0));

    // Sunlit cloud crests are bright crisp white with subtle warm gold on grazing tops;
    // shadowed sides drop to deep slate-navy for genuine 3D orbital depth!
    float grazing = 1.0 - max(dot(Ngeom, V), 0.0);
    float nearFalloff = smoothstep(0.06, 0.52, grazing);
    vec3 shadowCol = vec3(0.02, 0.05, 0.12);
    vec3 litCol = vec3(0.97, 0.98, 1.0);
    vec3 warmCrest = vec3(1.0, 0.80, 0.56) * pow(cloudSun, 2.4) * (0.22 + 0.45 * twilight);

    vec3 dayCloud = (mix(shadowCol, litCol, pow(cloudSun, 0.85)) * (0.14 + 1.15 * max(ndotlGeom + 0.14, 0.0)) + warmCrest)
      * (0.22 + 0.82 * nearFalloff);
    vec3 nightCloud = vec3(0.004, 0.009, 0.02);
    vec3 cloudColor = mix(nightCloud, dayCloud, dayLight);

    // Crisp atmospheric blue scatter near the far horizon
    cloudColor = mix(cloudColor, vec3(0.58, 0.85, 1.0), pow(grazing, 4.2) * dayLight * 0.48);

    float alpha = density * mix(0.06, 0.86, dayLight);

    gl_FragColor = vec4(cloudColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const atmosphereVertexShader = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vPositionWorld;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vPositionWorld = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 uSunDir;

  varying vec3 vNormalWorld;
  varying vec3 vPositionWorld;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vPositionWorld);
    vec3 L = normalize(uSunDir);

    // Razor-thin, crisp bright blue atmospheric line on the horizon fading sharply into pure black
    float ndotv = dot(N, V);
    float radial = clamp(-ndotv / 0.21, 0.0, 1.0);
    float sharpBand = pow(radial, 3.2) * smoothstep(0.0, 0.18, radial);

    float ndotl = dot(N, L);
    float sunLit = smoothstep(-0.30, 0.22, ndotl);
    float sunriseWarmth = exp(-pow((ndotl + 0.05) * 7.5, 2.0));

    vec3 deepBlue = vec3(0.08, 0.44, 1.0);
    vec3 brightBlue = vec3(0.30, 0.68, 1.0);  // #4DA8FF
    vec3 crispIce = vec3(0.75, 0.92, 1.0);    // bright white-blue inner horizon line

    vec3 color = mix(deepBlue, brightBlue, smoothstep(0.0, 0.65, radial));
    color = mix(color, crispIce, pow(radial, 3.5));
    color += vec3(1.0, 0.68, 0.30) * sunriseWarmth * 0.22;

    float intensity = sharpBand * (0.04 + 1.08 * sunLit);
    gl_FragColor = vec4(color * intensity, intensity);
  }
`;

export default function Earth({
  isMobile = false,
  reducedMotion = false,
  orbitPhaseRef,
  sunDirRef,
}) {
  const { gl } = useThree();
  const earthGroupRef = useRef(null);
  const earthMeshRef = useRef(null);
  const cloudsRef = useRef(null);
  const cloudDriftRef = useRef(0);

  const useHighRes = !isMobile && (gl?.capabilities?.maxTextureSize ?? 4096) >= 8192;
  const dayUrl = useHighRes ? './textures/earth_day_8k.jpg' : './textures/earth_day_2k.jpg';
  const nightUrl = useHighRes ? './textures/earth_night_8k.jpg' : './textures/earth_night_2k.jpg';
  const cloudsUrl = useHighRes ? './textures/earth_clouds_8k.jpg' : './textures/earth_clouds_2k.jpg';

  const [dayMap, nightMap, cloudsMap, specularMap, normalMap] = useLoader(THREE.TextureLoader, [
    dayUrl,
    nightUrl,
    cloudsUrl,
    './textures/earth_specular.jpg',
    './textures/earth_normal.jpg',
  ]);

  useEffect(() => {
    const aniso = isMobile ? 2 : Math.min(8, gl?.capabilities?.getMaxAnisotropy?.() || 4);
    const list = [
      { tex: dayMap, srgb: true },
      { tex: nightMap, srgb: true },
      { tex: cloudsMap, srgb: false },
      { tex: specularMap, srgb: false },
      { tex: normalMap, srgb: false },
    ];
    list.forEach(({ tex, srgb }) => {
      if (!tex) return;
      tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      tex.anisotropy = aniso;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.needsUpdate = true;
    });
  }, [dayMap, nightMap, cloudsMap, specularMap, normalMap, isMobile, gl]);

  const earthUniforms = useMemo(
    () => ({
      uDayTexture: { value: dayMap },
      uNightTexture: { value: nightMap },
      uSpecularTexture: { value: specularMap },
      uNormalTexture: { value: normalMap },
      uCloudsTexture: { value: cloudsMap },
      uSunDir: { value: BASE_SUN_DIRECTION.clone() },
      uCloudDrift: { value: 0 },
    }),
    [dayMap, nightMap, specularMap, normalMap, cloudsMap]
  );

  const cloudsUniforms = useMemo(
    () => ({
      uCloudsTexture: { value: cloudsMap },
      uSunDir: { value: BASE_SUN_DIRECTION.clone() },
    }),
    [cloudsMap]
  );

  const atmosphereUniforms = useMemo(
    () => ({
      uSunDir: { value: BASE_SUN_DIRECTION.clone() },
    }),
    []
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const phase = orbitPhaseRef ? orbitPhaseRef.current : 0;
    const sunDir = sunDirRef ? sunDirRef.current : BASE_SUN_DIRECTION;

    earthUniforms.uSunDir.value.copy(sunDir);
    cloudsUniforms.uSunDir.value.copy(sunDir);
    atmosphereUniforms.uSunDir.value.copy(sunDir);

    // Continuous 3-minute LEO orbital ground track starting over Indian Ocean / Sri Lanka
    if (earthGroupRef.current) {
      earthGroupRef.current.rotation.y = 2.62 + phase * Math.PI * 2;
    }

    if (cloudsRef.current && !reducedMotion) {
      const step = dt * 0.0018;
      cloudsRef.current.rotation.y += step;
      cloudDriftRef.current = (cloudDriftRef.current + step / (Math.PI * 2)) % 1;
      if (earthMeshRef.current?.material?.uniforms?.uCloudDrift) {
        earthMeshRef.current.material.uniforms.uCloudDrift.value = cloudDriftRef.current;
      }
    }
  });

  const segments = isMobile ? 56 : 104;

  return (
    <group position={EARTH_POSITION} rotation={[-0.74, 0, -0.05]}>
      <group ref={earthGroupRef} rotation={[0, 2.62, 0]}>
        <mesh ref={earthMeshRef}>
          <sphereGeometry args={[EARTH_RADIUS, segments, segments]} />
          <shaderMaterial
            vertexShader={earthVertexShader}
            fragmentShader={earthFragmentShader}
            uniforms={earthUniforms}
          />
        </mesh>

        {/* Separate high-res 3D-shaded cloud shell casting shadows on Earth below */}
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[EARTH_RADIUS * 1.0042, segments, segments]} />
          <shaderMaterial
            vertexShader={cloudsVertexShader}
            fragmentShader={cloudsFragmentShader}
            uniforms={cloudsUniforms}
            transparent
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Thin crisp bright blue atmospheric scattering line fading sharply into black */}
      <mesh>
        <sphereGeometry
          args={[
            EARTH_RADIUS * 1.015,
            Math.max(44, segments - 24),
            Math.max(44, segments - 24),
          ]}
        />
        <shaderMaterial
          vertexShader={atmosphereVertexShader}
          fragmentShader={atmosphereFragmentShader}
          uniforms={atmosphereUniforms}
          side={THREE.BackSide}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
