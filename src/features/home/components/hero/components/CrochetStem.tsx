import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useCrochetYarnMaterial } from '../materials/CrochetMaterial';

export interface CrochetStemProps {
  points?: [number, number, number][];
  radius?: number;
  color?: string;
}

const DEFAULT_STEM_POINTS: [number, number, number][] = [
  [0, -0.02, -0.14],
  [0.015, -0.35, -0.17],
  [-0.02, -0.78, -0.13],
  [-0.04, -1.25, -0.08],
  [-0.02, -1.68, -0.05],
];

/**
 * Procedural curved crochet stem built with a smooth Catmull-Rom TubeGeometry,
 * rounded yarn cap at the base, and shared crochet yarn material.
 */
export function CrochetStem({
  points = DEFAULT_STEM_POINTS,
  radius = 0.046,
  color = '#5F7050',
}: CrochetStemProps) {
  const stemMat = useCrochetYarnMaterial(color, {
    roughness: 0.93,
    sheen: 0.34,
    bumpScale: 0.055,
  });

  const { tubeGeo, capGeo, capPosition } = useMemo(() => {
    const vectors = points.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const curve = new THREE.CatmullRomCurve3(vectors, false, 'catmullrom', 0.45);
    const tube = new THREE.TubeGeometry(curve, 36, radius, 14, false);

    // Subtle UV stretch so crochet V-stitches wrap tightly around the stem
    const uv = tube.attributes.uv;
    if (uv) {
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, uv.getX(i) * 5.0, uv.getY(i) * 1.4);
      }
      uv.needsUpdate = true;
    }

    const cap = new THREE.SphereGeometry(radius * 0.98, 12, 10);
    const end = vectors[vectors.length - 1];

    return {
      tubeGeo: tube,
      capGeo: cap,
      capPosition: [end.x, end.y, end.z] as [number, number, number],
    };
  }, [points, radius]);

  useEffect(() => {
    return () => {
      tubeGeo.dispose();
      capGeo.dispose();
    };
  }, [tubeGeo, capGeo]);

  return (
    <group>
      <mesh
        geometry={tubeGeo}
        material={stemMat}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={capGeo}
        material={stemMat}
        position={capPosition}
        castShadow
        receiveShadow
      />
    </group>
  );
}
