import { uploadFile } from "@/lib/api/files";
import { getMockFilesForTransfer, removeTransferredMockFile } from "@/lib/api/mock-file-store";

export interface MockFileMigrationResult {
  moved: number;
  failed: number;
}

const migrations = new Map<string, Promise<MockFileMigrationResult>>();

export function migrateLocalMockFiles(email: string): Promise<MockFileMigrationResult> {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = migrations.get(normalizedEmail);
  if (existing) return existing;

  const migration = (async () => {
    const files = await getMockFilesForTransfer(normalizedEmail);
    let moved = 0;
    let failed = 0;
    for (const item of files) {
      try {
        const file = new File([item.blob], item.name, { type: item.mimeType || item.blob.type || "application/octet-stream" });
        await uploadFile(file);
        removeTransferredMockFile(item.id);
        moved += 1;
      } catch {
        failed += 1;
      }
    }
    return { moved, failed };
  })();
  migrations.set(normalizedEmail, migration);
  void migration.finally(() => migrations.delete(normalizedEmail));
  return migration;
}
