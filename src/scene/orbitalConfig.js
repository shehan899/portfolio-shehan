import * as THREE from 'three';

// Compressed low-Earth orbit period: 180 seconds (3 minutes) per full orbit
export const ORBIT_PERIOD_SECONDS = 180;

// Earth sized & positioned for a wide, sweeping low-orbit curved horizon in the lower ~42%
export const EARTH_RADIUS = 58.0;
export const EARTH_POSITION = new THREE.Vector3(0, -60.5, -14.5);

// Small, realistic naked-eye crescent Moon floating in the pure black sky above Earth's horizon
export const MOON_RADIUS = 1.65;
export const MOON_ORBIT_RADIUS = 74.0;

// Optional query param ?orbit=0..1 to inspect day, sunrise, sunset, or night deterministically
export function getInitialOrbitOverride() {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const val = params.get('orbit');
  if (val === null) return null;
  const num = Number.parseFloat(val);
  return Number.isFinite(num) ? ((num % 1) + 1) % 1 : null;
}

/**
 * Consistent dynamic Sun direction for normalized orbit phase [0, 1):
 * - 0.00: Low grazing sun from far-left/ahead of horizon -> bright sunlit far horizon,
 *         deep dark navy mid-ocean with 3D cloud shadows, near foreground falling into dramatic shadow,
 *         and a crisp left-lit crescent Moon!
 * - 0.25: Bright orbital day
 * - 0.55: Orbital night — Sun behind Earth, glowing Black Marble city lights
 * - 0.82: Orbital sunrise — Sun peeking over the curved blue limb with soft solar glare
 */
export function computeSunDirection(orbitPhase, out = new THREE.Vector3()) {
  const a = orbitPhase * Math.PI * 2;
  // At phase = 0: Sun is low and off-frame to the far left (-0.82, 0.24, -0.52):
  //   - Pure black sky (Sun is off-frame, zero glare artifact over hero text)
  //   - Crisp ~35% left-lit crescent Moon matching the reference photo
  //   - Bright sunlit far horizon with razor-thin blue scattering line, deep navy ocean,
  //     3D cumulus clouds casting shadows, and near foreground falling into dramatic shadow!
  const baseX = -0.82;
  const baseY = 0.24;
  const baseZ = -0.52;

  const cosA = Math.cos(a);
  const sinA = Math.sin(a);
  const x = baseX * cosA - baseZ * sinA * 0.72;
  const y = baseY * cosA + Math.sin(a) * 0.42;
  const z = baseZ * cosA + baseX * sinA * 0.92;
  return out.set(x, y, z).normalize();
}

export const BASE_SUN_DIRECTION = computeSunDirection(0, new THREE.Vector3());

export const ORBITAL_STOPS = [
  { id: 'hero', label: 'Orbit', shortLabel: '01', progress: 0.0 },
  { id: 'about', label: 'About', shortLabel: '02', progress: 0.16 },
  { id: 'skills', label: 'Skills', shortLabel: '03', progress: 0.33 },
  { id: 'experience', label: 'Experience', shortLabel: '04', progress: 0.5 },
  { id: 'projects', label: 'Projects', shortLabel: '05', progress: 0.67 },
  { id: 'education', label: 'Education', shortLabel: '06', progress: 0.84 },
  { id: 'contact', label: 'Contact', shortLabel: '07', progress: 1.0 },
];

// Continuous first-person camera flight path through low Earth orbit
export const CAMERA_POSITION_POINTS = [
  new THREE.Vector3(0.0, 2.4, 11.4),     // 01 Hero: pure black upper sky + curved Earth in lower ~44%
  new THREE.Vector3(-3.8, 3.8, 8.6),     // 02 About: drifting along the sunlit limb
  new THREE.Vector3(-5.4, 8.0, 3.0),     // 03 Skills: rising into deep open starfield
  new THREE.Vector3(-1.8, 8.8, -4.5),    // 04 Experience: orbital station flight corridor
  new THREE.Vector3(3.6, 6.4, -9.5),     // 05 Projects: sweeping past orbital satellites
  new THREE.Vector3(6.8, 7.6, -14.5),    // 06 Education: calm lunar view
  new THREE.Vector3(1.6, 2.6, 10.6),     // 07 Contact: Earth rises back into full view
];

export const CAMERA_LOOKAT_POINTS = [
  new THREE.Vector3(0.0, 2.15, -18.0),   // 01 Hero: level gaze so upper half is pure black sky
  new THREE.Vector3(-1.4, 1.4, -18.0),   // 02 About: Earth horizon sweeping below
  new THREE.Vector3(-4.0, 9.6, -26.0),   // 03 Skills: open starfield
  new THREE.Vector3(0.5, 6.4, -26.0),    // 04 Experience: distant ISS & stations
  new THREE.Vector3(8.5, 5.6, -32.0),    // 05 Projects: Hubble & satellites in sunlight
  new THREE.Vector3(12.0, 8.8, -34.0),   // 06 Education: calm lunar view
  new THREE.Vector3(0.0, 1.6, -18.0),    // 07 Contact: Earth horizon back in view
];

export function detectWebGLSupport() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}
