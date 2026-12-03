import type { ManagedFile } from "@/types";
import { useAuthStore } from "@/stores/auth-store";
import { mockId } from "./client";

interface MockFile {
  name: string;
  mimeType: string;
  blob: Blob;
  createdAt: string;
  ownerId: string | null;
  previewUrl?: string;
}

interface PersistedMockFile extends Omit<MockFile, "previewUrl"> {
  id: string;
}

export interface MockFileMetadata {
  name: string;
  sizeBytes: number;
  mimeType: string;
}

export interface MockFileTransfer {
  id: string;
  name: string;
  mimeType: string;
  blob: Blob;
}

const mockFiles = new Map<string, MockFile>();
const DATABASE_NAME = "pdfforge-local-files";
const DATABASE_VERSION = 1;
const OBJECT_STORE = "files";
let databasePromise: Promise<IDBDatabase | null> | null = null;
let hydrationPromise: Promise<void> | null = null;

function currentOwnerId(): string | null {
  return useAuthStore.getState().user?.id ?? null;
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  if (databasePromise) return databasePromise;
  databasePromise = new Promise((resolve) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(OBJECT_STORE)) database.createObjectStore(OBJECT_STORE, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
    request.onblocked = () => resolve(null);
  });
  return databasePromise;
}

export async function hydrateMockFiles(): Promise<void> {
  if (hydrationPromise) return hydrationPromise;
  hydrationPromise = (async () => {
    const database = await openDatabase();
    if (!database) return;
    await new Promise<void>((resolve) => {
      const request = database.transaction(OBJECT_STORE, "readonly").objectStore(OBJECT_STORE).getAll();
      request.onsuccess = () => {
        for (const stored of request.result as PersistedMockFile[]) {
          if (!mockFiles.has(stored.id)) {
            const { id, ...file } = stored;
            mockFiles.set(id, file);
          }
        }
        resolve();
      };
      request.onerror = () => resolve();
    });
  })().catch(() => undefined).then(() => undefined);
  return hydrationPromise;
}

function persistMockFile(id: string, file: MockFile): void {
  void openDatabase().then((database) => {
    if (!database) return;
    const { previewUrl: _previewUrl, ...persisted } = file;
    database.transaction(OBJECT_STORE, "readwrite").objectStore(OBJECT_STORE).put({ id, ...persisted } satisfies PersistedMockFile);
  }).catch(() => undefined);
}

export function storeMockFile(name: string, blob: Blob, mimeType = blob.type || "application/octet-stream"): string {
  const id = mockId("file");
  const file = { name, blob, mimeType, createdAt: new Date().toISOString(), ownerId: currentOwnerId() };
  mockFiles.set(id, file);
  persistMockFile(id, file);
  return id;
}

export function getMockFile(id: string): MockFile | undefined {
  const file = mockFiles.get(id);
  return file && file.ownerId === currentOwnerId() ? file : undefined;
}

export function getMockFileMetadata(id: string): MockFileMetadata | undefined {
  const file = getMockFile(id);
  return file ? { name: file.name, sizeBytes: file.blob.size, mimeType: file.mimeType } : undefined;
}

export function listMockFiles(): ManagedFile[] {
  const ownerId = currentOwnerId();
  return [...mockFiles.entries()]
    .filter(([, file]) => file.ownerId === ownerId)
    .map(([id, file]) => ({
      id,
      name: file.name,
      sizeBytes: file.blob.size,
      mimeType: file.mimeType,
      status: "uploaded" as const,
      progress: 100,
      createdAt: file.createdAt,
    }))
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export async function claimGuestMockFiles(ownerId: string): Promise<void> {
  await hydrateMockFiles();
  for (const [id, file] of mockFiles) {
    if (file.ownerId === null) {
      file.ownerId = ownerId;
      persistMockFile(id, file);
    }
  }
}

export function removeMockFile(id: string): void {
  const file = mockFiles.get(id);
  if (!file || file.ownerId !== currentOwnerId()) return;
  if (file?.previewUrl) URL.revokeObjectURL(file.previewUrl);
  mockFiles.delete(id);
  void openDatabase().then((database) => {
    if (database) database.transaction(OBJECT_STORE, "readwrite").objectStore(OBJECT_STORE).delete(id);
  }).catch(() => undefined);
}

function legacyMockUserId(email: string) {
  let hash = 2166136261;
  for (const character of email.trim().toLowerCase()) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  return `user_${(hash >>> 0).toString(36)}`;
}

export async function getMockFilesForTransfer(email: string): Promise<MockFileTransfer[]> {
  await hydrateMockFiles();
  const legacyOwnerId = legacyMockUserId(email);
  return [...mockFiles.entries()]
    .filter(([, file]) => file.ownerId === null || file.ownerId === legacyOwnerId)
    .map(([id, file]) => ({ id, name: file.name, mimeType: file.mimeType, blob: file.blob }));
}

export function removeTransferredMockFile(id: string): void {
  const file = mockFiles.get(id);
  if (file?.previewUrl) URL.revokeObjectURL(file.previewUrl);
  mockFiles.delete(id);
  void openDatabase().then((database) => {
    if (database) database.transaction(OBJECT_STORE, "readwrite").objectStore(OBJECT_STORE).delete(id);
  }).catch(() => undefined);
}

export function downloadMockFile(id: string): void {
  const file = getMockFile(id);
  if (!file) throw new Error("This file is no longer available. Please process it again.");
  const url = URL.createObjectURL(file.blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = file.name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function previewMockFile(id: string): void {
  const file = getMockFile(id);
  if (!file) throw new Error("This file is no longer available. Please process it again.");
  if (!file.previewUrl) file.previewUrl = URL.createObjectURL(file.blob);
  window.open(file.previewUrl, "_blank", "noopener,noreferrer");
}
