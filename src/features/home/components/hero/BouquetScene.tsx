import { useMemo, type RefObject } from 'react';
import type * as THREE from 'three';
import { Sunflower3D } from './flowers/Sunflower3D';
import { Rose3D } from './flowers/Rose3D';
import { Daisy3D } from './flowers/Daisy3D';
import { CrochetLeaf } from './components/CrochetLeaf';
import { CrochetStem } from './components/CrochetStem';
import { BouquetWrapper } from './components/BouquetWrapper';
import { SatinRibbon } from './components/SatinRibbon';

export interface BouquetGroupRefs {
  sunflowers?: RefObject<THREE.Group | null>;
  rose?: RefObject<THREE.Group | null>;
  daisies?: RefObject<THREE.Group | null>;
  leavesAndStems?: RefObject<THREE.Group | null>;
  wrapper?: RefObject<THREE.Group | null>;
  ribbon?: RefObject<THREE.Group | null>;
}

export interface BouquetSceneProps {
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  groupRefs?: BouquetGroupRefs;
}

const ORANGE_SUNFLOWER_PALETTE_A: [string, string, string] = [
  '#F58C14',
  '#E07208',
  '#FFA32E',
];
const ORANGE_SUNFLOWER_PALETTE_B: [string, string, string] = [
  '#EE8010',
  '#D96806',
  '#F89824',
];

/**
 * Complete procedural 3D crochet bouquet matching the reference photograph:
 * - Two prominent golden-orange crochet sunflowers
 * - One large deep-red layered crochet rose in front
 * - Four small white crochet daisies along the right & lower side
 * - Dark botanical-green crochet leaves & curved stems
 * - Black & gold cone wrapping with sheer silver-grey organza mesh & bow
 *
 * Accepts optional `groupRefs` so the storytelling section can independently
 * animate each component group without duplicating the bouquet model.
 */
export function BouquetScene({
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  groupRefs,
}: BouquetSceneProps) {
  const stemPaths = useMemo<[number, number, number][][]>(
    () => [
      // Left sunflower stem
      [
        [-0.24, 0.72, -0.02],
        [-0.18, 0.12, 0.0],
        [-0.08, -0.68, 0.08],
      ],
      // Right sunflower stem
      [
        [0.44, 0.42, -0.04],
        [0.3, -0.1, 0.0],
        [0.1, -0.68, 0.08],
      ],
      // Red rose stem
      [
        [-0.14, 0.02, 0.3],
        [-0.1, -0.36, 0.22],
        [-0.04, -0.72, 0.12],
      ],
      // Daisy cluster stems
      [
        [0.4, -0.14, 0.24],
        [0.26, -0.44, 0.18],
        [0.12, -0.72, 0.12],
      ],
      [
        [0.54, -0.36, 0.26],
        [0.36, -0.56, 0.2],
        [0.16, -0.74, 0.12],
      ],
    ],
    []
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Group 1: Black & gold layered outer cone wrap + silver organza mesh + handle */}
      <group ref={groupRefs?.wrapper}>
        <BouquetWrapper />
      </group>

      {/* Group 2: Gathered silver-white organza mesh bow around the neck */}
      <group ref={groupRefs?.ribbon}>
        <SatinRibbon />
      </group>

      {/* Group 3: Curved dark botanical-green stems & leaves */}
      <group ref={groupRefs?.leavesAndStems}>
        {stemPaths.map((pts, i) => (
          <CrochetStem key={`stem-${i}`} points={pts} radius={0.032} color="#1E4B2B" />
        ))}

        {/* Upper-right sprig behind sunflowers */}
        <CrochetLeaf
          position={[0.18, 0.78, -0.14]}
          rotation={[0.1, 0.15, -0.36]}
          scale={0.78}
          length={0.58}
          width={0.26}
          color="#1D4A2C"
        />
        <CrochetLeaf
          position={[0.22, 0.88, -0.16]}
          rotation={[0.08, -0.1, -0.05]}
          scale={0.68}
          length={0.52}
          width={0.23}
          color="#235734"
        />
        {/* Left side lush leaf sprig above red rose */}
        <CrochetLeaf
          position={[-0.4, 0.18, 0.14]}
          rotation={[0.2, 0.25, 0.56]}
          scale={0.86}
          length={0.56}
          width={0.25}
          color="#1A4528"
        />
        <CrochetLeaf
          position={[-0.44, 0.08, 0.18]}
          rotation={[0.18, 0.18, 0.92]}
          scale={0.78}
          length={0.52}
          width={0.24}
          color="#225532"
        />
        <CrochetLeaf
          position={[-0.36, 0.26, 0.1]}
          rotation={[0.12, 0.18, 0.18]}
          scale={0.72}
          length={0.48}
          width={0.22}
          color="#1E4B2B"
        />
        {/* Right lower accent leaf */}
        <CrochetLeaf
          position={[0.24, -0.08, 0.08]}
          rotation={[0.22, -0.18, -0.68]}
          scale={0.66}
          length={0.46}
          width={0.22}
          color="#1D4A2C"
        />
      </group>

      {/* Group 4: Two Prominent Golden-Orange Crochet Sunflowers */}
      <group ref={groupRefs?.sunflowers}>
        <Sunflower3D
          id="bouquet-sunflower-left"
          position={[-0.24, 0.82, 0.04]}
          rotation={[-0.14, 0.22, 0.1]}
          scale={0.62}
          petalPalette={ORANGE_SUNFLOWER_PALETTE_A}
          rimColor="#DF730A"
          strandColor="#C96205"
          showStem={false}
          showLeaves={false}
        />

        <Sunflower3D
          id="bouquet-sunflower-right"
          position={[0.42, 0.46, 0.08]}
          rotation={[-0.16, -0.14, -0.14]}
          scale={0.58}
          petalPalette={ORANGE_SUNFLOWER_PALETTE_B}
          rimColor="#D46606"
          strandColor="#BC5804"
          showStem={false}
          showLeaves={false}
        />
      </group>

      {/* Group 5: One Large Deep-Red Crochet Rose positioned in front */}
      <group ref={groupRefs?.rose}>
        <Rose3D
          id="bouquet-red-rose"
          position={[-0.12, -0.08, 0.34]}
          rotation={[0.42, -0.18, 0.06]}
          scale={0.98}
          color="#C1121F"
        />
      </group>

      {/* Group 6: Small White Crochet Daisies along the right and lower side */}
      <group ref={groupRefs?.daisies}>
        <Daisy3D
          id="bouquet-daisy-1"
          position={[0.38, -0.08, 0.3]}
          rotation={[-0.12, -0.1, 0.18]}
          scale={0.62}
        />
        <Daisy3D
          id="bouquet-daisy-2"
          position={[0.58, -0.26, 0.28]}
          rotation={[-0.18, -0.22, -0.14]}
          scale={0.6}
        />
        <Daisy3D
          id="bouquet-daisy-3"
          position={[0.32, -0.34, 0.34]}
          rotation={[-0.08, 0.08, 0.26]}
          scale={0.58}
        />
        <Daisy3D
          id="bouquet-daisy-4"
          position={[0.56, -0.52, 0.32]}
          rotation={[-0.14, -0.18, -0.22]}
          scale={0.56}
        />
      </group>
    </group>
  );
}
