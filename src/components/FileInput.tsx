"use client";

import { useState, type ChangeEvent, type ComponentProps } from "react";

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_DIMENSION = 1600;
const SHRINK_ABOVE_BYTES = 400 * 1024;

async function shrinkPhoto(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.size <= SHRINK_ABOVE_BYTES) {
    return file;
  }
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.fillStyle = "#fff"; // JPEG has no transparency
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file; // the browser cannot read this format; the server decides
  }
}

// A file input that shrinks photos before they are sent and refuses a form
// whose files would be over the host's request limit.
export function FileInput(props: Omit<ComponentProps<"input">, "type" | "onChange">) {
  const [status, setStatus] = useState<{ text: string; error?: boolean } | null>(null);

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const chosen = Array.from(input.files ?? []);
    if (chosen.length === 0) {
      setStatus(null);
      return;
    }

    const submitButtons = Array.from(
      input.form?.querySelectorAll<HTMLButtonElement>('button[type="submit"]') ?? [],
    ).filter((button) => !button.disabled);
    submitButtons.forEach((button) => (button.disabled = true));
    setStatus({ text: "Preparing…" });

    try {
      const ready = new DataTransfer();
      for (const file of chosen) ready.items.add(await shrinkPhoto(file));
      input.files = ready.files;

      const total = Array.from(input.form?.querySelectorAll<HTMLInputElement>('input[type="file"]') ?? [input])
        .flatMap((field) => Array.from(field.files ?? []))
        .reduce((sum, file) => sum + file.size, 0);

      if (total > MAX_UPLOAD_BYTES) {
        input.value = "";
        setStatus({ text: "Too large: files can be 4MB in total. Please choose fewer or smaller files.", error: true });
      } else {
        setStatus({ text: chosen.length === 1 ? "1 file ready" : `${chosen.length} files ready` });
      }
    } finally {
      submitButtons.forEach((button) => (button.disabled = false));
    }
  }

  return (
    <span className="block min-w-0">
      <input {...props} type="file" onChange={handleChange} />
      {status && (
        <span role="status" className={`mt-1 block text-xs ${status.error ? "text-red-600" : "text-gray-500"}`}>
          {status.text}
        </span>
      )}
    </span>
  );
}
