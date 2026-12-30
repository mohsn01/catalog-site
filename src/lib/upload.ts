import "server-only";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const ALLOWED_ATTACHMENT_TYPES = new Set([...ALLOWED_TYPES, "application/pdf"]);
const MAX_SIZE = 8 * 1024 * 1024; // 8MB
const MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024; // 10MB

export function pairedImageUploads(formData: FormData, fileField: string, labelField: string) {
  const rawFiles = formData.getAll(fileField);
  const rawLabels = formData.getAll(labelField).map(String);

  return rawFiles
    .map((file, i) => ({ file, label: rawLabels[i] ?? "" }))
    .filter((p): p is { file: File; label: string } => p.file instanceof File && p.file.size > 0);
}

export async function saveUploadedImage(file: File, subdir: string) {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Only JPEG, PNG, WEBP or GIF images are allowed.");
  }
  if (file.size > MAX_SIZE) {
    throw new Error("Image must be smaller than 8MB.");
  }

  const ext = file.type.split("/")[1] === "jpeg" ? "jpg" : file.type.split("/")[1];
  const filename = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads", subdir);
  await mkdir(dir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, filename), buffer);

  return `/uploads/${subdir}/${filename}`;
}

export async function saveUploadedAttachment(file: File, subdir: string) {
  if (!ALLOWED_ATTACHMENT_TYPES.has(file.type)) {
    throw new Error("Only JPEG, PNG, WEBP, GIF or PDF files are allowed.");
  }
  if (file.size > MAX_ATTACHMENT_SIZE) {
    throw new Error("File must be smaller than 10MB.");
  }

  const extFromType = file.type.split("/")[1];
  const ext = extFromType === "jpeg" ? "jpg" : extFromType;
  const filename = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads", subdir);
  await mkdir(dir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, filename), buffer);

  return `/uploads/${subdir}/${filename}`;
}
