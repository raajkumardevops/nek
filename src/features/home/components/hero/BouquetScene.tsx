import type { ReactNode } from 'react';

export interface BouquetSceneProps {
  children?: ReactNode;
}

/**
 * Assembles procedural flowers, leaves, stems, wrapper, and satin ribbon.
 * Scaffolding only — procedural 3D composition deferred.
 */
export function BouquetScene({ children }: BouquetSceneProps) {
  return <>{children}</>;
}
