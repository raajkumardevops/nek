import { create } from 'zustand';
import type { StudioAsset, StudioCategory } from '@/features/studio/data/studioAssets';

export const LOGICAL_CANVAS_WIDTH = 600;
export const LOGICAL_CANVAS_HEIGHT = 750;
export const DEFAULT_ELEMENT_SIZE = 200;
const STORAGE_KEY = 'nek_studio_design_v1';
const MAX_HISTORY = 40;

export interface StudioLayer {
  id: string;
  assetId: string;
  name: string;
  category: StudioCategory;
  imageUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  flipX: boolean;
  flipY: boolean;
  opacity: number;
  zIndex: number;
  price: number;
  isCard?: boolean;
  cardMessage?: string;
  cardFontSize?: number;
}

export type LayerMoveDirection = 'up' | 'down' | 'front' | 'back';

interface StudioState {
  layers: StudioLayer[];
  past: StudioLayer[][];
  future: StudioLayer[][];
  selectedLayerId: string | null;
  activeCategory: StudioCategory;
  searchQuery: string;
  activeFilter: string;
  zoom: number;
  panX: number;
  panY: number;
  lastSavedAt: string | null;
  setActiveCategory: (category: StudioCategory) => void;
  setSearchQuery: (query: string) => void;
  setActiveFilter: (filter: string) => void;
  addLayer: (asset: StudioAsset) => void;
  removeLayer: (layerId: string) => void;
  selectLayer: (layerId: string | null) => void;
  moveLayer: (layerId: string, direction: LayerMoveDirection) => void;
  updateLayerTransform: (
    layerId: string,
    patch: Partial<
      Pick<
        StudioLayer,
        | 'x'
        | 'y'
        | 'width'
        | 'height'
        | 'rotation'
        | 'scaleX'
        | 'scaleY'
        | 'flipX'
        | 'flipY'
        | 'opacity'
        | 'cardMessage'
        | 'cardFontSize'
      >
    >
  ) => void;
  resetLayerTransform: (layerId: string) => void;
  duplicateLayer: (layerId: string) => void;
  clearStudio: () => void;
  undo: () => void;
  redo: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  setViewport: (zoom: number, panX: number, panY: number) => void;
  saveDesign: () => void;
  clearSavedDesign: () => void;
}

function reindexLayers(layers: StudioLayer[]): StudioLayer[] {
  return layers.map((layer, index) => ({ ...layer, zIndex: index }));
}

function loadSavedLayers(): { layers: StudioLayer[]; savedAt: string | null } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { layers: [], savedAt: null };
    const parsed = JSON.parse(raw) as {
      layers?: unknown;
      savedAt?: string;
    };
    if (!Array.isArray(parsed.layers)) {
      return { layers: [], savedAt: null };
    }
    const valid = parsed.layers.filter(
      (item): item is StudioLayer =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as StudioLayer).id === 'string' &&
        typeof (item as StudioLayer).imageUrl === 'string'
    );
    return { layers: reindexLayers(valid), savedAt: parsed.savedAt ?? null };
  } catch {
    return { layers: [], savedAt: null };
  }
}

function persistLayers(layers: StudioLayer[]): string | null {
  try {
    const savedAt = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ layers, savedAt })
    );
    return savedAt;
  } catch {
    return null;
  }
}

function pushHistory(
  past: StudioLayer[][],
  current: StudioLayer[]
): StudioLayer[][] {
  const next = [...past, current];
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
}

const initial = loadSavedLayers();

export const useStudioStore = create<StudioState>((set, get) => ({
  layers: initial.layers,
  past: [],
  future: [],
  selectedLayerId: null,
  activeCategory: 'Flowers',
  searchQuery: '',
  activeFilter: 'All',
  zoom: 1,
  panX: 0,
  panY: 0,
  lastSavedAt: initial.savedAt,

  setActiveCategory: (category) =>
    set({ activeCategory: category, activeFilter: 'All' }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  setActiveFilter: (filter) => set({ activeFilter: filter }),

  addLayer: (asset) =>
    set((state) => {
      const past = pushHistory(state.past, state.layers);
      let nextLayers: StudioLayer[];
      let nextSelectedId: string;

      if (asset.category === 'Wrappers') {
        const existingIdx = state.layers.findIndex(
          (l) => l.category === 'Wrappers'
        );
        if (existingIdx !== -1) {
          const existing = state.layers[existingIdx];
          const replaced: StudioLayer = {
            ...existing,
            assetId: asset.id,
            name: asset.name,
            imageUrl: asset.image,
            price: asset.price,
          };
          nextLayers = [...state.layers];
          nextLayers[existingIdx] = replaced;
          nextSelectedId = replaced.id;
        } else {
          const wrapperLayer: StudioLayer = {
            id: `layer_${crypto.randomUUID().slice(0, 8)}`,
            assetId: asset.id,
            name: asset.name,
            category: 'Wrappers',
            imageUrl: asset.image,
            x: LOGICAL_CANVAS_WIDTH / 2 - 180,
            y: LOGICAL_CANVAS_HEIGHT / 2 - 190,
            width: 360,
            height: 440,
            rotation: 0,
            scaleX: 1,
            scaleY: 1,
            flipX: false,
            flipY: false,
            opacity: 1,
            zIndex: 0,
            price: asset.price,
          };
          nextLayers = reindexLayers([wrapperLayer, ...state.layers]);
          nextSelectedId = wrapperLayer.id;
        }
      } else if (asset.category === 'Ribbons') {
        const ribbonLayer: StudioLayer = {
          id: `layer_${crypto.randomUUID().slice(0, 8)}`,
          assetId: asset.id,
          name: asset.name,
          category: 'Ribbons',
          imageUrl: asset.image,
          x: LOGICAL_CANVAS_WIDTH / 2 - 90,
          y: LOGICAL_CANVAS_HEIGHT / 2 + 45,
          width: 180,
          height: 180,
          rotation: 0,
          scaleX: 1,
          scaleY: 1,
          flipX: false,
          flipY: false,
          opacity: 1,
          zIndex: 0,
          price: asset.price,
        };
        const firstFlowerIdx = state.layers.findIndex(
          (l) => l.category === 'Flowers'
        );
        const copy = [...state.layers];
        if (firstFlowerIdx === -1) {
          copy.push(ribbonLayer);
        } else {
          copy.splice(firstFlowerIdx, 0, ribbonLayer);
        }
        nextLayers = reindexLayers(copy);
        nextSelectedId = ribbonLayer.id;
      } else {
        const count = state.layers.length;
        const offsetX = ((count % 5) - 2) * 28;
        const offsetY = ((Math.floor(count / 5) % 4) - 1.5) * 28;

        const newLayer: StudioLayer = {
          id: `layer_${crypto.randomUUID().slice(0, 8)}`,
          assetId: asset.id,
          name: asset.name,
          category: asset.category,
          imageUrl: asset.image,
          x: LOGICAL_CANVAS_WIDTH / 2 - DEFAULT_ELEMENT_SIZE / 2 + offsetX,
          y: LOGICAL_CANVAS_HEIGHT / 2 - DEFAULT_ELEMENT_SIZE / 2 + offsetY,
          width: DEFAULT_ELEMENT_SIZE,
          height: DEFAULT_ELEMENT_SIZE,
          rotation: 0,
          scaleX: 1,
          scaleY: 1,
          flipX: false,
          flipY: false,
          opacity: 1,
          zIndex: count,
          price: asset.price,
          isCard: asset.subCategory === 'Cards',
          cardMessage: asset.subCategory === 'Cards' ? 'With Love' : undefined,
          cardFontSize: asset.subCategory === 'Cards' ? 18 : undefined,
        };
        nextLayers = reindexLayers([...state.layers, newLayer]);
        nextSelectedId = newLayer.id;
      }

      const lastSavedAt = persistLayers(nextLayers);
      return {
        layers: nextLayers,
        past,
        future: [],
        selectedLayerId: nextSelectedId,
        lastSavedAt,
      };
    }),

  removeLayer: (layerId) =>
    set((state) => {
      const nextLayers = reindexLayers(
        state.layers.filter((l) => l.id !== layerId)
      );
      const nextSelected =
        state.selectedLayerId === layerId
          ? nextLayers[nextLayers.length - 1]?.id ?? null
          : state.selectedLayerId;
      const lastSavedAt = persistLayers(nextLayers);
      return {
        layers: nextLayers,
        past: pushHistory(state.past, state.layers),
        future: [],
        selectedLayerId: nextSelected,
        lastSavedAt,
      };
    }),

  selectLayer: (layerId) => set({ selectedLayerId: layerId }),

  moveLayer: (layerId, direction) =>
    set((state) => {
      const idx = state.layers.findIndex((l) => l.id === layerId);
      if (idx === -1) return state;

      const next = [...state.layers];
      const [moved] = next.splice(idx, 1);

      if (direction === 'up') {
        next.splice(Math.min(idx + 1, next.length), 0, moved);
      } else if (direction === 'down') {
        next.splice(Math.max(idx - 1, 0), 0, moved);
      } else if (direction === 'front') {
        next.push(moved);
      } else if (direction === 'back') {
        next.unshift(moved);
      }

      const nextLayers = reindexLayers(next);
      const lastSavedAt = persistLayers(nextLayers);
      return {
        layers: nextLayers,
        past: pushHistory(state.past, state.layers),
        future: [],
        lastSavedAt,
      };
    }),

  updateLayerTransform: (layerId, patch) =>
    set((state) => {
      const nextLayers = state.layers.map((l) =>
        l.id === layerId ? { ...l, ...patch } : l
      );
      const lastSavedAt = persistLayers(nextLayers);
      return {
        layers: nextLayers,
        past: pushHistory(state.past, state.layers),
        future: [],
        lastSavedAt,
      };
    }),

  resetLayerTransform: (layerId) =>
    set((state) => {
      const nextLayers = state.layers.map((l) =>
        l.id === layerId
          ? {
              ...l,
              x: LOGICAL_CANVAS_WIDTH / 2 - l.width / 2,
              y: LOGICAL_CANVAS_HEIGHT / 2 - l.height / 2,
              rotation: 0,
              scaleX: 1,
              scaleY: 1,
              flipX: false,
              flipY: false,
              opacity: 1,
            }
          : l
      );
      const lastSavedAt = persistLayers(nextLayers);
      return {
        layers: nextLayers,
        past: pushHistory(state.past, state.layers),
        future: [],
        lastSavedAt,
      };
    }),

  duplicateLayer: (layerId) =>
    set((state) => {
      const source = state.layers.find((l) => l.id === layerId);
      if (!source) return state;

      const copy: StudioLayer = {
        ...source,
        id: `layer_${crypto.randomUUID().slice(0, 8)}`,
        x: Math.min(source.x + 24, LOGICAL_CANVAS_WIDTH - 40),
        y: Math.min(source.y + 24, LOGICAL_CANVAS_HEIGHT - 40),
        zIndex: state.layers.length,
      };
      const nextLayers = reindexLayers([...state.layers, copy]);
      const lastSavedAt = persistLayers(nextLayers);
      return {
        layers: nextLayers,
        past: pushHistory(state.past, state.layers),
        future: [],
        selectedLayerId: copy.id,
        lastSavedAt,
      };
    }),

  clearStudio: () =>
    set((state) => {
      const lastSavedAt = persistLayers([]);
      return {
        layers: [],
        past: pushHistory(state.past, state.layers),
        future: [],
        selectedLayerId: null,
        lastSavedAt,
      };
    }),

  undo: () =>
    set((state) => {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      const nextPast = state.past.slice(0, -1);
      const stillExists = previous.some((l) => l.id === state.selectedLayerId);
      const lastSavedAt = persistLayers(previous);
      return {
        layers: previous,
        past: nextPast,
        future: [state.layers, ...state.future],
        selectedLayerId: stillExists ? state.selectedLayerId : null,
        lastSavedAt,
      };
    }),

  redo: () =>
    set((state) => {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      const nextFuture = state.future.slice(1);
      const stillExists = next.some((l) => l.id === state.selectedLayerId);
      const lastSavedAt = persistLayers(next);
      return {
        layers: next,
        past: [...state.past, state.layers],
        future: nextFuture,
        selectedLayerId: stillExists ? state.selectedLayerId : null,
        lastSavedAt,
      };
    }),

  zoomIn: () =>
    set((state) => ({
      zoom: Math.min(2, Number((state.zoom + 0.15).toFixed(2))),
    })),

  zoomOut: () =>
    set((state) => ({
      zoom: Math.max(0.5, Number((state.zoom - 0.15).toFixed(2))),
    })),

  resetZoom: () => set({ zoom: 1, panX: 0, panY: 0 }),

  setViewport: (zoom, panX, panY) =>
    set({
      zoom: Math.max(0.5, Math.min(2, Number(zoom.toFixed(2)))),
      panX,
      panY,
    }),

  saveDesign: () => {
    const savedAt = persistLayers(get().layers);
    set({ lastSavedAt: savedAt });
  },

  clearSavedDesign: () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    set({ layers: [], past: [], future: [], selectedLayerId: null, lastSavedAt: null });
  },
}));
