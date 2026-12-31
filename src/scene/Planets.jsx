import React, { useState } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

// Real naked-eye appearance from LEO: tiny bright pinpoints with subtle authentic color, not giant globes
const PLANETS = [
  {
    name: 'Venus',
    position: [-26, 17.5, -92],
    color: '#FFF6E3',
    coreSize: 0.24,
    haloSize: 0.62,
  },
  {
    name: 'Mars',
    position: [22, 19.2, -96],
    color: '#E69B73',
    coreSize: 0.16,
    haloSize: 0.44,
  },
  {
    name: 'Jupiter',
    position: [-9, 25.0, -104],
    color: '#F5E7CE',
    coreSize: 0.2,
    haloSize: 0.52,
  },
  {
    name: 'Saturn',
    position: [36, 13.8, -102],
    color: '#E6D2A6',
    coreSize: 0.15,
    haloSize: 0.4,
  },
];

function PlanetPoint({ planet }) {
  const [hovered, setHovered] = useState(false);

  return (
    <group position={planet.position}>
      {/* Invisible generous hit sphere so tiny planet points are easy to hover */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[1.6, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Tiny bright planet core */}
      <mesh>
        <sphereGeometry args={[planet.coreSize, 12, 12]} />
        <meshBasicMaterial color={planet.color} />
      </mesh>

      {/* Subtle optical glow halo */}
      <mesh>
        <sphereGeometry args={[planet.haloSize, 12, 12]} />
        <meshBasicMaterial
          color={planet.color}
          transparent
          opacity={hovered ? 0.34 : 0.16}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Clean minimal name label on hover */}
      {hovered && (
        <Html center distanceFactor={60} style={{ pointerEvents: 'none' }}>
          <div className="px-2.5 py-1 rounded-full bg-[#01030A]/85 border border-white/20 text-[11px] font-medium tracking-wider text-[#F4F8FC] whitespace-nowrap shadow-lg">
            {planet.name}
          </div>
        </Html>
      )}
    </group>
  );
}

export default function Planets() {
  return (
    <group>
      {PLANETS.map((planet) => (
        <PlanetPoint key={planet.name} planet={planet} />
      ))}
    </group>
  );
}
