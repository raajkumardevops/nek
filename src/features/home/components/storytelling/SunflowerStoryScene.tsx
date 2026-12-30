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
import { BouquetScene, type BouquetGroupRefs } from '../hero/BouquetScene';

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

// Smooth bell weight [0..1] with generous hold plateau for unhurried reading
function stageBand(
  p: number,
  start: number,
  peakStart: number,
  peakEnd: number,
  end: number
): number {
  if (p <= start || p >= end) return 0;
  if (p < peakStart) return smoothstep(start, peakStart, p);
  if (p > peakEnd) return 1 - smoothstep(peakEnd, end, p);
  return 1;
}

interface TrackedMaterial {
  material: THREE.Material & {
    opacity: number;
    transparent: boolean;
    depthWrite: boolean;
  };
  baseOpacity: number;
  baseTransparent: boolean;
  baseDepthWrite: boolean;
}

function collectGroupMaterials(group: THREE.Object3D): TrackedMaterial[] {
  const clonedMap = new Map<THREE.Material, THREE.Material>();
  const tracked: TrackedMaterial[] = [];

  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;

    const handleSingle = (orig: THREE.Material): THREE.Material => {
      const existing = clonedMap.get(orig);
      if (existing) return existing;

      // Clone so opacity animations never mutate shared hero materials
      const clone = orig.clone() as TrackedMaterial['material'];
      clonedMap.set(orig, clone);
      tracked.push({
        material: clone,
        baseOpacity: typeof clone.opacity === 'number' ? clone.opacity : 1,
        baseTransparent: Boolean(clone.transparent),
        baseDepthWrite: clone.depthWrite !== false,
      });
      return clone;
    };

    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map(handleSingle);
    } else {
      mesh.material = handleSingle(mesh.material);
    }
  });

  return tracked;
}

function applyGroupOpacity(tracked: TrackedMaterial[], factor: number): void {
  const clamped = Math.max(0, Math.min(1, factor));
  const isOpaque = clamped >= 0.995;

  for (let i = 0; i < tracked.length; i++) {
    const item = tracked[i];
    const mat = item.material;

    if (isOpaque) {
      if (mat.opacity !== item.baseOpacity) mat.opacity = item.baseOpacity;
      if (mat.transparent !== item.baseTransparent) {
        mat.transparent = item.baseTransparent;
        mat.needsUpdate = true;
      }
      if (mat.depthWrite !== item.baseDepthWrite) mat.depthWrite = item.baseDepthWrite;
    } else {
      const nextOpacity = item.baseOpacity * clamped;
      if (Math.abs(mat.opacity - nextOpacity) > 0.002) mat.opacity = nextOpacity;
      if (!mat.transparent) {
        mat.transparent = true;
        mat.needsUpdate = true;
      }
      if (mat.depthWrite) mat.depthWrite = false;
    }
  }
}

const CAMERA_CONFIG = {
  position: [0, 0.12, 7.2] as [number, number, number],
  fov: 38,
};

const GL_CONFIG = {
  alpha: true,
  antialias: true,
  powerPreference: 'high-performance' as const,
};

const BouquetStoryRig = memo(function BouquetStoryRig({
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
  const sunflowersRef = useRef<THREE.Group>(null);
  const roseRef = useRef<THREE.Group>(null);
  const daisiesRef = useRef<THREE.Group>(null);
  const leavesRef = useRef<THREE.Group>(null);
  const wrapperRef = useRef<THREE.Group>(null);
  const ribbonRef = useRef<THREE.Group>(null);

  const trackedMatsRef = useRef<{
    sunflowers: TrackedMaterial[];
    rose: TrackedMaterial[];
    daisies: TrackedMaterial[];
    leaves: TrackedMaterial[];
    wrapper: TrackedMaterial[];
    ribbon: TrackedMaterial[];
  } | null>(null);

  const groupRefs = useMemo<BouquetGroupRefs>(
    () => ({
      sunflowers: sunflowersRef,
      rose: roseRef,
      daisies: daisiesRef,
      leavesAndStems: leavesRef,
      wrapper: wrapperRef,
      ribbon: ribbonRef,
    }),
    []
  );

  // Clone materials once on mount so focus opacity never affects the Hero Bouquet
  useEffect(() => {
    const sunflowers = sunflowersRef.current;
    const rose = roseRef.current;
    const daisies = daisiesRef.current;
    const leaves = leavesRef.current;
    const wrapper = wrapperRef.current;
    const ribbon = ribbonRef.current;

    if (!sunflowers || !rose || !daisies || !leaves || !wrapper || !ribbon) return;

    const collected = {
      sunflowers: collectGroupMaterials(sunflowers),
      rose: collectGroupMaterials(rose),
      daisies: collectGroupMaterials(daisies),
      leaves: collectGroupMaterials(leaves),
      wrapper: collectGroupMaterials(wrapper),
      ribbon: collectGroupMaterials(ribbon),
    };
    trackedMatsRef.current = collected;

    return () => {
      const all = [
        ...collected.sunflowers,
        ...collected.rose,
        ...collected.daisies,
        ...collected.leaves,
        ...collected.wrapper,
        ...collected.ribbon,
      ];
      all.forEach((item) => item.material.dispose());
      trackedMatsRef.current = null;
    };
  }, []);

  // Deterministic multi-directional exploded view + focus-based opacity
  useEffect(() => {
    const applyProgress = (p: number) => {
      const rig = rigRef.current;
      const sunflowers = sunflowersRef.current;
      const rose = roseRef.current;
      const daisies = daisiesRef.current;
      const leaves = leavesRef.current;
      const wrapper = wrapperRef.current;
      const ribbon = ribbonRef.current;
      const tracked = trackedMatsRef.current;

      if (!rig || !sunflowers || !rose || !daisies || !leaves || !wrapper || !ribbon) {
        return;
      }

      const m = reducedMotion ? 0.35 : 1;

      // Global exploded state across Stages 02–07 (0 assembled → 1 exploded → 0 reassembled)
      const explode = stageBand(p, 0.08, 0.14, 0.86, 0.92);

      // Individual stage spotlight weights aligned with SunflowerStorySection boundaries
      const wSun = stageBand(p, 0.1, 0.14, 0.215, 0.255);
      const wRose = stageBand(p, 0.235, 0.275, 0.345, 0.385);
      const wDaisy = stageBand(p, 0.365, 0.405, 0.475, 0.515);
      const wLeaves = stageBand(p, 0.495, 0.535, 0.605, 0.645);
      const wWrap = stageBand(p, 0.625, 0.665, 0.735, 0.775);
      const wRibbon = stageBand(p, 0.755, 0.795, 0.86, 0.9);

      // Base constellation factor (0.45) + extra pop toward viewer when actively focused (0.55)
      const sunAmt = (explode * 0.42 + wSun * 0.58) * m;
      const roseAmt = (explode * 0.42 + wRose * 0.58) * m;
      const daisyAmt = (explode * 0.45 + wDaisy * 0.55) * m;
      const leafAmt = (explode * 0.45 + wLeaves * 0.55) * m;
      const wrapAmt = (explode * 0.42 + wWrap * 0.58) * m;
      const ribbonAmt = (explode * 0.42 + wRibbon * 0.58) * m;

      // 1. Sunflowers: upward & slightly forward
      sunflowers.position.set(0, sunAmt * 0.92, sunAmt * 0.44);
      sunflowers.scale.setScalar(1 + wSun * 0.08 * m);

      // 2. Red Rose: forward & slightly downward
      rose.position.set(-roseAmt * 0.08, -roseAmt * 0.18, roseAmt * 0.92);
      rose.scale.setScalar(1 + wRose * 0.14 * m);

      // 3. White Daisies: right & slightly forward
      daisies.position.set(daisyAmt * 0.72, daisyAmt * 0.08, daisyAmt * 0.56);
      daisies.scale.setScalar(1 + wDaisy * 0.12 * m);

      // 4. Leaves & Stems: left & slightly downward
      leaves.position.set(-leafAmt * 0.66, -leafAmt * 0.22, leafAmt * 0.46);
      leaves.scale.setScalar(1 + wLeaves * 0.08 * m);

      // 5. Black & Gold Wrapper: downward & slightly backward
      wrapper.position.set(0, -wrapAmt * 0.76, -wrapAmt * 0.42);
      wrapper.scale.setScalar(1);

      // 6. Silver Organza Ribbon: forward & slightly downward
      ribbon.position.set(0, -ribbonAmt * 0.28, ribbonAmt * 0.98);
      ribbon.scale.setScalar(1 + wRibbon * 0.24 * m);

      // Focus-based opacity: active part at 1.0, others smoothly fade to 0.28–0.36
      if (tracked) {
        const sunOp = 1 - Math.max(0, explode - wSun) * 0.7; // down to ~0.30
        const roseOp = 1 - Math.max(0, explode - wRose) * 0.72; // down to ~0.28
        const daisyOp = 1 - Math.max(0, explode - wDaisy) * 0.72; // down to ~0.28
        const leafOp = 1 - Math.max(0, explode - wLeaves) * 0.65; // down to ~0.35
        const wrapOp = 1 - Math.max(0, explode - wWrap) * 0.66; // down to ~0.34
        const ribbonOp = 1 - Math.max(0, explode - wRibbon) * 0.7; // down to ~0.30

        applyGroupOpacity(tracked.sunflowers, sunOp);
        applyGroupOpacity(tracked.rose, roseOp);
        applyGroupOpacity(tracked.daisies, daisyOp);
        applyGroupOpacity(tracked.leaves, leafOp);
        applyGroupOpacity(tracked.wrapper, wrapOp);
        applyGroupOpacity(tracked.ribbon, ribbonOp);
      }

      // Dynamic optical framing so the entire exploded constellation stays unclipped
      const baseScale =
        size.width < 340
          ? 0.78
          : size.width < 460
            ? 0.9
            : size.width < 600
              ? 0.98
              : 1.08;
      const fitScale = baseScale * (1 - explode * 0.14 * m);
      rig.scale.setScalar(fitScale);
      rig.position.set(0, 0.12 - explode * 0.04 * m, 0);

      // Restrained yaw gently shifts toward active side, returning exactly to 0.08
      const yaw =
        0.08 +
        (wSun * 0.06 - wRose * 0.08 - wDaisy * 0.16 + wLeaves * 0.16 + wWrap * 0.04) * m;
      rig.rotation.set(-0.04, yaw, 0);

      invalidate();
    };

    applyProgress(progressRef.current);
    return subscribeProgress(applyProgress);
  }, [invalidate, progressRef, reducedMotion, size.width, subscribeProgress]);

  return (
    <group ref={rigRef}>
      <BouquetScene groupRefs={groupRefs} />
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
 * Demand-rendered 3D Canvas reusing the complete Hero BouquetScene for the
 * 8-stage exploded-view "Inside Your Custom Bouquet" storytelling section.
 */
export const SunflowerStoryScene = memo(function SunflowerStoryScene({
  progressRef,
  reducedMotion,
  subscribeProgress,
  fallback,
  className,
}: SunflowerStorySceneProps) {
  return (
    <div className={className} aria-label="Interactive 3D bouquet anatomy storytelling">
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
            intensity={1.6}
            color="#FFF6EA"
            castShadow
            shadow-mapSize-width={512}
            shadow-mapSize-height={512}
          />
          <directionalLight
            position={[-3.5, 2.2, 2.6]}
            intensity={0.78}
            color="#E8D8D5"
          />
          <directionalLight
            position={[0, 2.8, -3.6]}
            intensity={0.82}
            color="#FFFDF9"
          />

          <BouquetStoryRig
            progressRef={progressRef}
            reducedMotion={reducedMotion}
            subscribeProgress={subscribeProgress}
          />
        </Canvas>
      </StorySceneErrorBoundary>
    </div>
  );
});
