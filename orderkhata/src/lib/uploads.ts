import { mkdir, writeFile, unlink, readFile } from "fs/promises";
import path from "path";
import { AppError } from "@/lib/errors";

const UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");
const MAX_SIZE = 2 * 1024 * 1024; // 2MB
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/jpg"]);

export async function savePaymentScreenshot(
  shopId: string,
  orderId: string,
  file: File,
): Promise<string> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new AppError("VALIDATION_ERROR", "শুধু JPG, PNG বা WebP ছবি আপলোড করুন", 400);
  }
  if (file.size > MAX_SIZE) {
    throw new AppError("VALIDATION_ERROR", "ছবির সাইজ ২MB এর কম হতে হবে", 400);
  }

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const dir = path.join(UPLOAD_DIR, shopId);
  await mkdir(dir, { recursive: true });

  const filename = `${orderId}.${ext}`;
  const relativePath = path.join(shopId, filename);
  const fullPath = path.join(UPLOAD_DIR, relativePath);

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(fullPath, buffer);

  return relativePath.replace(/\\/g, "/");
}

export async function deletePaymentScreenshot(relativePath: string | null | undefined) {
  if (!relativePath) return;
  const fullPath = path.join(UPLOAD_DIR, relativePath);
  try {
    await unlink(fullPath);
  } catch {
    // file may not exist
  }
}

export async function readPaymentScreenshot(relativePath: string): Promise<Buffer> {
  const fullPath = path.join(UPLOAD_DIR, relativePath);
  return readFile(fullPath);
}

export function getScreenshotMime(relativePath: string): string {
  if (relativePath.endsWith(".png")) return "image/png";
  if (relativePath.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}
