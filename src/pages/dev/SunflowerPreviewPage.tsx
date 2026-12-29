import { ContactShadows, OrbitControls } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { Sunflower3D } from '@/features/home/components/hero/flowers/Sunflower3D';

/**
 * Scales the sunflower dynamically based on viewport aspect ratio so the
 * complete flower fits comfortably with generous margin on mobile & desktop.
 */
function ResponsiveSunflowerRig() {
  const { size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const scale = aspect < 0.9 ? 0.6 : aspect < 1.25 ? 0.78 : 0.94;

  return (
    <group scale={scale}>
      <Sunflower3D position={[0, 0.04, 0]} rotation={[-0.22, 0.28, 0]} />
    </group>
  );
}

/**
 * Isolated development preview for Stage 03F.2 procedural crochet sunflower.
 */
export function SunflowerPreviewPage() {
  return (
    <main className="min-h-screen bg-ivory-cream px-4 py-8 sm:py-10">
      <div className="nek-container space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-widest text-warm-taupe">
            Stage 03F.2 · Final Visual Polish
          </p>
          <h1 className="font-heading text-3xl font-medium text-charcoal sm:text-4xl">
            Procedural Crochet Sunflower
          </h1>
          <p className="text-sm text-muted">
            Drag to rotate 360° and inspect rounded crochet petals, 3D yarn
            stitch strands, irregular French-knot centre, and backing calyx.
            Zoom is disabled.
          </p>
        </div>

        <div className="h-[380px] w-full overflow-hidden rounded-2xl border border-border-subtle bg-ivory-cream sm:h-[520px] lg:h-[580px]">
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0, 0.32, 3.6], fov: 38 }}
            gl={{ alpha: true, antialias: true }}
          >
            <ambientLight intensity={0.78} color="#FFFDF9" />
            <directionalLight
              position={[3.5, 4.5, 4.5]}
              intensity={1.45}
              color="#FFF6EA"
              castShadow
            />
            <directionalLight
              position={[-3.5, 2.2, 2.5]}
              intensity={0.68}
              color="#E8D8D5"
            />
            <directionalLight
              position={[0, 2.5, -3.5]}
              intensity={0.6}
              color="#FFFDF9"
            />

            <ResponsiveSunflowerRig />

            <ContactShadows
              position={[0, -1.08, 0]}
              opacity={0.22}
              scale={4.2}
              blur={2.4}
              color="#302B27"
            />

            <OrbitControls
              enableZoom={false}
              enablePan={false}
              enableDamping
              dampingFactor={0.06}
            />
          </Canvas>
        </div>
      </div>
    </main>
  );
}
