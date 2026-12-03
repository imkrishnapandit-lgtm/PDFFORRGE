import { create } from "zustand";
import { PDFPage } from "@/types";

export type EditorTool =
  | "select"
  | "text"
  | "image"
  | "draw"
  | "highlight"
  | "underline"
  | "strikethrough"
  | "rectangle"
  | "circle"
  | "line"
  | "arrow"
  | "note"
  | "stamp"
  | "whiteout"
  | "redact"
  | "blur"
  | "signature";

export interface EditorObject {
  id: string;
  page: number;
  type: EditorTool;
  x: number;
  y: number;
  width: number;
  height: number;
  data?: string;
}

interface EditorSnapshot {
  pages: PDFPage[];
  objects: EditorObject[];
}

interface EditorState {
  fileName: string | null;
  pages: PDFPage[];
  objects: EditorObject[];
  activeTool: EditorTool;
  selectedPageIndex: number;
  selectedObjectId: string | null;
  zoom: number;
  history: EditorSnapshot[];
  future: EditorSnapshot[];

  loadDocument: (fileName: string, pageCount: number) => void;
  setActiveTool: (tool: EditorTool) => void;
  setSelectedPage: (index: number) => void;
  setZoom: (zoom: number) => void;
  addObject: (obj: Omit<EditorObject, "id">) => void;
  selectObject: (id: string | null) => void;
  removeObject: (id: string) => void;
  rotatePage: (index: number, delta: 90 | -90) => void;
  deletePage: (index: number) => void;
  duplicatePage: (index: number) => void;
  reorderPages: (fromIndex: number, toIndex: number) => void;
  undo: () => void;
  redo: () => void;
}

function snapshot(state: EditorState): EditorSnapshot {
  return { pages: state.pages, objects: state.objects };
}

export const useEditorStore = create<EditorState>((set, get) => ({
  fileName: null,
  pages: [],
  objects: [],
  activeTool: "select",
  selectedPageIndex: 0,
  selectedObjectId: null,
  zoom: 1,
  history: [],
  future: [],

  loadDocument: (fileName, pageCount) =>
    set({
      fileName,
      pages: Array.from({ length: pageCount }, (_, i) => ({ index: i, rotationDeg: 0, selected: false })),
      objects: [],
      history: [],
      future: [],
    }),

  setActiveTool: (tool) => set({ activeTool: tool }),
  setSelectedPage: (index) => set({ selectedPageIndex: index }),
  setZoom: (zoom) => set({ zoom: Math.min(3, Math.max(0.25, zoom)) }),

  addObject: (obj) =>
    set((state) => ({
      history: [...state.history, snapshot(state)],
      future: [],
      objects: [...state.objects, { ...obj, id: `obj_${Math.random().toString(36).slice(2, 9)}` }],
    })),

  selectObject: (id) => set({ selectedObjectId: id }),

  removeObject: (id) =>
    set((state) => ({
      history: [...state.history, snapshot(state)],
      future: [],
      objects: state.objects.filter((o) => o.id !== id),
      selectedObjectId: state.selectedObjectId === id ? null : state.selectedObjectId,
    })),

  rotatePage: (index, delta) =>
    set((state) => ({
      history: [...state.history, snapshot(state)],
      future: [],
      pages: state.pages.map((p) =>
        p.index === index ? { ...p, rotationDeg: (((p.rotationDeg + delta) % 360) + 360) % 360 as PDFPage["rotationDeg"] } : p
      ),
    })),

  deletePage: (index) =>
    set((state) => ({
      history: [...state.history, snapshot(state)],
      future: [],
      pages: state.pages.filter((p) => p.index !== index).map((p, i) => ({ ...p, index: i })),
    })),

  duplicatePage: (index) =>
    set((state) => {
      const page = state.pages.find((p) => p.index === index);
      if (!page) return state;
      const pages = [...state.pages];
      pages.splice(index + 1, 0, { ...page });
      return {
        history: [...state.history, snapshot(state)],
        future: [],
        pages: pages.map((p, i) => ({ ...p, index: i })),
      };
    }),

  reorderPages: (fromIndex, toIndex) =>
    set((state) => {
      const pages = [...state.pages];
      const [moved] = pages.splice(fromIndex, 1);
      if (!moved) return state;
      pages.splice(toIndex, 0, moved);
      return {
        history: [...state.history, snapshot(state)],
        future: [],
        pages: pages.map((p, i) => ({ ...p, index: i })),
      };
    }),

  undo: () => {
    const state = get();
    const prev = state.history.at(-1);
    if (!prev) return;
    set({
      pages: prev.pages,
      objects: prev.objects,
      history: state.history.slice(0, -1),
      future: [...state.future, snapshot(state)],
    });
  },

  redo: () => {
    const state = get();
    const next = state.future.at(-1);
    if (!next) return;
    set({
      pages: next.pages,
      objects: next.objects,
      future: state.future.slice(0, -1),
      history: [...state.history, snapshot(state)],
    });
  },
}));
