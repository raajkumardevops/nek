import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export interface CrochetMaterialConfig {
  color: string;
  roughness: number;
  metalness: number;
  sheen?: number;
}

export const CROCHET_YARN_DEFAULTS: Record<string, CrochetMaterialConfig> = {
  sunflowerPetal: { color: '#E9B949', roughness: 0.9, metalness: 0.0, sheen: 0.48 },
  sunflowerCenter: { color: '#4A2E1E', roughness: 0.94, metalness: 0.0, sheen: 0.25 },
  roseBlush: { color: '#D4B7AD', roughness: 0.88, metalness: 0.0, sheen: 0.45 },
  daisyWhite: { color: '#FFFDF9', roughness: 0.88, metalness: 0.0, sheen: 0.35 },
  sageLeaf: { color: '#8A927E', roughness: 0.9, metalness: 0.0, sheen: 0.3 },
  satinRibbon: { color: '#B28A55', roughness: 0.35, metalness: 0.05, sheen: 0.6 },
};

interface SharedYarnTextures {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  aoTintMap: THREE.CanvasTexture;
}

let cachedTextures: SharedYarnTextures | null = null;

/**
 * Generates high-detail tileable procedural crochet yarn textures (256x256)
 * using HTML Canvas: V-shaped single/double-crochet stitch loops, diagonal
 * cotton-yarn plies, and subtle organic fuzz variation.
 */
export function getSharedYarnTextures(): SharedYarnTextures {
  if (cachedTextures) return cachedTextures;

  const size = 256;
  const cols = 6;
  const rows = 8;
  const cellW = size / cols;
  const cellH = size / rows;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#383838';
  bCtx.fillRect(0, 0, size, size);

  const tintCanvas = document.createElement('canvas');
  tintCanvas.width = size;
  tintCanvas.height = size;
  const tCtx = tintCanvas.getContext('2d')!;
  tCtx.fillStyle = '#cccccc';
  tCtx.fillRect(0, 0, size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#ececec';
  rCtx.fillRect(0, 0, size, size);

  // Draw interlocking crochet V-stitches
  for (let r = -1; r <= rows; r++) {
    for (let c = -1; c <= cols; c++) {
      const offsetX = r % 2 === 0 ? 0 : cellW * 0.5;
      const cx = c * cellW + offsetX + cellW * 0.5;
      const cy = r * cellH + cellH * 0.5;

      // Two curved yarn legs forming each V-stitch
      for (const side of [-1, 1]) {
        const startX = cx + side * (cellW * 0.08);
        const startY = cy + cellH * 0.42;
        const cpX = cx + side * (cellW * 0.34);
        const cpY = cy - cellH * 0.02;
        const endX = cx + side * (cellW * 0.42);
        const endY = cy - cellH * 0.42;

        // Soft outer shadow on tint map (crevice darkening)
        tCtx.strokeStyle = 'rgba(90, 72, 58, 0.32)';
        tCtx.lineWidth = cellW * 0.42;
        tCtx.lineCap = 'round';
        tCtx.beginPath();
        tCtx.moveTo(startX, startY);
        tCtx.quadraticCurveTo(cpX, cpY, endX, endY);
        tCtx.stroke();

        // Bright raised yarn strand on tint map
        tCtx.strokeStyle = 'rgba(255, 253, 249, 0.92)';
        tCtx.lineWidth = cellW * 0.28;
        tCtx.beginPath();
        tCtx.moveTo(startX, startY);
        tCtx.quadraticCurveTo(cpX, cpY, endX, endY);
        tCtx.stroke();

        // Raised strand on bump map
        bCtx.strokeStyle = 'rgba(225, 225, 225, 0.95)';
        bCtx.lineWidth = cellW * 0.31;
        bCtx.lineCap = 'round';
        bCtx.beginPath();
        bCtx.moveTo(startX, startY);
        bCtx.quadraticCurveTo(cpX, cpY, endX, endY);
        bCtx.stroke();

        // Core highlight + subtle diagonal ply notches
        bCtx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        bCtx.lineWidth = cellW * 0.14;
        bCtx.setLineDash([4, 3]);
        bCtx.beginPath();
        bCtx.moveTo(startX, startY);
        bCtx.quadraticCurveTo(cpX, cpY, endX, endY);
        bCtx.stroke();
        bCtx.setLineDash([]);

        // Matte cotton roughness on ridges
        rCtx.strokeStyle = 'rgba(235, 235, 235, 0.85)';
        rCtx.lineWidth = cellW * 0.26;
        rCtx.lineCap = 'round';
        rCtx.beginPath();
        rCtx.moveTo(startX, startY);
        rCtx.quadraticCurveTo(cpX, cpY, endX, endY);
        rCtx.stroke();
      }
    }
  }

  // Subtle organic cotton-fibre grain
  const bumpImg = bCtx.getImageData(0, 0, size, size);
  const tintImg = tCtx.getImageData(0, 0, size, size);
  for (let i = 0; i < bumpImg.data.length; i += 4) {
    const noise = ((Math.sin(i * 0.017) * 43758.5453) % 1) * 18 - 9;
    bumpImg.data[i] = Math.max(0, Math.min(255, bumpImg.data[i] + noise));
    bumpImg.data[i + 1] = bumpImg.data[i];
    bumpImg.data[i + 2] = bumpImg.data[i];

    const tNoise = noise * 0.6;
    tintImg.data[i] = Math.max(0, Math.min(255, tintImg.data[i] + tNoise));
    tintImg.data[i + 1] = Math.max(0, Math.min(255, tintImg.data[i + 1] + tNoise));
    tintImg.data[i + 2] = Math.max(0, Math.min(255, tintImg.data[i + 2] + tNoise));
  }
  bCtx.putImageData(bumpImg, 0, 0);
  tCtx.putImageData(tintImg, 0, 0);

  const makeTex = (canvas: HTMLCanvasElement, repeatX: number, repeatY: number, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 4;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  cachedTextures = {
    bumpMap: makeTex(bumpCanvas, 1.5, 2.5, false),
    roughnessMap: makeTex(roughCanvas, 1.5, 2.5, false),
    aoTintMap: makeTex(tintCanvas, 1.5, 2.5, true),
  };

  return cachedTextures;
}

export function useCrochetYarnMaterial(
  color: string,
  options?: {
    roughness?: number;
    sheen?: number;
    bumpScale?: number;
    useTextureMap?: boolean;
  }
): THREE.MeshPhysicalMaterial {
  const textures = useMemo(() => getSharedYarnTextures(), []);
  const useTextureMap = options?.useTextureMap ?? true;

  const material = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(color),
      map: useTextureMap ? textures.aoTintMap : null,
      roughness: options?.roughness ?? 0.9,
      roughnessMap: textures.roughnessMap,
      metalness: 0.0,
      sheen: options?.sheen ?? 0.45,
      sheenRoughness: 0.9,
      sheenColor: new THREE.Color(color).lerp(new THREE.Color('#FFFDF9'), 0.42),
      bumpMap: textures.bumpMap,
      bumpScale: options?.bumpScale ?? 0.048,
    });
  }, [color, options?.roughness, options?.sheen, options?.bumpScale, useTextureMap, textures]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  return material;
}

/** Centralized crochet material helper. */
export function CrochetMaterial() {
  return null;
}
