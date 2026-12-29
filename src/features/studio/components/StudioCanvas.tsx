import { useEffect, useRef, useState } from 'react';
import type Konva from 'konva';
import {
  Group,
  Image as KonvaImage,
  Layer,
  Stage,
  Text as KonvaText,
  Transformer,
} from 'react-konva';
import { StudioPreviewModal } from '@/features/studio/components/StudioPreviewModal';
import { StudioToolbar } from '@/features/studio/components/StudioToolbar';
import {
  downloadDataUrl,
  generateStagePngDataUrl,
} from '@/features/studio/utils/studioExport';
import {
  LOGICAL_CANVAS_HEIGHT,
  LOGICAL_CANVAS_WIDTH,
  useStudioStore,
  type StudioLayer,
} from '@/features/studio/store/useStudioStore';

const MIN_SCALE = 0.25;
const MAX_SCALE = 3.0;

interface CanvasImageNodeProps {
  layer: StudioLayer;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (
    patch: Partial<
      Pick<
        StudioLayer,
        'x' | 'y' | 'width' | 'height' | 'rotation' | 'scaleX' | 'scaleY'
      >
    >
  ) => void;
}

function CanvasImageNode({
  layer,
  isSelected,
  onSelect,
  onChange,
}: CanvasImageNodeProps) {
  const groupRef = useRef<Konva.Group | null>(null);
  const trRef = useRef<Konva.Transformer | null>(null);
  const [imageEl, setImageEl] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.src = layer.imageUrl;
    img.onload = () => setImageEl(img);
  }, [layer.imageUrl]);

  useEffect(() => {
    if (isSelected && trRef.current && groupRef.current) {
      trRef.current.nodes([groupRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected, imageEl]);

  if (!imageEl) {
    return null;
  }

  const effectiveScaleX = layer.scaleX * (layer.flipX ? -1 : 1);
  const effectiveScaleY = layer.scaleY * (layer.flipY ? -1 : 1);

  return (
    <>
      <Group
        ref={groupRef}
        x={layer.x + layer.width / 2}
        y={layer.y + layer.height / 2}
        offsetX={layer.width / 2}
        offsetY={layer.height / 2}
        width={layer.width}
        height={layer.height}
        rotation={layer.rotation}
        scaleX={effectiveScaleX}
        scaleY={effectiveScaleY}
        opacity={layer.opacity}
        draggable
        onClick={onSelect}
        onTap={onSelect}
        dragBoundFunc={(pos) => {
          const margin = 40;
          const stageScale = groupRef.current?.getStage()?.scaleX() ?? 1;
          const minX = margin;
          const maxX = LOGICAL_CANVAS_WIDTH * stageScale - margin;
          const minY = margin;
          const maxY = LOGICAL_CANVAS_HEIGHT * stageScale - margin;
          return {
            x: Math.max(minX, Math.min(pos.x, maxX)),
            y: Math.max(minY, Math.min(pos.y, maxY)),
          };
        }}
        onDragEnd={(e) => {
          onChange({
            x: e.target.x() - layer.width / 2,
            y: e.target.y() - layer.height / 2,
          });
        }}
        onTransformEnd={() => {
          const node = groupRef.current;
          if (!node) return;
          const absScaleX = Math.max(
            MIN_SCALE,
            Math.min(MAX_SCALE, Math.abs(node.scaleX()))
          );
          const absScaleY = Math.max(
            MIN_SCALE,
            Math.min(MAX_SCALE, Math.abs(node.scaleY()))
          );
          node.scaleX(absScaleX * (layer.flipX ? -1 : 1));
          node.scaleY(absScaleY * (layer.flipY ? -1 : 1));

          onChange({
            x: node.x() - layer.width / 2,
            y: node.y() - layer.height / 2,
            rotation: node.rotation(),
            scaleX: absScaleX,
            scaleY: absScaleY,
          });
        }}
      >
        <KonvaImage
          image={imageEl}
          width={layer.width}
          height={layer.height}
        />
        {layer.isCard && layer.cardMessage && (
          <KonvaText
            text={layer.cardMessage}
            x={16}
            y={layer.height * 0.32}
            width={layer.width - 32}
            align="center"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontSize={layer.cardFontSize ?? 18}
            fill="#34302F"
            wrap="word"
          />
        )}
      </Group>

      {isSelected && (
        <Transformer
          ref={trRef}
          keepRatio
          enabledAnchors={[
            'top-left',
            'top-right',
            'bottom-left',
            'bottom-right',
          ]}
          borderStroke="#A68B72"
          anchorStroke="#34302F"
          anchorFill="#F7F2ED"
          anchorSize={10}
          rotateAnchorOffset={24}
          boundBoxFunc={(oldBox, newBox) => {
            if (
              Math.abs(newBox.width) < 30 ||
              Math.abs(newBox.height) < 30 ||
              Math.abs(newBox.width) > LOGICAL_CANVAS_WIDTH * 1.5
            ) {
              return oldBox;
            }
            return newBox;
          }}
        />
      )}
    </>
  );
}

export function StudioCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const [stageWidth, setStageWidth] = useState(LOGICAL_CANVAS_WIDTH);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const {
    layers,
    selectedLayerId,
    zoom,
    panX,
    panY,
    selectLayer,
    updateLayerTransform,
    setViewport,
  } = useStudioStore();

  const lastDistRef = useRef<number | null>(null);
  const lastCenterRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const available = el.clientWidth;
      if (available > 0) {
        setStageWidth(Math.min(available, LOGICAL_CANVAS_WIDTH));
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const baseScale = stageWidth / LOGICAL_CANVAS_WIDTH;
  const effectiveScale = baseScale * zoom;
  const stageHeight = LOGICAL_CANVAS_HEIGHT * baseScale;

  const sortedLayers = [...layers].sort((a, b) => a.zIndex - b.zIndex);

  const captureCleanCanvas = (onReady: (dataUrl: string) => void) => {
    setExportError(null);
    selectLayer(null);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        try {
          const url = generateStagePngDataUrl(stageRef.current);
          onReady(url);
        } catch (err) {
          setExportError(
            err instanceof Error ? err.message : 'Failed to export image.'
          );
        }
      });
    });
  };

  const handlePreview = () => {
    captureCleanCanvas((url) => setPreviewDataUrl(url));
  };

  const handleExportPng = () => {
    captureCleanCanvas((url) => downloadDataUrl(url));
  };

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-warm-taupe">
            Creation Canvas
          </p>
          <h1 className="font-heading text-2xl font-medium text-charcoal sm:text-3xl">
            Design Your Keepsake
          </h1>
        </div>
        <span className="rounded-full border border-border-subtle bg-surface px-3 py-1 text-xs font-medium text-muted">
          {layers.length} {layers.length === 1 ? 'layer' : 'layers'}
        </span>
      </div>

      <StudioToolbar onPreview={handlePreview} onExportPng={handleExportPng} />

      {exportError && (
        <div
          role="alert"
          className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
        >
          {exportError}
        </div>
      )}

      {/* Konva Stage Container */}
      <div
        ref={containerRef}
        id="nek-studio-canvas-container"
        className="relative flex w-full touch-none items-center justify-center overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-(--shadow-soft)"
      >
        <Stage
          ref={stageRef}
          width={stageWidth}
          height={stageHeight}
          x={panX}
          y={panY}
          scaleX={effectiveScale}
          scaleY={effectiveScale}
          onMouseDown={(e) => {
            if (e.target === e.target.getStage()) {
              selectLayer(null);
            }
          }}
          onTouchStart={(e) => {
            if (e.evt.touches.length === 1 && e.target === e.target.getStage()) {
              selectLayer(null);
            }
          }}
          onTouchMove={(e) => {
            const touches = e.evt.touches;
            if (touches.length !== 2) return;
            e.evt.preventDefault();

            const t1 = touches[0];
            const t2 = touches[1];
            const dist = Math.hypot(
              t2.clientX - t1.clientX,
              t2.clientY - t1.clientY
            );
            const center = {
              x: (t1.clientX + t2.clientX) / 2,
              y: (t1.clientY + t2.clientY) / 2,
            };

            if (lastDistRef.current && lastCenterRef.current) {
              const scaleFactor = dist / lastDistRef.current;
              const nextZoom = Math.max(0.5, Math.min(2, zoom * scaleFactor));
              const dx = center.x - lastCenterRef.current.x;
              const dy = center.y - lastCenterRef.current.y;
              setViewport(nextZoom, panX + dx, panY + dy);
            }

            lastDistRef.current = dist;
            lastCenterRef.current = center;
          }}
          onTouchEnd={() => {
            lastDistRef.current = null;
            lastCenterRef.current = null;
          }}
        >
          <Layer>
            {sortedLayers.map((layer) => (
              <CanvasImageNode
                key={layer.id}
                layer={layer}
                isSelected={layer.id === selectedLayerId}
                onSelect={() => selectLayer(layer.id)}
                onChange={(patch) => updateLayerTransform(layer.id, patch)}
              />
            ))}
          </Layer>
        </Stage>

        {layers.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
            <div className="max-w-xs text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-dusty-rose/50 font-heading text-2xl text-charcoal">
                NEK
              </div>
              <h2 className="font-heading text-2xl font-medium text-charcoal">
                Your Bouquet Canvas
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Select flowers, wrappers, ribbons, or accessories from the
                Asset Library to begin composing your keepsake.
              </p>
            </div>
          </div>
        )}
      </div>

      <StudioPreviewModal
        previewDataUrl={previewDataUrl}
        onClose={() => setPreviewDataUrl(null)}
      />
    </div>
  );
}
