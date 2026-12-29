import { useRef, type MutableRefObject, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface BouquetInteractionControllerProps {
  isDraggingRef: MutableRefObject<boolean>;
  reducedMotion: boolean;
  children: ReactNode;
}

/**
 * Coordinates subtle idle floating and restrained pointer-follow parallax
 * on the 3D crochet flower while yielding immediately to OrbitControls drag.
 */
export function BouquetInteractionController({
  isDraggingRef,
  reducedMotion,
  children,
}: BouquetInteractionControllerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const targetRotX = useRef(0);
  const targetRotY = useRef(0);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const dragging = isDraggingRef.current;

    if (reducedMotion || dragging) {
      targetRotX.current = 0;
      targetRotY.current = 0;
      if (reducedMotion) {
        group.position.y = THREE.MathUtils.lerp(group.position.y, 0, dt * 4);
      }
    } else {
      // Gentle idle floating movement
      const t = state.clock.getElapsedTime();
      group.position.y = Math.sin(t * 1.15) * 0.04;

      // Restrained pointer-follow parallax
      targetRotY.current = state.pointer.x * 0.1;
      targetRotX.current = -state.pointer.y * 0.06;
    }

    group.rotation.x = THREE.MathUtils.lerp(
      group.rotation.x,
      targetRotX.current,
      dt * 3.5
    );
    group.rotation.y = THREE.MathUtils.lerp(
      group.rotation.y,
      targetRotY.current,
      dt * 3.5
    );
  });

  return <group ref={groupRef}>{children}</group>;
}
