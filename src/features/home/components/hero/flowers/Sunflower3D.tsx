import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { CrochetPetal } from './CrochetPetal';
import { CrochetStem } from '../components/CrochetStem';
import { CrochetLeaf } from '../components/CrochetLeaf';
import { useCrochetYarnMaterial } from '../materials/CrochetMaterial';

export interface SunflowerGroupRefs {
  petals?: RefObject<THREE.Group | null>;
  centre?: RefObject<THREE.Group | null>;
  calyx?: RefObject<THREE.Group | null>;
  leaves?: RefObject<THREE.Group | null>;
  stem?: RefObject<THREE.Group | null>;
}

export interface Sunflower3DProps {
  id?: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  selected?: boolean;
  onSelect?: (id: string) => void;
  groupRefs?: SunflowerGroupRefs;
  petalPalette?: [string, string, string];
  rimColor?: string;
  strandColor?: string;
  showStem?: boolean;
  showLeaves?: boolean;
}

const BROWN_SHADES = [
  '#4B2E1E',
  '#5F3C26',
  '#3A2215',
  '#754C2E',
  '#523220',
  '#684229',
];

// Deterministic pseudo-random helper for organic handmade irregularity
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function Sunflower3D({
  id = 'sunflower-1',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  onSelect,
  groupRefs,
  petalPalette = ['#EAB844', '#DDA531', '#F3CA62'],
  rimColor = '#DFAA35',
  strandColor = '#D39A27',
  showStem = true,
  showLeaves = true,
}: Sunflower3DProps) {
  // Shared reusable yarn materials
  const petalGold = useCrochetYarnMaterial(petalPalette[0], {
    roughness: 0.91,
    sheen: 0.52,
    bumpScale: 0.055,
  });
  const petalWarm = useCrochetYarnMaterial(petalPalette[1], {
    roughness: 0.92,
    sheen: 0.46,
    bumpScale: 0.055,
  });
  const petalSoft = useCrochetYarnMaterial(petalPalette[2], {
    roughness: 0.9,
    sheen: 0.55,
    bumpScale: 0.052,
  });
  const rimMat = useCrochetYarnMaterial(rimColor, {
    roughness: 0.93,
    sheen: 0.48,
    bumpScale: 0.045,
    useTextureMap: false,
  });
  const strandMat = useCrochetYarnMaterial(strandColor, {
    roughness: 0.92,
    sheen: 0.42,
    bumpScale: 0.04,
    useTextureMap: false,
  });

  const centerMat = useCrochetYarnMaterial('#462A1B', {
    roughness: 0.96,
    sheen: 0.25,
    bumpScale: 0.06,
  });

  const calyxMat = useCrochetYarnMaterial('#6F7E5F', {
    roughness: 0.92,
    sheen: 0.3,
    bumpScale: 0.05,
  });

  const calyxNeckMat = useCrochetYarnMaterial('#5D6D4F', {
    roughness: 0.93,
    sheen: 0.28,
    bumpScale: 0.05,
  });

  const stemPoints = useMemo<[number, number, number][]>(
    () => [
      [0, -0.04, -0.14],
      [0.015, -0.38, -0.16],
      [-0.02, -0.82, -0.12],
      [-0.04, -1.28, -0.07],
      [-0.02, -1.72, -0.04],
    ],
    []
  );

  // Per-instance tinted knot material
  const knotMat = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.95,
      metalness: 0.0,
      sheen: 0.35,
      sheenRoughness: 0.88,
      sheenColor: new THREE.Color('#BA8E6A'),
    });
  }, []);

  const ringStitchMat = useCrochetYarnMaterial('#764D30', {
    roughness: 0.93,
    sheen: 0.34,
    bumpScale: 0.045,
    useTextureMap: false,
  });

  // Dome parameters (single source of truth)
  const domeRadius = 0.39;
  const domeScaleZ = 0.46;
  const domeCenterZ = 0.02;

  const knotGeo = useMemo(() => new THREE.TorusGeometry(0.034, 0.019, 8, 12), []);
  const puffGeo = useMemo(() => new THREE.SphereGeometry(0.031, 9, 8), []);
  const outerRingGeo = useMemo(() => new THREE.TorusGeometry(0.038, 0.018, 7, 11), []);

  const knotRef = useRef<THREE.InstancedMesh>(null);
  const puffRef = useRef<THREE.InstancedMesh>(null);
  const outerRingRef = useRef<THREE.InstancedMesh>(null);

  const knotCount = 165;
  const puffCount = 110;
  const outerRingCount = 30;

  useEffect(() => {
    const knotMesh = knotRef.current;
    const puffMesh = puffRef.current;
    const ringMesh = outerRingRef.current;
    if (!knotMesh || !puffMesh || !ringMesh) return;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    const surfaceZ = (r: number) => {
      const ratio = Math.min(0.99, r / domeRadius);
      return domeCenterZ + Math.sqrt(1 - ratio * ratio) * (domeRadius * domeScaleZ);
    };

    // 1. Irregular, organically jittered crochet French-knot loops
    for (let i = 0; i < knotCount; i++) {
      const j1 = hash(i * 3 + 1) - 0.5;
      const j2 = hash(i * 3 + 2) - 0.5;
      const j3 = hash(i * 3 + 3);

      const baseR = 0.355 * Math.sqrt((i + 0.3) / knotCount);
      const r = Math.min(0.365, Math.max(0, baseR + j1 * 0.028));
      const theta = i * goldenAngle + j2 * 0.24;
      const x = r * Math.cos(theta);
      const y = r * Math.sin(theta);
      const z = surfaceZ(r) + 0.014 + j3 * 0.016;

      dummy.position.set(x, y, z);
      dummy.rotation.set(
        -(y / domeRadius) * 0.58 + j1 * 0.55,
        (x / domeRadius) * 0.58 + j2 * 0.55,
        theta + j3 * Math.PI
      );
      const s = 0.78 + j3 * 0.48;
      dummy.scale.set(s, s * (0.9 + j1 * 0.25), s * 1.18);
      dummy.updateMatrix();
      knotMesh.setMatrixAt(i, dummy.matrix);

      // Slightly darker deep core, warmer toasted cocoa near outer rim
      const shadeIdx =
        r < 0.16 && j3 < 0.5 ? 2 : Math.floor(j3 * BROWN_SHADES.length) % BROWN_SHADES.length;
      color.set(BROWN_SHADES[shadeIdx]);
      knotMesh.setColorAt(i, color);
    }
    knotMesh.instanceMatrix.needsUpdate = true;
    if (knotMesh.instanceColor) knotMesh.instanceColor.needsUpdate = true;

    // 2. Organic puff-stitch nubs filling gaps with varied depth
    for (let i = 0; i < puffCount; i++) {
      const j1 = hash(i * 5 + 11) - 0.5;
      const j2 = hash(i * 5 + 12) - 0.5;
      const j3 = hash(i * 5 + 13);

      const r = Math.min(0.34, Math.max(0, 0.33 * Math.sqrt((i + 0.5) / puffCount) + j1 * 0.024));
      const theta = i * goldenAngle + 1.3 + j2 * 0.3;
      const x = r * Math.cos(theta);
      const y = r * Math.sin(theta);
      const z = surfaceZ(r) + 0.01 + j3 * 0.018;

      dummy.position.set(x, y, z);
      dummy.rotation.set(j1 * 0.6, j2 * 0.6, theta);
      const s = 0.75 + j3 * 0.45;
      dummy.scale.set(s * 1.15, s * 0.88, s * 0.95);
      dummy.updateMatrix();
      puffMesh.setMatrixAt(i, dummy.matrix);

      color.set(BROWN_SHADES[(i + Math.floor(j3 * 3)) % BROWN_SHADES.length]);
      puffMesh.setColorAt(i, color);
    }
    puffMesh.instanceMatrix.needsUpdate = true;
    if (puffMesh.instanceColor) puffMesh.instanceColor.needsUpdate = true;

    // 3. Textured irregular crochet collar ring framing the petals
    for (let i = 0; i < outerRingCount; i++) {
      const j = hash(i * 7 + 21) - 0.5;
      const theta = (i / outerRingCount) * Math.PI * 2 + j * 0.08;
      const r = 0.382 + j * 0.012;
      dummy.position.set(
        r * Math.cos(theta),
        r * Math.sin(theta),
        domeCenterZ + 0.032 + j * 0.01
      );
      dummy.rotation.set(0.35 + j * 0.2, j * 0.18, theta + Math.PI / 2);
      const s = 0.92 + Math.abs(j) * 0.25;
      dummy.scale.set(s, s * 1.12, s);
      dummy.updateMatrix();
      ringMesh.setMatrixAt(i, dummy.matrix);
    }
    ringMesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      knotGeo.dispose();
      puffGeo.dispose();
      outerRingGeo.dispose();
      knotMat.dispose();
    };
  }, [knotGeo, puffGeo, outerRingGeo, knotMat]);

  const petalMats = useMemo(
    () => [petalGold, petalWarm, petalSoft],
    [petalGold, petalWarm, petalSoft]
  );

  const outerPetals = useMemo(() => {
    return Array.from({ length: 13 }, (_, i) => {
      const j = hash(i * 11 + 3) - 0.5;
      const angle = (i / 13) * Math.PI * 2 + j * 0.09;
      return {
        key: `outer-${i}`,
        angle,
        seed: i * 1.37,
        length: 0.72 + j * 0.08,
        width: 0.33 + (i % 2) * 0.03,
        curl: 0.7 + (i % 3) * 0.12,
        tilt: -0.22 + j * 0.12,
        matIndex: i % 3,
      };
    });
  }, []);

  const innerPetals = useMemo(() => {
    return Array.from({ length: 11 }, (_, i) => {
      const j = hash(i * 13 + 7) - 0.5;
      const angle = (i / 11) * Math.PI * 2 + 0.24 + j * 0.09;
      return {
        key: `inner-${i}`,
        angle,
        seed: i * 2.11 + 5,
        length: 0.62 + j * 0.07,
        width: 0.3 + (i % 3) * 0.02,
        curl: 0.92 + j * 0.15,
        tilt: -0.05 + j * 0.12,
        matIndex: (i + 2) % 3,
      };
    });
  }, []);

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
      {/* Group 1: Calyx (backing cup + receptacle collar) */}
      <group ref={groupRefs?.calyx}>
        {/* Green crocheted calyx backing cup so side & back views look finished */}
        <mesh
          material={calyxMat}
          position={[0, 0, -0.09]}
          scale={[1.05, 1.05, 0.38]}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[0.42, 24, 14]} />
        </mesh>

        {/* Crocheted calyx receptacle collar joining flower head to stem */}
        <mesh
          material={calyxNeckMat}
          position={[0, -0.05, -0.135]}
          rotation={[0.38, 0, 0]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.14, 0.068, 0.16, 16]} />
        </mesh>
      </group>

      {/* Group 2: Stem */}
      {showStem && (
        <group ref={groupRefs?.stem}>
          <CrochetStem points={stemPoints} radius={0.046} color="#5F7050" />
        </group>
      )}

      {/* Group 3: Leaves */}
      {showLeaves && (
        <group ref={groupRefs?.leaves}>
          <CrochetLeaf
            position={[-0.025, -0.96, -0.105]}
            rotation={[0.18, 0.22, 1.06]}
            scale={1.08}
            length={0.64}
            width={0.31}
            arch={0.14}
            color="#6D7D5C"
          />
          <CrochetLeaf
            position={[-0.032, -1.16, -0.085]}
            rotation={[0.2, -0.22, -1.0]}
            scale={1.04}
            length={0.62}
            width={0.3}
            arch={0.13}
            color="#7A8A68"
          />
          <CrochetLeaf
            position={[-0.036, -1.36, -0.065]}
            rotation={[0.28, 0.32, 1.24]}
            scale={0.86}
            length={0.5}
            width={0.25}
            arch={0.11}
            color="#627152"
          />
        </group>
      )}

      {/* Group 4: Centre (dome + French knots + puff nubs + collar stitches) */}
      <group ref={groupRefs?.centre}>
        {/* Raised rounded crochet centre dome */}
        <mesh
          material={centerMat}
          position={[0, 0, domeCenterZ]}
          scale={[1, 1, domeScaleZ]}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[domeRadius, 32, 20]} />
        </mesh>

        {/* Instanced irregular French-knot loops */}
        <instancedMesh
          ref={knotRef}
          args={[knotGeo, knotMat, knotCount]}
          castShadow
          receiveShadow
        />

        {/* Instanced organic puff-stitch nubs */}
        <instancedMesh
          ref={puffRef}
          args={[puffGeo, knotMat, puffCount]}
          castShadow
          receiveShadow
        />

        {/* Outer crochet collar stitches */}
        <instancedMesh
          ref={outerRingRef}
          args={[outerRingGeo, ringStitchMat, outerRingCount]}
          castShadow
          receiveShadow
        />
      </group>

      {/* Group 5: Petals (outer + inner staggered petal rings) */}
      <group ref={groupRefs?.petals}>
        {outerPetals.map((p) => (
          <group key={p.key} rotation={[0, 0, p.angle]}>
            <CrochetPetal
              length={p.length}
              width={p.width}
              curl={p.curl}
              seed={p.seed}
              position={[0, 0.28, -0.035]}
              rotation={[p.tilt, 0, 0]}
              material={petalMats[p.matIndex]}
              rimMaterial={rimMat}
              strandMaterial={strandMat}
            />
          </group>
        ))}

        {innerPetals.map((p) => (
          <group key={p.key} rotation={[0, 0, p.angle]}>
            <CrochetPetal
              length={p.length}
              width={p.width}
              curl={p.curl}
              seed={p.seed}
              position={[0, 0.26, 0.025]}
              rotation={[p.tilt, 0, 0]}
              material={petalMats[p.matIndex]}
              rimMaterial={rimMat}
              strandMaterial={strandMat}
            />
          </group>
        ))}
      </group>
    </group>
  );
}
