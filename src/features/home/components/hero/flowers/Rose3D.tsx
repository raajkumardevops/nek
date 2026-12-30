import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useCrochetYarnMaterial } from '../materials/CrochetMaterial';

export interface Rose3DProps {
  id?: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
  selected?: boolean;
  onSelect?: (id: string) => void;
}

// Deterministic pseudo-random helper for subtle handmade irregularity
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Evaluates a point on the mid-surface of a cupped, rounded crochet rose petal.
 * Used both for the closed pillow mesh AND the raised top-edge yarn stitch rim
 * so both geometries match seamlessly with zero gaps.
 */
function evalRosePetalSurface(
  uNorm: number,
  v: number,
  width: number,
  height: number,
  cupDepth: number,
  lipCurl: number,
  seed: number
): { x: number; y: number; z: number; profile: number } {
  // Broad, softly rounded rose petal silhouette (full upper belly, smooth rounded top)
  const lowerTaper = Math.pow(v, 0.52);
  const profile = 0.28 + 0.72 * Math.sin(lowerTaper * Math.PI * 0.94);
  const asym = 1 + Math.sin(v * Math.PI * 2.4 + seed) * 0.045 * Math.sign(uNorm || 1);
  const x = uNorm * (width * 0.5) * profile * asym;

  // Gently arched scalloped upper rim (drops slightly toward corners, dips minutely in center)
  const cornerDrop = uNorm * uNorm * 0.055 * Math.pow(v, 1.5);
  const edgeWave = Math.sin(uNorm * Math.PI * 3 + seed * 1.7) * 0.009 * v;
  const y = v * height - cornerDrop + edgeWave;

  // Deep organic cupping inward across width + graceful outward roll at the upper lip
  const cup = (1 - uNorm * uNorm) * cupDepth * Math.sin(Math.pow(v, 0.75) * Math.PI * 0.88);
  const curlFactor = Math.pow(Math.max(0, v - 0.42) / 0.58, 1.85);
  const lipRoll = curlFactor * lipCurl * (0.7 + 0.3 * (1 - uNorm * uNorm * 0.5));
  // Subtle organic twist across the petal so overlapping layers feel handmade
  const twist = uNorm * v * 0.025 * Math.sin(seed * 2.3);

  const z = -cup + lipRoll + twist;
  return { x, y, z, profile };
}

/**
 * Builds a closed, plush, softly rounded double-sided crochet rose petal
 * (no razor edges, smooth normals, chunky worsted-yarn thickness, and a raised
 * rolled yarn lip tube following the exact upper curved border).
 */
function createRosePetalGeometries(
  width: number,
  height: number,
  cupDepth: number,
  lipCurl: number,
  thickness: number,
  seed: number
): { bodyGeo: THREE.BufferGeometry; rimGeo: THREE.BufferGeometry } {
  const segU = 20;
  const segV = 15;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (const side of [1, -1]) {
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const vFade = Math.sin(Math.pow(v, 0.65) * Math.PI);

      for (let iu = 0; iu <= segU; iu++) {
        const uNorm = (iu / segU) * 2 - 1;
        const { x, y, z } = evalRosePetalSurface(
          uNorm,
          v,
          width,
          height,
          cupDepth,
          lipCurl,
          seed
        );

        // Soft pillowed cross-section that pinches smoothly to meet seamlessly at borders
        const uEdge = Math.sqrt(Math.max(0, 1 - uNorm * uNorm));
        const edgeRound = 0.25 + 0.75 * uEdge * (0.35 + 0.65 * vFade);
        const halfThick = thickness * edgeRound;

        // Crochet round stitch ripples (subtle physical relief catching directional light)
        const stitchRow = Math.sin(v * Math.PI * 8) * 0.005 * uEdge;
        const stitchCol = Math.cos(uNorm * Math.PI * 7) * 0.004 * vFade;

        positions.push(x, y, z + side * (halfThick + stitchRow + stitchCol));
        uvs.push((iu / segU) * 1.6, v * 1.8);
      }
    }
  }

  const stride = segU + 1;
  const backOffset = (segV + 1) * stride;

  // Front face
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = (iv + 1) * stride + iu;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  // Back face
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = backOffset + iv * stride + iu;
      const b = a + 1;
      const c = backOffset + (iv + 1) * stride + iu;
      const d = c + 1;
      indices.push(a, d, b, a, c, d);
    }
  }

  // Stitch left & right borders closed so zero open thin seams exist
  for (let iv = 0; iv < segV; iv++) {
    // Left edge (iu = 0)
    const fl0 = iv * stride;
    const fl1 = (iv + 1) * stride;
    const bl0 = backOffset + fl0;
    const bl1 = backOffset + fl1;
    indices.push(fl0, fl1, bl1, fl0, bl1, bl0);

    // Right edge (iu = segU)
    const fr0 = iv * stride + segU;
    const fr1 = (iv + 1) * stride + segU;
    const br0 = backOffset + fr0;
    const br1 = backOffset + fr1;
    indices.push(fr0, br1, fr1, fr0, br0, br1);
  }

  // Stitch top border closed (iv = segV)
  for (let iu = 0; iu < segU; iu++) {
    const ft0 = segV * stride + iu;
    const ft1 = ft0 + 1;
    const bt0 = backOffset + ft0;
    const bt1 = backOffset + ft1;
    indices.push(ft0, bt1, ft1, ft0, bt0, bt1);
  }

  const bodyGeo = new THREE.BufferGeometry();
  bodyGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  bodyGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  bodyGeo.setIndex(indices);
  bodyGeo.computeVertexNormals();

  // Rolled plump crochet chain-stitch yarn rim following the exact upper curved border
  const rimPts: THREE.Vector3[] = [];
  const rimSteps = 14;
  for (let i = 0; i <= rimSteps; i++) {
    const uNorm = (i / rimSteps) * 2 - 1;
    const { x, y, z } = evalRosePetalSurface(
      uNorm,
      0.99,
      width,
      height,
      cupDepth,
      lipCurl,
      seed
    );
    rimPts.push(new THREE.Vector3(x, y, z));
  }
  const rimCurve = new THREE.CatmullRomCurve3(rimPts);
  const rimGeo = new THREE.TubeGeometry(rimCurve, 18, thickness * 0.62, 8, false);

  return { bodyGeo, rimGeo };
}

/**
 * Builds the tightly wound 3D Archimedean crochet spiral at the heart of the rose.
 */
function createSpiralCoreGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const turns = 2.8;
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const radius = 0.015 + t * 0.135;
    const height = 0.28 - t * 0.14 + Math.sin(angle * 2) * 0.012;
    pts.push(new THREE.Vector3(Math.cos(angle) * radius, height, Math.sin(angle) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.TubeGeometry(curve, 64, 0.036, 10, false);
  // Slightly elongate vertically so the spiral reads like folded crochet yarn ribbon
  tube.scale(1, 1.55, 1);
  tube.translate(0, -0.09, 0);
  tube.computeVertexNormals();
  return tube;
}

interface RosePetalSpec {
  key: string;
  angle: number;
  radius: number;
  yOffset: number;
  tiltX: number;
  tiltZ: number;
  scale: number;
  matIndex: number;
  rimMatIndex: number;
}

/**
 * Premium sculptural procedural crochet rose with:
 * - Tightly wound 3D spiral yarn core
 * - Deep inner shadowing crimson transitioning to lush red outer petals
 * - 4 overlapping organic whorls (22 thick rounded closed-edge petals)
 * - Raised rolled yarn edge tube on every petal
 * - Crocheted dark botanical-green calyx cup underneath
 */
export function Rose3D({
  id = 'rose-1',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#B9101E',
  onSelect,
}: Rose3DProps) {
  const redCore = useCrochetYarnMaterial('#6F0610', {
    roughness: 0.95,
    sheen: 0.28,
    bumpScale: 0.065,
  });
  const redDeep = useCrochetYarnMaterial('#8F0A16', {
    roughness: 0.93,
    sheen: 0.36,
    bumpScale: 0.064,
  });
  const redMain = useCrochetYarnMaterial(color, {
    roughness: 0.9,
    sheen: 0.46,
    bumpScale: 0.062,
  });
  const redBright = useCrochetYarnMaterial('#D31C2B', {
    roughness: 0.88,
    sheen: 0.52,
    bumpScale: 0.058,
  });
  const calyxMat = useCrochetYarnMaterial('#214B2C', {
    roughness: 0.92,
    sheen: 0.28,
    bumpScale: 0.05,
  });

  const mats = useMemo(
    () => [redCore, redDeep, redMain, redBright],
    [redCore, redDeep, redMain, redBright]
  );

  // Pre-build 4 smooth organic petal sizes with rolled yarn rims
  const geometries = useMemo(() => {
    const inner = createRosePetalGeometries(0.28, 0.34, 0.11, 0.04, 0.026, 0.7);
    const midInner = createRosePetalGeometries(0.38, 0.4, 0.135, 0.075, 0.028, 1.9);
    const midOuter = createRosePetalGeometries(0.48, 0.46, 0.15, 0.115, 0.03, 3.1);
    const outer = createRosePetalGeometries(0.56, 0.5, 0.155, 0.155, 0.031, 4.4);
    const spiral = createSpiralCoreGeometry();
    return { inner, midInner, midOuter, outer, spiral };
  }, []);

  useEffect(() => {
    return () => {
      geometries.inner.bodyGeo.dispose();
      geometries.inner.rimGeo.dispose();
      geometries.midInner.bodyGeo.dispose();
      geometries.midInner.rimGeo.dispose();
      geometries.midOuter.bodyGeo.dispose();
      geometries.midOuter.rimGeo.dispose();
      geometries.outer.bodyGeo.dispose();
      geometries.outer.rimGeo.dispose();
      geometries.spiral.dispose();
    };
  }, [geometries]);

  const innerWhorl = useMemo<RosePetalSpec[]>(
    () =>
      Array.from({ length: 4 }, (_, i) => {
        const j = hash(i * 5 + 1) - 0.5;
        return {
          key: `in-${i}`,
          angle: (i / 4) * Math.PI * 2 + 0.18 + j * 0.14,
          radius: 0.105 + j * 0.012,
          yOffset: 0.07 + j * 0.016,
          tiltX: 0.16 + j * 0.07,
          tiltZ: 0.06 + j * 0.06,
          scale: 0.96 + (i % 2) * 0.06,
          matIndex: 1,
          rimMatIndex: 2,
        };
      }),
    []
  );

  const midInnerWhorl = useMemo<RosePetalSpec[]>(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const j = hash(i * 7 + 3) - 0.5;
        return {
          key: `mi-${i}`,
          angle: (i / 5) * Math.PI * 2 + 0.62 + j * 0.12,
          radius: 0.175 + j * 0.014,
          yOffset: 0.02 + j * 0.016,
          tiltX: 0.36 + j * 0.08,
          tiltZ: j * 0.07,
          scale: 0.98 + (i % 2) * 0.05,
          matIndex: i % 2 === 0 ? 1 : 2,
          rimMatIndex: 2,
        };
      }),
    []
  );

  const midOuterWhorl = useMemo<RosePetalSpec[]>(
    () =>
      Array.from({ length: 6 }, (_, i) => {
        const j = hash(i * 11 + 5) - 0.5;
        return {
          key: `mo-${i}`,
          angle: (i / 6) * Math.PI * 2 + 0.25 + j * 0.12,
          radius: 0.245 + j * 0.015,
          yOffset: -0.04 + j * 0.018,
          tiltX: 0.6 + j * 0.09,
          tiltZ: j * 0.08,
          scale: 0.98 + (i % 3) * 0.04,
          matIndex: 2,
          rimMatIndex: 3,
        };
      }),
    []
  );

  const outerWhorl = useMemo<RosePetalSpec[]>(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const j = hash(i * 13 + 7) - 0.5;
        return {
          key: `ou-${i}`,
          angle: (i / 7) * Math.PI * 2 + 0.05 + j * 0.1,
          radius: 0.31 + j * 0.018,
          yOffset: -0.1 + j * 0.016,
          tiltX: 0.88 + j * 0.1,
          tiltZ: -0.03 + j * 0.07,
          scale: 0.97 + (i % 2) * 0.06,
          matIndex: i % 3 === 0 ? 2 : 3,
          rimMatIndex: 3,
        };
      }),
    []
  );

  const renderWhorl = (
    specs: RosePetalSpec[],
    geoPair: { bodyGeo: THREE.BufferGeometry; rimGeo: THREE.BufferGeometry }
  ) =>
    specs.map((p) => (
      <group key={p.key} rotation={[0, p.angle, 0]}>
        <group
          position={[0, p.yOffset, p.radius]}
          rotation={[p.tiltX, 0, p.tiltZ]}
          scale={p.scale}
        >
          <mesh
            geometry={geoPair.bodyGeo}
            material={mats[p.matIndex]}
            castShadow
            receiveShadow
          />
          <mesh
            geometry={geoPair.rimGeo}
            material={mats[p.rimMatIndex]}
            castShadow
            receiveShadow
          />
        </group>
      </group>
    ));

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
      {/* Crocheted dark-green calyx base cradling the rose */}
      <mesh material={calyxMat} position={[0, -0.11, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.31, 20, 14]} />
      </mesh>

      {/* Deep shadowed inner rose cushion */}
      <mesh material={redCore} position={[0, 0.14, 0]} scale={[1, 0.9, 1]} castShadow receiveShadow>
        <sphereGeometry args={[0.14, 18, 14]} />
      </mesh>

      {/* Authentic tightly wound 3D crochet yarn spiral center */}
      <mesh
        geometry={geometries.spiral}
        material={redDeep}
        position={[0, 0.08, 0]}
        castShadow
        receiveShadow
      />

      {/* Four lush overlapping rounded petal whorls */}
      {renderWhorl(innerWhorl, geometries.inner)}
      {renderWhorl(midInnerWhorl, geometries.midInner)}
      {renderWhorl(midOuterWhorl, geometries.midOuter)}
      {renderWhorl(outerWhorl, geometries.outer)}
    </group>
  );
}
