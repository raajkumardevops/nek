import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useCrochetYarnMaterial } from '../materials/CrochetMaterial';

export interface CrochetLeafProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
  length?: number;
  width?: number;
  arch?: number;
}

/**
 * Procedural curved crochet leaf with an organic tapered silhouette,
 * subtle longitudinal arch, cupped surface, visible crochet yarn texture,
 * and a raised central botanical vein.
 */
export function CrochetLeaf({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#6D7D5C',
  length = 0.52,
  width = 0.24,
  arch = 0.14,
}: CrochetLeafProps) {
  const leafMat = useCrochetYarnMaterial(color, {
    roughness: 0.92,
    sheen: 0.36,
    bumpScale: 0.055,
  });

  const veinColor = useMemo(() => {
    return `#${new THREE.Color(color).lerp(new THREE.Color('#3F4D34'), 0.32).getHexString()}`;
  }, [color]);

  const veinMat = useCrochetYarnMaterial(veinColor, {
    roughness: 0.94,
    sheen: 0.28,
    bumpScale: 0.04,
    useTextureMap: false,
  });

  const { bladeGeo, veinGeo } = useMemo(() => {
    const segU = 18; // along length
    const segV = 10; // across width
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let iu = 0; iu <= segU; iu++) {
      const t = iu / segU; // 0 = base (stem attachment), 1 = tip
      // Organic botanical leaf width profile (rounded base, full belly, pointed tip)
      const profile = Math.sin(Math.pow(t, 0.72) * Math.PI);
      const halfW = (width * 0.5) * profile;
      const y = t * length;
      // Gentle downward/forward arch along the leaf
      const zArch = Math.sin(t * Math.PI * 0.85) * arch - t * t * arch * 0.65;

      for (let iv = 0; iv <= segV; iv++) {
        const s = iv / segV; // 0..1 across width
        const centered = s - 0.5; // -0.5..0.5
        const x = centered * 2 * halfW;
        // Subtle upward cupping towards the edges
        const cup = centered * centered * 4 * (0.032 * profile);
        // Very slight rib indentation along center for natural leaf form
        const z = zArch + cup;

        positions.push(x, y, z);
        uvs.push(s * 1.4, t * 2.2);
      }
    }

    const rowStride = segV + 1;
    for (let iu = 0; iu < segU; iu++) {
      for (let iv = 0; iv < segV; iv++) {
        const a = iu * rowStride + iv;
        const b = a + 1;
        const c = a + rowStride;
        const d = c + 1;
        indices.push(a, b, d);
        indices.push(a, d, c);
      }
    }

    const blade = new THREE.BufferGeometry();
    blade.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    blade.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    blade.setIndex(indices);
    blade.computeVertexNormals();

    // Central raised vein following the exact leaf arch
    const veinPoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = (i / 10) * 0.92;
      const y = t * length;
      const z = Math.sin(t * Math.PI * 0.85) * arch - t * t * arch * 0.65 + 0.009;
      veinPoints.push(new THREE.Vector3(0, y, z));
    }
    const veinCurve = new THREE.CatmullRomCurve3(veinPoints);
    const vein = new THREE.TubeGeometry(veinCurve, 16, 0.011, 6, false);

    return { bladeGeo: blade, veinGeo: vein };
  }, [length, width, arch]);

  useEffect(() => {
    return () => {
      bladeGeo.dispose();
      veinGeo.dispose();
    };
  }, [bladeGeo, veinGeo]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh
        geometry={bladeGeo}
        material={leafMat}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={veinGeo}
        material={veinMat}
        castShadow
        receiveShadow
      />
    </group>
  );
}
