import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export interface BouquetWrapperProps {
  color?: string;
  scale?: number;
}

/**
 * Generates a subtle matte florist wrapping paper grain bump map.
 */
function createPaperGrainTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = 118 + Math.floor(((Math.sin(i * 0.137) * 43758.5453) % 1) * 28);
    img.data[i] = n;
    img.data[i + 1] = n;
    img.data[i + 2] = n;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a sheer silver-grey organza cross-hatch weave texture + alpha map
 * so the inner mesh looks lightweight, woven, and genuinely translucent.
 */
function createOrganzaTextures(): { map: THREE.CanvasTexture; alphaMap: THREE.CanvasTexture } {
  const size = 128;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = size;
  alphaCanvas.height = size;
  const aCtx = alphaCanvas.getContext('2d')!;

  // Soft translucent base veil
  cCtx.fillStyle = '#DFE3E8';
  cCtx.fillRect(0, 0, size, size);
  aCtx.fillStyle = '#4A4A4A';
  aCtx.fillRect(0, 0, size, size);

  // Crisp woven diagonal organza threads
  const step = 8;
  cCtx.strokeStyle = '#F7F8FA';
  cCtx.lineWidth = 1.8;
  aCtx.strokeStyle = '#E8E8E8';
  aCtx.lineWidth = 1.8;

  for (let i = -size; i < size * 2; i += step) {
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
  map.repeat.set(6, 6);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const alphaMap = new THREE.CanvasTexture(alphaCanvas);
  alphaMap.wrapS = THREE.RepeatWrapping;
  alphaMap.wrapT = THREE.RepeatWrapping;
  alphaMap.repeat.set(6, 6);
  alphaMap.needsUpdate = true;

  return { map, alphaMap };
}

interface SheetSpec {
  bottomW: number;
  topW: number;
  height: number;
  flare: number;
  pleats: number;
  pleatAmp: number;
  waveSeed: number;
  thickness?: number;
}

/**
 * Single-source parametric evaluator for a naturally folded florist paper sheet.
 * Both the matte-black paper body AND its integrated metallic gold border use this
 * exact function so the gold trim follows every curve and pleat with ZERO gaps.
 */
function evalSheetPoint(u: number, v: number, s: SheetSpec): [number, number, number] {
  const xNorm = u * 2 - 1; // -1..1
  const w = THREE.MathUtils.lerp(s.bottomW, s.topW, Math.pow(v, 0.82));
  // Subtle organic upper edge arch/irregularity so corners aren't razor-flat triangles
  const edgeIrreg = Math.sin(u * Math.PI * 2 + s.waveSeed) * 0.03 * v;
  const x = xNorm * (w * 0.5) + edgeIrreg * 0.3;
  const y = v * s.height - xNorm * xNorm * 0.06 * v + edgeIrreg;

  // Soft wrap-around cup + organic florist paper pleats/creases that fan upward
  const cup = (1 - xNorm * xNorm) * (-0.22 - v * 0.14);
  const pleat = Math.sin(u * Math.PI * s.pleats + s.waveSeed) * s.pleatAmp * (0.18 + 0.82 * v);
  const curlBack = Math.pow(v, 1.9) * s.flare;
  const sideCurl = Math.pow(Math.abs(xNorm), 2.4) * 0.08 * v;

  const z = cup + pleat - curlBack + sideCurl;
  return [x, y, z];
}

/**
 * Generates a closed-thickness curved paper panel + integrated vertex-matched
 * metallic gold border running cleanly along the top & outer side edges.
 */
function buildPaperAndGoldGeometries(spec: SheetSpec): {
  paperGeo: THREE.BufferGeometry;
  goldGeo: THREE.BufferGeometry;
} {
  const segX = 24;
  const segY = 18;
  const halfT = (spec.thickness ?? 0.012) * 0.5;

  const buildPatch = (
    uStart: number,
    uEnd: number,
    vStart: number,
    vEnd: number,
    nX: number,
    nY: number,
    tOffset: number
  ): THREE.BufferGeometry => {
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];

    for (const side of [1, -1]) {
      for (let iy = 0; iy <= nY; iy++) {
        const v = THREE.MathUtils.lerp(vStart, vEnd, iy / nY);
        for (let ix = 0; ix <= nX; ix++) {
          const u = THREE.MathUtils.lerp(uStart, uEnd, ix / nX);
          const [x, y, z] = evalSheetPoint(u, v, spec);
          pos.push(x, y, z + side * tOffset);
          uv.push(u, v);
        }
      }
    }

    const stride = nX + 1;
    const back = (nY + 1) * stride;
    for (let iy = 0; iy < nY; iy++) {
      for (let ix = 0; ix < nX; ix++) {
        const a = iy * stride + ix;
        const b = a + 1;
        const c = (iy + 1) * stride + ix;
        const d = c + 1;
        idx.push(a, b, d, a, d, c);
        const ab = back + a;
        const bb = back + b;
        const cb = back + c;
        const db = back + d;
        idx.push(ab, db, bb, ab, cb, db);
      }
    }

    // Close upper lip edge for solid paper thickness
    for (let ix = 0; ix < nX; ix++) {
      const ft0 = nY * stride + ix;
      const ft1 = ft0 + 1;
      const bt0 = back + ft0;
      const bt1 = back + ft1;
      idx.push(ft0, bt1, ft1, ft0, bt0, bt1);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  };

  // Matte-black paper sheet
  const paperGeo = buildPatch(0, 1, 0, 1, segX, segY, halfT);
  // Integrated gold border hugging the exact top curved edge (zero floating gap!)
  const goldGeo = buildPatch(0, 1, 0.945, 1.002, segX, 3, halfT + 0.0025);

  return { paperGeo, goldGeo };
}

/**
 * Generates a ruffled sheer organza inner mesh panel with natural cloth folds.
 */
function buildOrganzaFoldGeometry(
  bottomW: number,
  topW: number,
  height: number,
  foldCount: number,
  foldAmp: number,
  seed: number
): THREE.BufferGeometry {
  const segX = 28;
  const segY = 14;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const w = THREE.MathUtils.lerp(bottomW, topW, Math.pow(v, 0.85));
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const xNorm = u * 2 - 1;
      const x = xNorm * (w * 0.5);
      const y = v * height + Math.sin(u * Math.PI * foldCount + seed) * 0.03 * v;
      const ruffle =
        Math.sin(u * Math.PI * foldCount + seed) * foldAmp * (0.2 + 0.8 * v) +
        Math.cos(u * Math.PI * (foldCount * 0.5) - seed) * foldAmp * 0.45 * v;
      const cup = (1 - xNorm * xNorm) * (-0.12 - v * 0.12);
      const z = cup + ruffle;
      pos.push(x, y, z);
      uv.push(u, v);
    }
  }

  const stride = segX + 1;
  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = (iy + 1) * stride + ix;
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
 * Generates an organically flared rolled side cone with integrated curved gold cuff trim.
 */
function buildRolledConeGeometries(
  bottomR: number,
  topR: number,
  height: number,
  seed: number
): { bodyGeo: THREE.BufferGeometry; cuffGeo: THREE.BufferGeometry } {
  const radSegs = 26;
  const buildSection = (v0: number, v1: number, nV: number, rBoost: number) => {
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];

    for (let iv = 0; iv <= nV; iv++) {
      const v = THREE.MathUtils.lerp(v0, v1, iv / nV);
      const baseR = THREE.MathUtils.lerp(bottomR, topR, Math.pow(v, 0.88)) + rBoost;
      const y = (v - 0.5) * height;
      for (let ir = 0; ir <= radSegs; ir++) {
        const u = ir / radSegs;
        const theta = u * Math.PI * 2;
        // Subtle pinched organic oval cross-section so it feels hand-rolled
        const pinch = 1 + Math.sin(theta * 2 + seed) * 0.08 * v + Math.cos(theta * 3 - seed) * 0.04 * v;
        const r = baseR * pinch;
        const topWave = Math.sin(theta + seed) * 0.045 * Math.pow(v, 2);
        pos.push(Math.cos(theta) * r, y + topWave, Math.sin(theta) * r);
        uv.push(u, v);
      }
    }

    const stride = radSegs + 1;
    for (let iv = 0; iv < nV; iv++) {
      for (let ir = 0; ir < radSegs; ir++) {
        const a = iv * stride + ir;
        const b = a + 1;
        const c = (iv + 1) * stride + ir;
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
  };

  return {
    bodyGeo: buildSection(0, 1, 10, 0),
    cuffGeo: buildSection(0.925, 1.005, 3, 0.004),
  };
}

/**
 * Luxury procedural black, metallic gold, and sheer silver organza bouquet wrapping:
 * - Multi-layered curved & pleated matte-black paper with real edge thickness
 * - Vertex-exact integrated metallic gold borders (zero floating strips)
 * - Hand-rolled organic side cones with seamless gold cuffs
 * - Ruffled sheer translucent silver-grey organza inner mesh
 * - Folded diagonal matte-black florist handle base
 */
export function BouquetWrapper({
  color = '#1B1A19',
  scale = 1,
}: BouquetWrapperProps) {
  const paperGrain = useMemo(() => createPaperGrainTexture(), []);
  const organzaTex = useMemo(() => createOrganzaTextures(), []);

  const blackPaperMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.72,
        metalness: 0.06,
        clearcoat: 0.08,
        clearcoatRoughness: 0.65,
        bumpMap: paperGrain,
        bumpScale: 0.008,
        side: THREE.DoubleSide,
      }),
    [color, paperGrain]
  );

  const goldTrimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#E0B83E',
        roughness: 0.28,
        metalness: 0.78,
        side: THREE.DoubleSide,
      }),
    []
  );

  const organzaMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#E8ECF0',
        map: organzaTex.map,
        alphaMap: organzaTex.alphaMap,
        transparent: true,
        opacity: 0.72,
        roughness: 0.42,
        metalness: 0.14,
        sheen: 0.6,
        sheenColor: new THREE.Color('#FFFFFF'),
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [organzaTex]
  );

  const geos = useMemo(() => {
    const back = buildPaperAndGoldGeometries({
      bottomW: 0.68,
      topW: 2.16,
      height: 2.46,
      flare: 0.34,
      pleats: 4,
      pleatAmp: 0.09,
      waveSeed: 0.4,
      thickness: 0.015,
    });
    const wing = buildPaperAndGoldGeometries({
      bottomW: 0.48,
      topW: 1.44,
      height: 2.22,
      flare: 0.26,
      pleats: 3,
      pleatAmp: 0.075,
      waveSeed: 1.8,
      thickness: 0.014,
    });
    const coneTall = buildRolledConeGeometries(0.075, 0.225, 1.62, 0.9);
    const coneMid = buildRolledConeGeometries(0.068, 0.195, 1.38, 2.3);
    const organzaBack = buildOrganzaFoldGeometry(0.58, 1.92, 2.26, 7, 0.065, 0.6);
    const organzaSide = buildOrganzaFoldGeometry(0.42, 1.32, 2.08, 6, 0.06, 2.1);

    return { back, wing, coneTall, coneMid, organzaBack, organzaSide };
  }, []);

  useEffect(() => {
    return () => {
      paperGrain.dispose();
      organzaTex.map.dispose();
      organzaTex.alphaMap.dispose();
      blackPaperMat.dispose();
      goldTrimMat.dispose();
      organzaMat.dispose();

      geos.back.paperGeo.dispose();
      geos.back.goldGeo.dispose();
      geos.wing.paperGeo.dispose();
      geos.wing.goldGeo.dispose();
      geos.coneTall.bodyGeo.dispose();
      geos.coneTall.cuffGeo.dispose();
      geos.coneMid.bodyGeo.dispose();
      geos.coneMid.cuffGeo.dispose();
      geos.organzaBack.dispose();
      geos.organzaSide.dispose();
    };
  }, [paperGrain, organzaTex, blackPaperMat, goldTrimMat, organzaMat, geos]);

  return (
    <group scale={scale}>
      {/* Wide Pleated Back Black Sheet with Integrated Curved Gold Rim */}
      <group position={[0, -0.82, -0.44]} rotation={[-0.08, 0, 0]}>
        <mesh geometry={geos.back.paperGeo} material={blackPaperMat} castShadow receiveShadow />
        <mesh geometry={geos.back.goldGeo} material={goldTrimMat} castShadow />
      </group>

      {/* Left Wing Pleated Black Sheet + Seamless Gold Border */}
      <group position={[-0.36, -0.78, -0.22]} rotation={[-0.04, 0.32, 0.42]}>
        <mesh geometry={geos.wing.paperGeo} material={blackPaperMat} castShadow receiveShadow />
        <mesh geometry={geos.wing.goldGeo} material={goldTrimMat} castShadow />
      </group>

      {/* Right Wing Pleated Black Sheet + Seamless Gold Border */}
      <group position={[0.38, -0.78, -0.2]} rotation={[-0.05, -0.32, -0.44]}>
        <mesh geometry={geos.wing.paperGeo} material={blackPaperMat} castShadow receiveShadow />
        <mesh geometry={geos.wing.goldGeo} material={goldTrimMat} castShadow />
      </group>

      {/* Hand-Rolled Black & Gold Side Cones — Left Flank */}
      <group position={[-0.86, 0.08, -0.02]} rotation={[0.08, 0.25, 0.56]}>
        <mesh geometry={geos.coneTall.bodyGeo} material={blackPaperMat} castShadow receiveShadow />
        <mesh geometry={geos.coneTall.cuffGeo} material={goldTrimMat} />
      </group>

      <group position={[-0.64, -0.18, 0.16]} rotation={[0.14, 0.32, 0.66]}>
        <mesh geometry={geos.coneMid.bodyGeo} material={blackPaperMat} castShadow receiveShadow />
        <mesh geometry={geos.coneMid.cuffGeo} material={goldTrimMat} />
      </group>

      {/* Hand-Rolled Black & Gold Side Cones — Right Flank */}
      <group position={[0.88, 0.04, -0.04]} rotation={[0.08, -0.25, -0.58]}>
        <mesh geometry={geos.coneTall.bodyGeo} material={blackPaperMat} castShadow receiveShadow />
        <mesh geometry={geos.coneTall.cuffGeo} material={goldTrimMat} />
      </group>

      <group position={[0.66, -0.22, 0.14]} rotation={[0.12, -0.3, -0.68]}>
        <mesh geometry={geos.coneMid.bodyGeo} material={blackPaperMat} castShadow receiveShadow />
        <mesh geometry={geos.coneMid.cuffGeo} material={goldTrimMat} />
      </group>

      {/* Layered Ruffled Sheer Silver-Grey Organza Inner Mesh */}
      <group position={[0, -0.76, -0.26]} rotation={[-0.05, 0, 0]}>
        <mesh geometry={geos.organzaBack} material={organzaMat} />
      </group>
      <group position={[-0.24, -0.75, -0.14]} rotation={[-0.04, 0.22, 0.24]}>
        <mesh geometry={geos.organzaSide} material={organzaMat} />
      </group>
      <group position={[0.26, -0.75, -0.12]} rotation={[-0.06, -0.22, -0.22]}>
        <mesh geometry={geos.organzaSide} material={organzaMat} />
      </group>

      {/* Overlapping Diagonal Front Collar Wrap */}
      <mesh
        material={blackPaperMat}
        position={[-0.04, -0.68, 0.06]}
        rotation={[0.08, 0.18, 0.1]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.52, 0.29, 0.56, 24, 1, true]} />
      </mesh>
      <mesh
        material={blackPaperMat}
        position={[0.04, -0.68, 0.08]}
        rotation={[0.06, -0.2, -0.09]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.48, 0.28, 0.52, 24, 1, true]} />
      </mesh>

      {/* Smoothly Folded Tapered Matte-Black Lower Handle */}
      <group position={[0, -1.26, 0.06]}>
        <mesh material={blackPaperMat} castShadow receiveShadow>
          <cylinderGeometry args={[0.31, 0.195, 0.9, 18]} />
        </mesh>
        {/* Subtle overlapping diagonal wrap fold along the handle */}
        <mesh
          material={blackPaperMat}
          position={[0.02, -0.02, 0.035]}
          rotation={[0.04, 0.45, -0.08]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.3, 0.192, 0.86, 12, 1, true, 0, Math.PI * 1.15]} />
        </mesh>
      </group>
    </group>
  );
}
