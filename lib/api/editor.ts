import { mockDelay, apiFetch } from "./client";

// No backend route exists yet for this feature (see README "What's real
// vs. still stubbed"). Stays mock regardless of NEXT_PUBLIC_API_MODE until
// a matching app/api/* route is built — delete this line and the mock
// branches below once it is.
const NOT_YET_IMPLEMENTED = true;


export interface EditorSaveInput {
  fileId: string;
  operationsJson: string; // serialized editor operations, opaque to the UI layer
}

export async function saveEditorDocument(input: EditorSaveInput): Promise<{ fileId: string }> {
  if (NOT_YET_IMPLEMENTED) {
    await mockDelay(500);
    return { fileId: input.fileId };
  }
  return apiFetch("/api/editor/save", { method: "POST", body: JSON.stringify(input) });
}
