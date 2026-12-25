import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Theme3DConfig } from '../../types';

interface Scene3DProps {
  config: Theme3DConfig;
}

// 1. Chandelier Component with dynamic point light
const Chandelier: React.FC<{ position: [number, number, number]; color: string }> = ({
  position,
  color,
}) => {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.05;
    }
  });

  return (
    <group ref={ref} position={position}>
      {/* Central chain */}
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 2.4, 8]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Upper Tier */}
      <mesh position={[0, 0, 0]}>
        <torusGeometry args={[0.7, 0.05, 12, 32]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Lower Tier */}
      <mesh position={[0, -0.4, 0]}>
        <torusGeometry args={[1.1, 0.06, 12, 32]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Crystal pendants */}
      {[-0.6, 0, 0.6].map((x, i) => (
        <mesh key={i} position={[x, -0.7, 0]}>
          <coneGeometry args={[0.08, 0.4, 6]} />
          <meshPhysicalMaterial
            color="#FFFFFF"
            transmission={0.8}
            opacity={1}
            roughness={0.1}
            ior={1.5}
          />
        </mesh>
      ))}
      {/* Chandelier point light */}
      <pointLight color={color} intensity={1.5} distance={8} decay={2} position={[0, -0.2, 0]} />
    </group>
  );
};

// 2. Balloon Arch Component
const BalloonArch: React.FC<{ primaryColor: string; secondaryColor: string }> = ({
  primaryColor,
  secondaryColor,
}) => {
  const count = 18;
  const radius = 4.2;

  return (
    <group position={[0, 0, 3]}>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (Math.PI / (count - 1)) * i;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * (radius * 0.9);
        const isPrimary = i % 2 === 0;

        return (
          <group key={i} position={[x, y, 0]}>
            <mesh>
              <sphereGeometry args={[0.42, 16, 16]} />
              <meshStandardMaterial
                color={isPrimary ? primaryColor : secondaryColor}
                roughness={0.3}
                metalness={0.1}
              />
            </mesh>
            {/* Cluster companion */}
            <mesh position={[0.2, -0.15, 0.15]}>
              <sphereGeometry args={[0.3, 16, 16]} />
              <meshStandardMaterial
                color={isPrimary ? secondaryColor : '#FFFDF9'}
                roughness={0.3}
                metalness={0.1}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

// 3. Stage Backdrop Component
const StageBackdrop: React.FC<{
  style: Theme3DConfig['backdropStyle'];
  primaryColor: string;
  secondaryColor: string;
}> = ({ style, primaryColor, secondaryColor }) => {
  if (style === 'flower-wall') {
    return (
      <group position={[0, 2.5, -4]}>
        {/* Main Wall Base */}
        <mesh>
          <boxGeometry args={[10, 5, 0.4]} />
          <meshStandardMaterial color={primaryColor} roughness={0.8} />
        </mesh>
        {/* Decorative floral grid accents */}
        {[-3, -1.5, 0, 1.5, 3].map((x, i) => (
          <mesh key={i} position={[x, 0.5, 0.25]}>
            <boxGeometry args={[1.2, 3.8, 0.1]} />
            <meshStandardMaterial color={secondaryColor} roughness={0.5} />
          </mesh>
        ))}
      </group>
    );
  }

  if (style === 'wooden-arch') {
    return (
      <group position={[0, 2.5, -4]}>
        {/* Wooden Frame */}
        <mesh position={[-3, 0, 0]}>
          <boxGeometry args={[0.3, 5, 0.3]} />
          <meshStandardMaterial color="#5A3414" roughness={0.7} />
        </mesh>
        <mesh position={[3, 0, 0]}>
          <boxGeometry args={[0.3, 5, 0.3]} />
          <meshStandardMaterial color="#5A3414" roughness={0.7} />
        </mesh>
        <mesh position={[0, 2.35, 0]}>
          <boxGeometry args={[6.3, 0.3, 0.3]} />
          <meshStandardMaterial color="#5A3414" roughness={0.7} />
        </mesh>
        {/* Pampas / Fabric Draping */}
        <mesh position={[0, 1.2, -0.05]}>
          <planeGeometry args={[5.8, 2.8]} />
          <meshStandardMaterial color={secondaryColor} transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      </group>
    );
  }

  if (style === 'led-screen') {
    return (
      <group position={[0, 2.8, -4]}>
        {/* LED Frame */}
        <mesh>
          <boxGeometry args={[11, 5.2, 0.3]} />
          <meshStandardMaterial color="#111111" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Glowing Digital Surface */}
        <mesh position={[0, 0, 0.16]}>
          <planeGeometry args={[10.6, 4.8]} />
          <meshBasicMaterial color={primaryColor} />
        </mesh>
      </group>
    );
  }

  if (style === 'fairy-lights') {
    return (
      <group position={[0, 2.5, -4]}>
        {/* Dark Backing */}
        <mesh>
          <boxGeometry args={[10, 5, 0.2]} />
          <meshStandardMaterial color="#1C1613" />
        </mesh>
        {/* Fairy light strings */}
        {Array.from({ length: 9 }).map((_, i) => (
          <group key={i} position={[(i - 4) * 1.1, 0, 0.15]}>
            {Array.from({ length: 8 }).map((__, j) => (
              <mesh key={j} position={[0, (j - 3.5) * 0.6, 0]}>
                <sphereGeometry args={[0.06, 8, 8]} />
                <meshBasicMaterial color="#FFF5D6" />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    );
  }

  // Default: Draped Curtains
  return (
    <group position={[0, 2.5, -4]}>
      {/* Central Drapery */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[10, 5, 0.3]} />
        <meshStandardMaterial color={primaryColor} roughness={0.6} />
      </mesh>
      {/* Side Velvet Swags */}
      <mesh position={[-3.6, 0, 0.2]}>
        <cylinderGeometry args={[0.9, 1.1, 5, 16]} />
        <meshStandardMaterial color={secondaryColor} roughness={0.4} />
      </mesh>
      <mesh position={[3.6, 0, 0.2]}>
        <cylinderGeometry args={[0.9, 1.1, 5, 16]} />
        <meshStandardMaterial color={secondaryColor} roughness={0.4} />
      </mesh>
    </group>
  );
};

// 4. Furniture Arrangement Component
const FurnitureSetup: React.FC<{
  style: Theme3DConfig['furnitureStyle'];
  primaryColor: string;
  secondaryColor: string;
}> = ({ style, primaryColor, secondaryColor }) => {
  if (style === 'royal-throne') {
    return (
      <group position={[0, 0.6, -2.2]}>
        {/* Groom & Bride Throne Base */}
        {[-1.1, 1.1].map((x, i) => (
          <group key={i} position={[x, 0, 0]}>
            {/* Seat */}
            <mesh position={[0, 0.4, 0]}>
              <boxGeometry args={[1.2, 0.3, 1.1]} />
              <meshStandardMaterial color={secondaryColor} roughness={0.4} />
            </mesh>
            {/* High Backrest */}
            <mesh position={[0, 1.4, -0.45]}>
              <boxGeometry args={[1.2, 1.8, 0.2]} />
              <meshStandardMaterial color={primaryColor} roughness={0.4} />
            </mesh>
            {/* Golden Carved Trim */}
            <mesh position={[0, 2.35, -0.45]}>
              <sphereGeometry args={[0.3, 12, 12]} />
              <meshStandardMaterial color="#EAA13A" metalness={0.9} roughness={0.2} />
            </mesh>
            {/* Armrests */}
            <mesh position={[-0.55, 0.7, 0]}>
              <boxGeometry args={[0.15, 0.4, 0.9]} />
              <meshStandardMaterial color="#EAA13A" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[0.55, 0.7, 0]}>
              <boxGeometry args={[0.15, 0.4, 0.9]} />
              <meshStandardMaterial color="#EAA13A" metalness={0.8} roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (style === 'traditional-baithak') {
    return (
      <group position={[0, 0.5, -2.2]}>
        {/* Floor Mattress (Gaddi) */}
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[4.2, 0.3, 2.2]} />
          <meshStandardMaterial color={secondaryColor} roughness={0.6} />
        </mesh>
        {/* Bolsters (Gau Takiyas) */}
        <mesh position={[-1.7, 0.45, -0.6]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.25, 0.25, 1.4, 16]} />
          <meshStandardMaterial color={primaryColor} roughness={0.5} />
        </mesh>
        <mesh position={[1.7, 0.45, -0.6]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.25, 0.25, 1.4, 16]} />
          <meshStandardMaterial color={primaryColor} roughness={0.5} />
        </mesh>
        {/* Center Low Coffee/Pooja Chawki */}
        <mesh position={[0, 0.25, 0.5]}>
          <boxGeometry args={[1.5, 0.35, 0.8]} />
          <meshStandardMaterial color="#5A3414" roughness={0.4} />
        </mesh>
      </group>
    );
  }

  if (style === 'lounge') {
    return (
      <group position={[0, 0.6, -2.2]}>
        {/* Modern Curved Sofa */}
        <mesh position={[0, 0.35, 0]}>
          <boxGeometry args={[4.5, 0.4, 1.4]} />
          <meshStandardMaterial color={secondaryColor} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.9, -0.55]}>
          <boxGeometry args={[4.5, 0.9, 0.3]} />
          <meshStandardMaterial color={primaryColor} roughness={0.5} />
        </mesh>
      </group>
    );
  }

  // Default: Banquet Setup
  return (
    <group position={[0, 0.6, -2.2]}>
      {/* Center Table */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[1.4, 1.4, 0.8, 32]} />
        <meshStandardMaterial color={primaryColor} roughness={0.5} />
      </mesh>
      {/* Surrounding Chairs */}
      {[-2, 2].map((x, i) => (
        <mesh key={i} position={[x, 0.4, 0]}>
          <boxGeometry args={[0.6, 0.8, 0.6]} />
          <meshStandardMaterial color={secondaryColor} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
};

export const Scene3D: React.FC<Scene3DProps> = ({ config }) => {
  // Determine lighting color
  const lightColors = {
    warm: '#FFE8CC',
    cool: '#E0F2FE',
    golden: '#FCD34D',
    dramatic: '#F472B6',
    festive: '#FBBF24',
  };

  const currentLightColor = lightColors[config.lightingType] || '#FFE8CC';

  return (
    <>
      {/* Ambient Lighting */}
      <ambientLight color={currentLightColor} intensity={config.lightingIntensity * 0.6} />

      {/* Main Key Stage Light */}
      <spotLight
        position={[0, 10, 6]}
        angle={0.65}
        penumbra={0.7}
        intensity={config.lightingIntensity * 2.2}
        color={currentLightColor}
        castShadow
      />

      {/* Rim Fill Light */}
      <directionalLight position={[-6, 8, -4]} intensity={config.lightingIntensity * 0.8} color="#FFFFFF" />

      {/* 1. Floor Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color={config.floorColor} roughness={0.6} metalness={0.1} />
      </mesh>

      {/* 2. Red / Accent Carpet Runner */}
      {config.hasCarpet && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1]}>
          <planeGeometry args={[4.5, 14]} />
          <meshStandardMaterial color={config.carpetColor} roughness={0.8} />
        </mesh>
      )}

      {/* 3. Main Stage Platform */}
      <group position={[0, 0.25, -2.5]}>
        {/* Tier 1 Base */}
        <mesh receiveShadow castShadow>
          <boxGeometry args={[12, 0.5, 6]} />
          <meshStandardMaterial color="#2B1A0D" roughness={0.4} />
        </mesh>
        {/* Tier 2 Inner Platform */}
        <mesh position={[0, 0.35, 0]} receiveShadow castShadow>
          <boxGeometry args={[11, 0.2, 5.2]} />
          <meshStandardMaterial color={config.primaryColor} roughness={0.5} />
        </mesh>
      </group>

      {/* 4. Backdrop */}
      <StageBackdrop
        style={config.backdropStyle}
        primaryColor={config.primaryColor}
        secondaryColor={config.secondaryColor}
      />

      {/* 5. Furniture */}
      <FurnitureSetup
        style={config.furnitureStyle}
        primaryColor={config.primaryColor}
        secondaryColor={config.secondaryColor}
      />

      {/* 6. Chandelier (if enabled) */}
      {config.hasChandeliers && (
        <Chandelier position={[0, 4.5, -1.8]} color={currentLightColor} />
      )}

      {/* 7. Balloon Arch (if enabled) */}
      {config.hasBalloons && (
        <BalloonArch primaryColor={config.primaryColor} secondaryColor={config.secondaryColor} />
      )}
    </>
  );
};
