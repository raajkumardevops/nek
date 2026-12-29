import {
  Component,
  memo,
  useEffect,
  useMemo,
  useRef,
  type ErrorInfo,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Sunflower3D, type SunflowerGroupRefs } from '../hero/flowers/Sunflower3D';

interface ErrorBoundaryState {
  hasError: boolean;
}

class StorySceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Fallback rendered cleanly
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

const CAMERA_CONFIG = {
  position: [0, 0, 7.4] as [number, number, number],
  fov: 38,
};

const GL_CONFIG = {
  alpha: true,
  antialias: true,
  powerPreference: 'high-performance' as const,
};

// Exact non-overlapping vertical offsets computed from Sunflower3D local geometry bounds:
//   petals local Y: [-1.00, +1.00]  → exploded [+0.86, +2.86]
//   centre local Y: [-0.42, +0.42]  → exploded [-0.08, +0.76]  (+0.10 gap below petals)
//   calyx  local Y: [-0.44, +0.44]  → exploded [-1.36, -0.48]  (+0.40 gap below centre)
//   leaves local Y: [-1.45, -0.65]  → exploded [-2.37, -1.57]  (+0.21 gap below calyx)
//   stem   local Y: [-1.72, -0.04]  → exploded [-4.24, -2.56]  (+0.19 gap below leaves)
const EXPLODED = {
  petalsY: 1.86,
  centreY: 0.34,
  centreZ: 0.26,
  calyxY: -0.92,
  leavesY: -0.92,
  stemY: -2.52,
} as const;

const StoryRig = memo(function StoryRig({
  progressRef,
  reducedMotion,
  subscribeProgress,
}: {
  progressRef: MutableRefObject<number>;
  reducedMotion: boolean;
  subscribeProgress: (cb: (p: number) => void) => () => void;
}) {
  const { invalidate, size } = useThree();

  const rigRef = useRef<THREE.Group>(null);
  const petalsRef = useRef<THREE.Group>(null);
  const centreRef = useRef<THREE.Group>(null);
  const calyxRef = useRef<THREE.Group>(null);
  const leavesRef = useRef<THREE.Group>(null);
  const stemRef = useRef<THREE.Group>(null);

  const groupRefs = useMemo<SunflowerGroupRefs>(
    () => ({
      petals: petalsRef,
      centre: centreRef,
      calyx: calyxRef,
      leaves: leavesRef,
      stem: stemRef,
    }),
    []
  );

  // Subtle horizontal alignment rings shown softly between exploded layers
  const ringGeo = useMemo(() => new THREE.TorusGeometry(0.68, 0.006, 6, 64), []);
  const ringMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#D4B7AD',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    []
  );
  const ringsGroupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    return () => {
      ringGeo.dispose();
      ringMat.dispose();
    };
  }, [ringGeo, ringMat]);

  // Apply discrete step-by-step transforms directly via refs (zero React re-renders)
  useEffect(() => {
    const applyProgress = (p: number) => {
      const rig = rigRef.current;
      const petals = petalsRef.current;
      const centre = centreRef.current;
      const calyx = calyxRef.current;
      const leaves = leavesRef.current;
      const stem = stemRef.current;
      const rings = ringsGroupRef.current;

      if (!rig || !petals || !centre || !calyx || !leaves || !stem) return;

      const motionFactor = reducedMotion ? 0.4 : 1;

      // Discrete sequential stage activations (each holds stationary once completed!)
      // Step 01 (0.00–0.14): Complete assembled flower
      // Step 02 (0.14–0.30): ONLY petals move upward (0.14 → 0.24, hold 0.24 → 0.30)
      const petalsActive = smoothstep(0.14, 0.24, p);
      // Step 03 (0.30–0.46): ONLY centre moves upward/forward (0.30 → 0.40, hold 0.40 → 0.46)
      const centreActive = smoothstep(0.3, 0.4, p);
      // Step 04 (0.46–0.62): ONLY calyx moves downward (0.46 → 0.56, hold 0.56 → 0.62)
      const calyxActive = smoothstep(0.46, 0.56, p);
      // Step 05 (0.62–0.80): ONLY leaves & stem move downward (hold 0.76 → 0.80)
      const leavesActive = smoothstep(0.62, 0.71, p);
      const stemActive = smoothstep(0.67, 0.76, p);
      // Step 06 (0.80–1.00): Exact reassembly back to [0, 0, 0] (0.80 → 0.93, hold 0.93 → 1.00)
      const reassembleFactor = 1 - smoothstep(0.8, 0.93, p);

      const pFactor = petalsActive * reassembleFactor * motionFactor;
      const cFactor = centreActive * reassembleFactor * motionFactor;
      const caFactor = calyxActive * reassembleFactor * motionFactor;
      const lFactor = leavesActive * reassembleFactor * motionFactor;
      const sFactor = stemActive * reassembleFactor * motionFactor;

      const petalY = EXPLODED.petalsY * pFactor;
      const centreY = EXPLODED.centreY * cFactor;
      const centreZ = EXPLODED.centreZ * cFactor;
      const calyxY = EXPLODED.calyxY * caFactor;
      const leavesY = EXPLODED.leavesY * lFactor;
      const stemY = EXPLODED.stemY * sFactor;

      // Exact group transforms (return precisely to 0 when reassembled)
      petals.position.set(0, petalY, 0);
      petals.rotation.set(0, 0, 0);
      petals.scale.setScalar(1);

      centre.position.set(0, centreY, centreZ);
      centre.rotation.set(0, 0, 0);
      centre.scale.setScalar(1);

      calyx.position.set(0, calyxY, 0);
      calyx.rotation.set(0, 0, 0);
      calyx.scale.setScalar(1);

      leaves.position.set(0, leavesY, 0);
      leaves.rotation.set(0, 0, 0);
      leaves.scale.setScalar(1);

      stem.position.set(0, stemY, 0);
      stem.rotation.set(0, 0, 0);
      stem.scale.setScalar(1);

      // Dynamically fit & vertically center the current stack bounds inside the camera frustum
      // so zero components ever clip at the top or bottom on desktop or tablet.
      const maxY = Math.max(1.0 + petalY, 0.42 + centreY);
      const minY = Math.min(-1.72 + stemY, -1.45 + leavesY, -0.44 + calyxY);
      const stackHeight = Math.max(2.72, maxY - minY);
      const stackMidY = (maxY + minY) * 0.5;

      // Visible vertical height at z=7.4, fov=38° is ~5.10 units; target ~82% fill
      const widthBias = size.width < 520 ? 0.88 : 1.0;
      const targetFitScale = Math.min(1.22, (4.25 / stackHeight) * widthBias);

      rig.scale.setScalar(targetFitScale);
      rig.position.set(0, -stackMidY * targetFitScale, 0);

      // Gentle editorial turntable angle during middle stages, returning exactly to 0.24 on reassembly
      const rotProgress = petalsActive * reassembleFactor;
      rig.rotation.set(-0.06, 0.24 + rotProgress * 0.14 * motionFactor, 0);

      // Subtle guide rings fade in softly once separation begins and disappear on reassembly
      const ringVisibility = petalsActive * reassembleFactor;
      ringMat.opacity = ringVisibility * 0.24;
      if (rings) {
        rings.visible = ringVisibility > 0.02;
      }

      invalidate();
    };

    applyProgress(progressRef.current);
    return subscribeProgress(applyProgress);
  }, [invalidate, progressRef, reducedMotion, ringMat, size.width, subscribeProgress]);

  return (
    <group ref={rigRef}>
      <Sunflower3D groupRefs={groupRefs} />

      {/* Subtle exploded anatomy alignment rings */}
      <group ref={ringsGroupRef} visible={false}>
        <mesh
          geometry={ringGeo}
          material={ringMat}
          position={[0, 0.8, -0.04]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={1.08}
        />
        <mesh
          geometry={ringGeo}
          material={ringMat}
          position={[0, -0.32, -0.04]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={0.76}
        />
        <mesh
          geometry={ringGeo}
          material={ringMat}
          position={[0, -1.46, -0.04]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={0.86}
        />
        <mesh
          geometry={ringGeo}
          material={ringMat}
          position={[0, -2.46, -0.04]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={0.62}
        />
      </group>
    </group>
  );
});

export interface SunflowerStorySceneProps {
  progressRef: MutableRefObject<number>;
  reducedMotion: boolean;
  subscribeProgress: (cb: (p: number) => void) => () => void;
  fallback: ReactNode;
  className?: string;
}

/**
 * Demand-rendered 3D Canvas for the discrete scroll-driven sunflower storytelling experience.
 * Zero continuous idle rendering: frames render only when scroll progress changes.
 */
export const SunflowerStoryScene = memo(function SunflowerStoryScene({
  progressRef,
  reducedMotion,
  subscribeProgress,
  fallback,
  className,
}: SunflowerStorySceneProps) {
  return (
    <div className={className} aria-label="Scroll-driven 3D crochet sunflower anatomy">
      <StorySceneErrorBoundary fallback={fallback}>
        <Canvas
          frameloop="demand"
          shadows="percentage"
          dpr={[1, 1.5]}
          camera={CAMERA_CONFIG}
          gl={GL_CONFIG}
          style={{ touchAction: 'pan-y' }}
        >
          <ambientLight intensity={0.86} color="#FFFDF9" />
          <directionalLight
            position={[3.8, 5, 4.8]}
            intensity={1.55}
            color="#FFF6EA"
            castShadow
            shadow-mapSize-width={512}
            shadow-mapSize-height={512}
          />
          <directionalLight
            position={[-3.5, 2.2, 2.6]}
            intensity={0.75}
            color="#E8D8D5"
          />
          <directionalLight
            position={[0, 2.8, -3.6]}
            intensity={0.85}
            color="#B28A55"
          />

          <StoryRig
            progressRef={progressRef}
            reducedMotion={reducedMotion}
            subscribeProgress={subscribeProgress}
          />
        </Canvas>
      </StorySceneErrorBoundary>
    </div>
  );
});
