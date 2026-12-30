import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useCrochetYarnMaterial } from '../materials/CrochetMaterial';

export interface Daisy3DProps {
  id?: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  selected?: boolean;
  onSelect?: (id: string) => void;
}

/**
 * Procedural small white crochet daisy with rounded plump yarn petals,
 * bright yellow puff-stitch centre dome, and dark green backing calyx.
 */
export function Daisy3D({
  id = 'daisy-1',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  onSelect,
}: Daisy3DProps) {
  const petalWhite = useCrochetYarnMaterial('#F8F5EE', {
    roughness: 0.9,
    sheen: 0.42,
    bumpScale: 0.05,
  });
  const centerYellow = useCrochetYarnMaterial('#F2C22C', {
    roughness: 0.93,
    sheen: 0.36,
    bumpScale: 0.055,
  });
  const calyxMat = useCrochetYarnMaterial('#245030', {
    roughness: 0.92,
    sheen: 0.25,
    bumpScale: 0.045,
  });

  // Softly elongated plump capsule petal shape
  const petalGeo = useMemo(() => {
    const geo = new THREE.CapsuleGeometry(0.068, 0.145, 6, 10);
    geo.scale(1.0, 1.0, 0.56);
    return geo;
  }, []);

  const petals = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => ({
        key: `daisy-petal-${i}`,
        angle: (i / 8) * Math.PI * 2 + (i % 2) * 0.04,
        tilt: 0.14 + (i % 2) * 0.04,
      })),
    []
  );

  useEffect(() => {
    return () => {
      petalGeo.dispose();
    };
  }, [petalGeo]);

  return (
    <group
      position={position}
      rotation={rotation}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(id);
      }}
    >
      {/* Green backing calyx */}
      <mesh
        material={calyxMat}
        position={[0, 0, -0.04]}
        scale={[1, 1, 0.45]}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[0.14, 14, 10]} />
      </mesh>

      {/* Rounded bright yellow yarn centre */}
      <mesh
        material={centerYellow}
        position={[0, 0, 0.032]}
        scale={[1, 1, 0.62]}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[0.125, 18, 12]} />
      </mesh>

      {/* 8 rounded plump white crochet petals */}
      {petals.map((p) => (
        <group key={p.key} rotation={[0, 0, p.angle]}>
          <mesh
            geometry={petalGeo}
            material={petalWhite}
            position={[0, 0.185, 0.0]}
            rotation={[p.tilt, 0, 0]}
            castShadow
            receiveShadow
          />
        </group>
      ))}
    </group>
  );
}
