import "server-only";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";
import { nanoid } from "nanoid";
import { HttpError } from "./errors";

const execFileAsync = promisify(execFile);

/**
 * Real PDF password protect/unlock via the `qpdf` command-line tool.
 * pdf-lib has no encryption support, so this shells out rather than
 * faking it — qpdf is a mature, widely-packaged tool (not an npm
 * dependency, a system binary), which avoids pulling in a fragile
 * native Node addon just for this.
 *
 * Requires qpdf to be installed on the machine running the server:
 *   macOS:   brew install qpdf
 *   Ubuntu:  apt-get install qpdf
 *   Windows: https://qpdf.sourceforge.io (or via WSL/apt)
 * If it's missing, both functions below throw a clear, actionable error
 * instead of a confusing crash.
 */

export class QpdfNotAvailableError extends HttpError {
  constructor() {
    super(
      503,
      "qpdf_not_available",
      "Password protect/unlock needs the 'qpdf' command-line tool, which isn't installed on this server. " +
        "Install it (macOS: `brew install qpdf`, Ubuntu/Debian: `apt-get install qpdf`) and try again."
    );
  }
}

let qpdfAvailable: boolean | null = null;

async function ensureQpdfAvailable(): Promise<void> {
  if (qpdfAvailable === null) {
    try {
      await execFileAsync("qpdf", ["--version"]);
      qpdfAvailable = true;
    } catch {
      qpdfAvailable = false;
    }
  }
  if (!qpdfAvailable) throw new QpdfNotAvailableError();
}

async function withTempFiles<T>(
  inputBytes: Buffer,
  fn: (inputPath: string, outputPath: string) => Promise<T>
): Promise<T> {
  const dir = os.tmpdir();
  const inputPath = path.join(dir, `pdfforge-${nanoid()}-in.pdf`);
  const outputPath = path.join(dir, `pdfforge-${nanoid()}-out.pdf`);
  await fs.writeFile(inputPath, inputBytes);
  try {
    return await fn(inputPath, outputPath);
  } finally {
    await Promise.all([fs.rm(inputPath, { force: true }), fs.rm(outputPath, { force: true })]);
  }
}

export async function encryptPdf(bytes: Buffer, password: string): Promise<Buffer> {
  if (!password) throw new HttpError(400, "bad_request", "Enter a password to protect this PDF with.");
  await ensureQpdfAvailable();

  return withTempFiles(bytes, async (inputPath, outputPath) => {
    try {
      // Same password for "user" (open) and "owner" (permissions) —
      // matches the simple "set a password to open this PDF" UX the
      // frontend offers; qpdf requires both positionally.
      await execFileAsync("qpdf", ["--encrypt", password, password, "256", "--", inputPath, outputPath]);
    } catch (err) {
      throw new HttpError(400, "encrypt_failed", qpdfErrorMessage(err, "Couldn't encrypt this PDF."));
    }
    return fs.readFile(outputPath);
  });
}

export async function decryptPdf(bytes: Buffer, password: string): Promise<Buffer> {
  if (!password) throw new HttpError(400, "bad_request", "Enter the PDF's current password to remove it.");
  await ensureQpdfAvailable();

  return withTempFiles(bytes, async (inputPath, outputPath) => {
    try {
      await execFileAsync("qpdf", [`--password=${password}`, "--decrypt", inputPath, outputPath]);
    } catch (err) {
      throw new HttpError(
        400,
        "decrypt_failed",
        qpdfErrorMessage(err, "Couldn't remove the password — it may be incorrect.")
      );
    }
    return fs.readFile(outputPath);
  });
}

function qpdfErrorMessage(err: unknown, fallback: string): string {
  const stderr = (err as { stderr?: string })?.stderr;
  return stderr?.trim() || fallback;
}
