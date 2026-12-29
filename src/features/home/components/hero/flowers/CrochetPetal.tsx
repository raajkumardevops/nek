import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

export interface CrochetPetalProps {
  color?: string;
  length?: number;
  width?: number;
  curl?: number;
  seed?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  material: THREE.Material;
  rimMaterial?: THREE.Material;
  strandMaterial?: THREE.Material;
}

/**
 * Evaluates a soft, plump, rounded-tip crochet petal half-width.
 * Uses a lower exponent on v so the tip stays softly rounded instead of pointy.
 */
function evalPetalHalfWidth(v: number, width: number, seed: number): number {
  const baseProfile = Math.sin(Math.pow(v, 0.56) * Math.PI);
  // Subtle rounded fullness near the upper half (crochet treble/double-crochet belly)
  const fullness = 0.88 + 0.16 * Math.sin(Math.pow(v, 0.8) * Math.PI);
  // Very gentle handmade asymmetry
  const wobble = 1 + Math.sin(v * Math.PI * 3 + seed) * 0.035;
  return baseProfile * (width * 0.5) * fullness * wobble;
}

/**
 * Generates a plush, softly rounded double-sided parametric crochet petal mesh
 * with realistic chunky thickness and organic curvature for front, side & 3/4 views.
 */
export function createCrochetPetalGeometry(
  length = 0.72,
  width = 0.34,
  curl = 0.65,
  seed = 0
): THREE.BufferGeometry {
  const segU = 18;
  const segV = 24;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (const side of [1, -1]) {
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const hw = evalPetalHalfWidth(v, width, seed);
      const y = v * length;

      // Natural outward arch and gentle spooned tip curl
      const baseCurveZ =
        Math.sin(v * Math.PI) * curl * 0.13 - Math.pow(v, 2.2) * curl * 0.075;

      for (let iu = 0; iu <= segU; iu++) {
        const uNorm = (iu / segU) * 2 - 1;
        const x = uNorm * hw;

        // Chunky rounded worsted-yarn pillow thickness
        const edgeFade = Math.sqrt(Math.max(0, 1 - uNorm * uNorm));
        const lenFade = Math.sin(Math.pow(v, 0.7) * Math.PI);
        const coreThickness = (0.03 + 0.024 * lenFade) * (0.4 + 0.6 * edgeFade);

        // Soft geometric row ripples matching crochet rounds
        const rowRipple = Math.sin(v * Math.PI * 9) * 0.006 * edgeFade;
        const ribRidge = Math.cos(uNorm * Math.PI * 4) * 0.0045 * edgeFade;

        // Gentle concave cupping so light wraps softly around the petal
        const cupZ = uNorm * uNorm * 0.038 * lenFade;

        const z =
          baseCurveZ +
          cupZ +
          side * (coreThickness + rowRipple + ribRidge);

        positions.push(x, y, z);
        uvs.push(iu / segU, v);
      }
    }
  }

  const rowStride = segU + 1;
  const sideOffset = (segV + 1) * rowStride;

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * rowStride + iu;
      const b = a + 1;
      const c = (iv + 1) * rowStride + iu;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = sideOffset + iv * rowStride + iu;
      const b = a + 1;
      const c = sideOffset + (iv + 1) * rowStride + iu;
      const d = c + 1;
      indices.push(a, d, b, a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Tightly hugged perimeter chain-stitch loops around the rounded petal edge
 * (including tip stitches so the silhouette looks crocheted, not lacy/gappy).
 */
function buildRimLoopMatrices(
  length: number,
  width: number,
  curl: number,
  seed: number,
  countPerSide = 12
): THREE.Matrix4[] {
  const mats: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();

  for (const side of [-1, 1]) {
    for (let i = 1; i <= countPerSide; i++) {
      const v = i / (countPerSide + 0.5);
      const hw = evalPetalHalfWidth(v, width, seed) * 0.94;
      const x = side * hw;
      const y = v * length;
      const baseCurveZ =
        Math.sin(v * Math.PI) * curl * 0.13 - Math.pow(v, 2.2) * curl * 0.075;
      const cupZ = 0.038 * Math.sin(Math.pow(v, 0.7) * Math.PI);

      dummy.position.set(x, y, baseCurveZ + cupZ);
      dummy.rotation.set(
        0.25 + Math.sin(i * 1.4 + seed) * 0.12,
        side * 0.22,
        side * (v - 0.5) * 0.72
      );
      const s = 0.88 + Math.sin(v * Math.PI) * 0.28;
      dummy.scale.set(s, s * 1.2, s * 1.05);
      dummy.updateMatrix();
      mats.push(dummy.matrix.clone());
    }
  }

  // Rounded tip stitch cap
  const tipZ = -curl * 0.075;
  dummy.position.set(0, length * 0.985, tipZ);
  dummy.rotation.set(0.2, 0, Math.PI / 2);
  dummy.scale.set(0.95, 1.05, 1.0);
  dummy.updateMatrix();
  mats.push(dummy.matrix.clone());

  return mats;
}

/**
 * Real 3D interwoven double-crochet yarn-strand loops on both front & back
 * faces of the petal so crochet structure catches light at normal preview size.
 */
function buildSurfaceStrandMatrices(
  length: number,
  width: number,
  curl: number,
  seed: number
): THREE.Matrix4[] {
  const mats: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();
  const rows = 5;

  for (const side of [1, -1]) {
    for (let r = 1; r <= rows; r++) {
      const v = r / (rows + 1);
      const hw = evalPetalHalfWidth(v, width, seed);
      const lenFade = Math.sin(Math.pow(v, 0.7) * Math.PI);
      const baseCurveZ =
        Math.sin(v * Math.PI) * curl * 0.13 - Math.pow(v, 2.2) * curl * 0.075;
      const cols = r === 1 || r === rows ? 2 : 3;

      for (let c = 0; c < cols; c++) {
        const uNorm = ((c / (cols - 1)) * 2 - 1) * 0.62;
        const x = uNorm * hw;
        const y = v * length + Math.sin(c * 2.1 + r + seed) * 0.008;
        const edgeFade = Math.sqrt(Math.max(0, 1 - uNorm * uNorm));
        const coreThickness = (0.03 + 0.024 * lenFade) * (0.4 + 0.6 * edgeFade);
        const cupZ = uNorm * uNorm * 0.038 * lenFade;

        // V-stitch left/right angle
        for (const leg of [-1, 1]) {
          dummy.position.set(
            x + leg * 0.011,
            y,
            baseCurveZ + cupZ + side * (coreThickness + 0.006)
          );
          dummy.rotation.set(
            side * 0.08,
            Math.sin(r + c + seed) * 0.12,
            leg * 0.36
          );
          const s = 0.85 + edgeFade * 0.3;
          dummy.scale.set(s, s * (0.95 + lenFade * 0.35), s * 0.8);
          dummy.updateMatrix();
          mats.push(dummy.matrix.clone());
        }
      }
    }
  }

  return mats;
}

const sharedRimLoopGeo = new THREE.TorusGeometry(0.024, 0.014, 7, 10);
const sharedStrandGeo = new THREE.CapsuleGeometry(0.011, 0.048, 4, 7);

/**
 * Reusable procedural crochet petal with soft rounded pillow thickness,
 * tightly hugged perimeter chain-stitch loops, and real 3D surface yarn stitches.
 */
export function CrochetPetal({
  length = 0.72,
  width = 0.34,
  curl = 0.65,
  seed = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  material,
  rimMaterial,
  strandMaterial,
}: CrochetPetalProps) {
  const geometry = useMemo(
    () => createCrochetPetalGeometry(length, width, curl, seed),
    [length, width, curl, seed]
  );

  const rimMatrices = useMemo(
    () => buildRimLoopMatrices(length, width, curl, seed, 12),
    [length, width, curl, seed]
  );

  const strandMatrices = useMemo(
    () => buildSurfaceStrandMatrices(length, width, curl, seed),
    [length, width, curl, seed]
  );

  const rimRef = useRef<THREE.InstancedMesh>(null);
  const strandRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const rim = rimRef.current;
    if (rim) {
      rimMatrices.forEach((m, i) => rim.setMatrixAt(i, m));
      rim.instanceMatrix.needsUpdate = true;
    }
    const strand = strandRef.current;
    if (strand) {
      strandMatrices.forEach((m, i) => strand.setMatrixAt(i, m));
      strand.instanceMatrix.needsUpdate = true;
    }
  }, [rimMatrices, strandMatrices]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <group position={position} rotation={rotation}>
      <mesh
        geometry={geometry}
        material={material}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={rimRef}
        args={[sharedRimLoopGeo, rimMaterial ?? material, rimMatrices.length]}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={strandRef}
        args={[
          sharedStrandGeo,
          strandMaterial ?? rimMaterial ?? material,
          strandMatrices.length,
        ]}
        castShadow
        receiveShadow
      />
    </group>
  );
}
