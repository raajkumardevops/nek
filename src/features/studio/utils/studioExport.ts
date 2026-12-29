import type Konva from 'konva';
import {
  LOGICAL_CANVAS_HEIGHT,
  LOGICAL_CANVAS_WIDTH,
} from '@/features/studio/store/useStudioStore';

/**
 * Exports the Konva Stage at crisp 2x logical resolution (1200 x 1500 PNG)
 * regardless of current viewport zoom/pan.
 */
export function generateStagePngDataUrl(stage: Konva.Stage | null): string {
  if (!stage) {
    throw new Error('Canvas is not ready for export.');
  }

  const prevX = stage.x();
  const prevY = stage.y();
  const prevScaleX = stage.scaleX();
  const prevScaleY = stage.scaleY();
  const prevWidth = stage.width();
  const prevHeight = stage.height();

  try {
    stage.position({ x: 0, y: 0 });
    stage.scale({ x: 1, y: 1 });
    stage.size({
      width: LOGICAL_CANVAS_WIDTH,
      height: LOGICAL_CANVAS_HEIGHT,
    });
    stage.batchDraw();

    return stage.toDataURL({
      mimeType: 'image/png',
      pixelRatio: 2,
    });
  } finally {
    stage.position({ x: prevX, y: prevY });
    stage.scale({ x: prevScaleX, y: prevScaleY });
    stage.size({ width: prevWidth, height: prevHeight });
    stage.batchDraw();
  }
}

export function downloadDataUrl(
  dataUrl: string,
  filename = 'nek-bouquet-design.png'
): void {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
