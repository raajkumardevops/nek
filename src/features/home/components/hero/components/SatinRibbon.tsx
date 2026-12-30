import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export interface SatinRibbonProps {
  color?: string;
  scale?: number;
}

/**
 * Generates delicate silver-white sheer organza weave + alpha map
 * so the gathered neck bow looks soft, lightweight, and translucent.
 */
function createBowOrganzaTextures(): {
  map: THREE.CanvasTexture;
  alphaMap: THREE.CanvasTexture;
} {
  const size = 96;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = size;
  alphaCanvas.height = size;
  const aCtx = alphaCanvas.getContext('2d')!;

  cCtx.fillStyle = '#E6EAEF';
  cCtx.fillRect(0, 0, size, size);
  aCtx.fillStyle = '#686868';
  aCtx.fillRect(0, 0, size, size);

  cCtx.strokeStyle = '#FFFFFF';
  cCtx.lineWidth = 1.5;
  aCtx.strokeStyle = '#F2F2F2';
  aCtx.lineWidth = 1.5;

  for (let i = -size; i < size * 2; i += 7) {
    cCtx.beginPath();
    cCtx.moveTo(i, 0);
    cCtx.lineTo(i + size, size);
    cCtx.stroke();
    cCtx.beginPath();
    cCtx.moveTo(i + size, 0);
    cCtx.lineTo(i, size);
    cCtx.stroke();

    aCtx.beginPath();
    aCtx.moveTo(i, 0);
    aCtx.lineTo(i + size, size);
    aCtx.stroke();
    aCtx.beginPath();
    aCtx.moveTo(i + size, 0);
    aCtx.lineTo(i, size);
    aCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const alphaMap = new THREE.CanvasTexture(alphaCanvas);
  alphaMap.wrapS = THREE.RepeatWrapping;
  alphaMap.wrapT = THREE.RepeatWrapping;
  alphaMap.repeat.set(3, 3);
  alphaMap.needsUpdate = true;

  return { map, alphaMap };
}

/**
 * Generates a soft, pinched organza bow loop radiating from the gathered knot.
 */
function createPinchedLoopGeometry(
  reach: number,
  spread: number,
  puff: number,
  ruffleSeed: number
): THREE.BufferGeometry {
  const segU = 18; // around loop
  const segV = 8; // width across ribbon fabric
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];

  for (let iu = 0; iu <= segU; iu++) {
    const t = iu / segU; // 0 = knot, 0.5 = outer puffy curve, 1 = knot
    const angle = t * Math.PI * 2;
    const arch = Math.sin(t * Math.PI); // 0 at knot, 1 at outer loop
    // Ribbon pinches narrowly at the knot and flares wide across the outer puff
    const halfWidth = spread * (0.28 + 0.72 * arch);

    const cx = Math.sin(angle * 0.5) * reach;
    const cy = Math.sin(angle) * puff * 0.55;
    const cz = Math.sin(t * Math.PI) * puff * 0.9;

    for (let iv = 0; iv <= segV; iv++) {
      const vNorm = (iv / segV) * 2 - 1;
      const ruffle = Math.sin(t * Math.PI * 5 + vNorm * 2.2 + ruffleSeed) * 0.018 * arch;
      const y = cy + vNorm * halfWidth;
      const z = cz + ruffle - vNorm * vNorm * 0.025 * arch;
      pos.push(cx, y, z);
      uv.push(t, iv / segV);
    }
  }

  const stride = segV + 1;
  for (let iu = 0; iu < segU; iu++) {
    for (let iv = 0; iv < segV; iv++) {
      const a = iu * stride + iv;
      const b = a + 1;
      const c = (iu + 1) * stride + iv;
      const d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a softly draped trailing organza ribbon tail flowing downward from the knot.
 */
function createRibbonTailGeometry(side: -1 | 1): THREE.BufferGeometry {
  const segU = 14;
  const segV = 6;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];

  for (let iu = 0; iu <= segU; iu++) {
    const t = iu / segU; // 0 = knot, 1 = bottom tip
    const halfW = THREE.MathUtils.lerp(0.055, 0.145, Math.pow(t, 0.7));
    const cx = side * (0.04 + t * 0.24 + Math.sin(t * Math.PI) * 0.05);
    const cy = -t * 0.56;
    const cz = 0.08 + Math.sin(t * Math.PI * 1.3) * 0.055;

    for (let iv = 0; iv <= segV; iv++) {
      const vNorm = (iv / segV) * 2 - 1;
      const ruffle = Math.sin(vNorm * Math.PI * 2 + t * 4) * 0.014 * t;
      pos.push(cx + vNorm * halfW, cy, cz + ruffle);
      uv.push(t, iv / segV);
    }
  }

  const stride = segV + 1;
  for (let iu = 0; iu < segU; iu++) {
    for (let iv = 0; iv < segV; iv++) {
      const a = iu * stride + iv;
      const b = a + 1;
      const c = (iu + 1) * stride + iv;
      const d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Gathered translucent silver-white organza mesh bow around the bouquet neck
 * featuring soft pinched ruffled fabric loops and softly draped tails.
 */
export function SatinRibbon({
  color = '#E8ECF1',
  scale = 1,
}: SatinRibbonProps) {
  const textures = useMemo(() => createBowOrganzaTextures(), []);

  const meshMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        map: textures.map,
        alphaMap: textures.alphaMap,
        transparent: true,
        opacity: 0.78,
        roughness: 0.4,
        metalness: 0.12,
        sheen: 0.7,
        sheenColor: new THREE.Color('#FFFFFF'),
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [color, textures]
  );

  const geos = useMemo(() => {
    const loopWide = createPinchedLoopGeometry(0.46, 0.16, 0.22, 0.6);
    const loopSoft = createPinchedLoopGeometry(0.36, 0.14, 0.2, 2.2);
    const tailL = createRibbonTailGeometry(-1);
    const tailR = createRibbonTailGeometry(1);
    return { loopWide, loopSoft, tailL, tailR };
  }, []);

  const placements = useMemo(
    () => [
      { geo: 'wide', rot: [0.18, 0.22, 0.24], s: 1.0 },
      { geo: 'wide', rot: [0.18, -0.22, 2.9], s: 1.0 },
      { geo: 'wide', rot: [0.28, 0.18, -0.34], s: 0.94 },
      { geo: 'wide', rot: [0.28, -0.18, 3.48], s: 0.94 },
      { geo: 'soft', rot: [0.1, 0.3, 0.72], s: 0.96 },
      { geo: 'soft', rot: [0.1, -0.3, 2.42], s: 0.96 },
      { geo: 'soft', rot: [0.35, 0.15, -0.82], s: 0.88 },
      { geo: 'soft', rot: [0.35, -0.15, 3.96], s: 0.88 },
    ],
    []
  );

  useEffect(() => {
    return () => {
      textures.map.dispose();
      textures.alphaMap.dispose();
      meshMat.dispose();
      geos.loopWide.dispose();
      geos.loopSoft.dispose();
      geos.tailL.dispose();
      geos.tailR.dispose();
    };
  }, [textures, meshMat, geos]);

  return (
    <group position={[0, -0.78, 0.2]} scale={scale}>
      {/* Softly gathered neck band */}
      <mesh material={meshMat} rotation={[0.06, 0, 0]} scale={[1, 1, 0.95]}>
        <torusGeometry args={[0.32, 0.068, 10, 32]} />
      </mesh>

      {/* Center ruffled knot */}
      <mesh material={meshMat} position={[0, 0, 0.2]} scale={[1.15, 0.95, 0.72]}>
        <sphereGeometry args={[0.115, 16, 12]} />
      </mesh>

      {/* Soft pinched organza bow loops */}
      {placements.map((p, idx) => (
        <mesh
          key={`organza-loop-${idx}`}
          geometry={p.geo === 'wide' ? geos.loopWide : geos.loopSoft}
          material={meshMat}
          position={[0, 0.02, 0.18]}
          rotation={p.rot as [number, number, number]}
          scale={p.s}
        />
      ))}

      {/* Softly draped trailing organza tails */}
      <mesh geometry={geos.tailL} material={meshMat} position={[0, -0.02, 0.12]} />
      <mesh geometry={geos.tailR} material={meshMat} position={[0, -0.02, 0.12]} />
    </group>
  );
}
