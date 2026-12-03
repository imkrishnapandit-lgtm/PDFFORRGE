import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { nanoid } from "nanoid";
import { serverEnv } from "./env";

/**
 * Local-disk storage adapter. Swap this file for an S3/R2-backed
 * implementation for production — every route goes through this module,
 * never touches `fs` directly, so nothing else needs to change.
 *
 * Caveat: local disk only works for a long-lived Node.js process (e.g.
 * `next start` on a normal server/VM/container). It will NOT persist on
 * ephemeral serverless platforms (Vercel functions, etc.) — deploy there
 * only after swapping this for real object storage.
 */

async function ensureUploadDir() {
  await fs.mkdir(serverEnv.uploadDir, { recursive: true });
}

export async function saveBuffer(buffer: Buffer, originalName: string): Promise<{ storageKey: string }> {
  await ensureUploadDir();
  const ext = path.extname(originalName);
  const storageKey = `${nanoid()}${ext}`;
  await fs.writeFile(path.join(serverEnv.uploadDir, storageKey), buffer);
  return { storageKey };
}

export async function readBuffer(storageKey: string): Promise<Buffer> {
  return fs.readFile(path.join(serverEnv.uploadDir, storageKey));
}

export async function deleteStored(storageKey: string): Promise<void> {
  await fs.rm(path.join(serverEnv.uploadDir, storageKey), { force: true });
}
