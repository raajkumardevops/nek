import {
  Component,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Sunflower3D } from './flowers/Sunflower3D';
import { BouquetInteractionController } from './interactions/BouquetInteractionController';

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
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

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

// Module-level constants to avoid reallocating arrays/vectors across renders
const SUNFLOWER_POS: [number, number, number] = [0, 0.52, 0];
const SUNFLOWER_ROT: [number, number, number] = [-0.08, 0.28, -0.025];
const STEM_BASE_LOCAL = new THREE.Vector3(-0.02, -1.69, -0.04);
const STEM_BASE_WORLD: [number, number, number] = (() => {
  const euler = new THREE.Euler(...SUNFLOWER_ROT, 'XYZ');
  const rotated = STEM_BASE_LOCAL.clone().applyEuler(euler);
  return [
    SUNFLOWER_POS[0] + rotated.x,
    SUNFLOWER_POS[1] + rotated.y,
    SUNFLOWER_POS[2] + rotated.z,
  ];
})();
const SHADOW_Y = STEM_BASE_WORLD[1] - 0.321;

const CAMERA_CONFIG = { position: [0, 0.2, 5.15] as [number, number, number], fov: 38 };
const GL_CONFIG = {
  alpha: true,
  antialias: true,
  powerPreference: 'high-performance' as const,
};
const ORBIT_TARGET: [number, number, number] = [0, 0, 0];

/**
 * Minimal warm ivory circular atelier plinth grounding the crochet sunflower stem.
 */
const AtelierPedestal = memo(function AtelierPedestal({
  position,
}: {
  position: [number, number, number];
}) {
  const { bodyMat, rimMat } = useMemo(() => {
    return {
      bodyMat: new THREE.MeshStandardMaterial({
        color: '#EAE1D4',
        roughness: 0.94,
        metalness: 0.0,
      }),
      rimMat: new THREE.MeshStandardMaterial({
        color: '#F2EBE0',
        roughness: 0.9,
        metalness: 0.0,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      bodyMat.dispose();
      rimMat.dispose();
    };
  }, [bodyMat, rimMat]);

  return (
    <group position={position}>
      {/* Main matte stone/linen plinth cylinder */}
      <mesh material={bodyMat} position={[0, -0.17, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.56, 0.58, 0.3, 40]} />
      </mesh>
      {/* Subtle bevelled top disc */}
      <mesh material={rimMat} position={[0, -0.015, 0]} receiveShadow>
        <cylinderGeometry args={[0.555, 0.56, 0.03, 40]} />
      </mesh>
    </group>
  );
});

const ResponsiveHeroSunflower = memo(function ResponsiveHeroSunflower({
  isDraggingRef,
  reducedMotion,
}: {
  isDraggingRef: React.MutableRefObject<boolean>;
  reducedMotion: boolean;
}) {
  const { size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const scale =
    size.width < 360
      ? 0.84
      : size.width < 480
        ? 0.92
        : aspect < 0.82
          ? 0.88
          : aspect < 1.12
            ? 0.98
            : 1.06;

  return (
    <BouquetInteractionController
      isDraggingRef={isDraggingRef}
      reducedMotion={reducedMotion}
    >
      <group scale={scale}>
        <Sunflower3D position={SUNFLOWER_POS} rotation={SUNFLOWER_ROT} />
        <AtelierPedestal position={STEM_BASE_WORLD} />
        {/* Bake static soft contact shadow once (frames={1}) instead of re-rendering every frame */}
        <ContactShadows
          position={[STEM_BASE_WORLD[0], SHADOW_Y, STEM_BASE_WORLD[2]]}
          frames={1}
          resolution={256}
          opacity={0.28}
          scale={2.8}
          blur={2.0}
          far={1.3}
          color="#302B27"
        />
      </group>
    </BouquetInteractionController>
  );
});

function HeroFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center rounded-2xl border border-border-subtle bg-ivory-cream p-8 text-center">
      <p className="font-heading text-2xl text-warm-taupe">
        Handcrafted Crochet Keepsake
      </p>
    </div>
  );
}

export interface HeroBouquetSceneProps {
  className?: string;
}

/**
 * Lazy-loaded interactive 3D hero scene featuring the complete procedural crochet sunflower.
 * Pauses continuous GPU rendering when scrolled offscreen or when the browser tab is hidden.
 */
export function HeroBouquetScene({ className }: HeroBouquetSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isTabActive, setIsTabActive] = useState(true);

  useEffect(() => {
    setWebglSupported(isWebGLAvailable());
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Pause 3D render loop when scrolled offscreen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { rootMargin: '80px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Pause 3D render loop when tab is inactive
  useEffect(() => {
    const onVisibility = () => {
      setIsTabActive(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const handleOrbitStart = useCallback(() => {
    isDraggingRef.current = true;
  }, []);

  const handleOrbitEnd = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  if (!webglSupported) {
    return (
      <div className={className}>
        <HeroFallback />
      </div>
    );
  }

  const frameloop = isVisible && isTabActive ? 'always' : 'demand';

  return (
    <div
      ref={containerRef}
      className={`relative ${className ?? ''}`}
      aria-label="Interactive 3D handmade crochet sunflower"
    >
      <SceneErrorBoundary fallback={<HeroFallback />}>
        <Canvas
          frameloop={frameloop}
          shadows="percentage"
          dpr={[1, 1.5]}
          camera={CAMERA_CONFIG}
          gl={GL_CONFIG}
          style={{ touchAction: 'pan-y' }}
        >
          <ambientLight intensity={0.86} color="#FFFDF9" />
          <directionalLight
            position={[3.8, 4.8, 4.6]}
            intensity={1.5}
            color="#FFF6EA"
            castShadow
            shadow-mapSize-width={512}
            shadow-mapSize-height={512}
          />
          <directionalLight
            position={[-3.5, 2.2, 2.5]}
            intensity={0.72}
            color="#E8D8D5"
          />
          <directionalLight
            position={[0, 2.8, -3.5]}
            intensity={0.62}
            color="#FFFDF9"
          />

          <ResponsiveHeroSunflower
            isDraggingRef={isDraggingRef}
            reducedMotion={reducedMotion}
          />

          <OrbitControls
            target={ORBIT_TARGET}
            enableZoom={false}
            enablePan={false}
            enableDamping
            dampingFactor={0.06}
            minPolarAngle={Math.PI / 3.2}
            maxPolarAngle={Math.PI / 1.8}
            onStart={handleOrbitStart}
            onEnd={handleOrbitEnd}
          />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
