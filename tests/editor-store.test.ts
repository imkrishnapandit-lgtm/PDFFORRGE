import { describe, it, expect, beforeEach } from "vitest";
import { useEditorStore } from "@/stores/editor-store";

describe("editor store", () => {
  beforeEach(() => {
    useEditorStore.setState({ pages: [], objects: [], history: [], future: [], fileName: null });
  });

  it("loads a document with the right page count", () => {
    useEditorStore.getState().loadDocument("test.pdf", 5);
    expect(useEditorStore.getState().pages).toHaveLength(5);
  });

  it("supports undo after rotating a page", () => {
    useEditorStore.getState().loadDocument("test.pdf", 2);
    useEditorStore.getState().rotatePage(0, 90);
    expect(useEditorStore.getState().pages[0]!.rotationDeg).toBe(90);
    useEditorStore.getState().undo();
    expect(useEditorStore.getState().pages[0]!.rotationDeg).toBe(0);
  });

  it("reorders pages", () => {
    useEditorStore.getState().loadDocument("test.pdf", 3);
    useEditorStore.getState().reorderPages(0, 2);
    expect(useEditorStore.getState().pages.map((p) => p.index)).toEqual([0, 1, 2]);
  });
});
