import {
  Component,
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { BouquetScene } from './BouquetScene';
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

// Module-level constants to avoid reallocating configs across renders
const BOUQUET_POS: [number, number, number] = [0, 0.14, 0];
const BOUQUET_ROT: [number, number, number] = [-0.04, 0.08, 0];
const CAMERA_CONFIG = {
  position: [0, 0.12, 6.2] as [number, number, number],
  fov: 38,
};
const GL_CONFIG = {
  alpha: true,
  antialias: true,
  powerPreference: 'high-performance' as const,
};
const ORBIT_TARGET: [number, number, number] = [0, -0.04, 0];

const ResponsiveHeroBouquet = memo(function ResponsiveHeroBouquet({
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
      ? 0.86
      : size.width < 480
        ? 0.96
        : aspect < 0.82
          ? 0.92
          : aspect < 1.12
            ? 1.04
            : 1.14;

  return (
    <BouquetInteractionController
      isDraggingRef={isDraggingRef}
      reducedMotion={reducedMotion}
    >
      <group scale={scale}>
        <BouquetScene position={BOUQUET_POS} rotation={BOUQUET_ROT} />
        {/* Bake static soft contact shadow once (frames={1}) beneath the black handle */}
        <ContactShadows
          position={[0, -1.58, 0.06]}
          frames={1}
          resolution={256}
          opacity={0.28}
          scale={3.4}
          blur={2.1}
          far={1.5}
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
        Handcrafted Crochet Bouquet
      </p>
    </div>
  );
}

export interface HeroBouquetSceneProps {
  className?: string;
}

/**
 * Lazy-loaded interactive 3D hero scene featuring the complete procedural crochet bouquet.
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
      aria-label="Interactive 3D handmade crochet bouquet"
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
            intensity={1.55}
            color="#FFF6EA"
            castShadow
            shadow-mapSize-width={512}
            shadow-mapSize-height={512}
          />
          <directionalLight
            position={[-3.5, 2.2, 2.5]}
            intensity={0.76}
            color="#E8D8D5"
          />
          <directionalLight
            position={[0, 2.8, -3.5]}
            intensity={0.68}
            color="#FFFDF9"
          />

          <ResponsiveHeroBouquet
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
