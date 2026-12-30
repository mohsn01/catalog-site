import "server-only";
import { randomBytes } from "crypto";
import { CATALOG_BUCKET, INQUIRY_BUCKET, storage } from "@/lib/storage";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const ALLOWED_ATTACHMENT_TYPES = new Set([...ALLOWED_TYPES, "application/pdf"]);
// Hosts cap the size of a whole form submission, so this matches MAX_UPLOAD_BYTES
// in FileInput, which shrinks photos in the browser before they are sent.
const MAX_SIZE = 4 * 1024 * 1024;

async function upload(bucket: string, key: string, file: File) {
  const { error } = await storage()
    .from(bucket)
    .upload(key, Buffer.from(await file.arrayBuffer()), {
      contentType: file.type,
      cacheControl: "31536000", // names are unique, so files never change
    });
  if (error) {
    console.error("Upload to storage failed:", error.message);
    throw new Error("The file could not be saved. Please try again.");
  }
}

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
    throw new Error("Image must be smaller than 4MB.");
  }

  const ext = file.type.split("/")[1] === "jpeg" ? "jpg" : file.type.split("/")[1];
  const filename = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
  const key = `${subdir}/${filename}`;
  await upload(CATALOG_BUCKET, key, file);

  return storage().from(CATALOG_BUCKET).getPublicUrl(key).data.publicUrl;
}

export async function saveUploadedAttachment(file: File) {
  if (!ALLOWED_ATTACHMENT_TYPES.has(file.type)) {
    throw new Error("Only JPEG, PNG, WEBP, GIF or PDF files are allowed.");
  }
  if (file.size > MAX_SIZE) {
    throw new Error("File must be smaller than 4MB.");
  }

  const extFromType = file.type.split("/")[1];
  const ext = extFromType === "jpeg" ? "jpg" : extFromType;
  const filename = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
  await upload(INQUIRY_BUCKET, filename, file);

  // Served by src/app/uploads/inquiries/[file]/route.ts, which checks for staff.
  return `/uploads/inquiries/${filename}`;
}
