import type { Transition } from 'motion/react';

/**
 * Lightweight, restrained motion presets aligned with NEK's Botanical Elegance aesthetic.
 * Keep durations subtle and avoid blocking access to content.
 */
export const NEK_TRANSITION: Transition = {
  duration: 0.35,
  ease: [0.22, 1, 0.36, 1],
};

export const NEK_FAST_TRANSITION: Transition = {
  duration: 0.2,
  ease: [0.22, 1, 0.36, 1],
};
