"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";
import { slugify } from "@/lib/slugify";
import { saveUploadedImage, pairedImageUploads } from "@/lib/upload";
import { specsFromFormData, normalizeTags } from "@/lib/specs";

async function uniqueProductSlug(title: string, ignoreId?: string) {
  const base = slugify(title) || "product";
  let slug = base;
  let suffix = 1;
  while (
    await prisma.product.findFirst({
      where: { slug, ...(ignoreId ? { NOT: { id: ignoreId } } : {}) },
    })
  ) {
    suffix += 1;
    slug = `${base}-${suffix}`;
  }
  return slug;
}

export async function createProduct(formData: FormData) {
  const user = await requireStaff();

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const priceRaw = String(formData.get("price") ?? "");
  const categoryId = String(formData.get("categoryId") ?? "");
  const price = Number(priceRaw);

  if (!title || !categoryId || !Number.isFinite(price) || price < 0) {
    redirect(
      `/admin/products/new?error=${encodeURIComponent(
        "Please provide a title, industry and a valid price."
      )}`
    );
  }

  const slug = await uniqueProductSlug(title);
  const specs = specsFromFormData(formData);
  const tags = normalizeTags(String(formData.get("tags") ?? ""));
  const featured = formData.get("featured") === "on";

  const product = await prisma.product.create({
    data: {
      title,
      slug,
      description: description || null,
      price,
      categoryId,
      specs,
      tags,
      featured,
      createdById: user.id,
    },
  });

  const uploads = pairedImageUploads(formData, "images", "imageLabels");

  for (let i = 0; i < uploads.length; i++) {
    try {
      const path = await saveUploadedImage(uploads[i].file, "products");
      await prisma.productImage.create({
        data: {
          productId: product.id,
          path,
          label: uploads[i].label.trim() || "General",
          sortOrder: i,
        },
      });
    } catch {
      // skip images that fail validation (wrong type / too large)
    }
  }

  revalidatePath("/admin/products");
  revalidatePath("/");
  redirect("/admin/products");
}

export async function updateProduct(formData: FormData) {
  await requireStaff();

  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const priceRaw = String(formData.get("price") ?? "");
  const categoryId = String(formData.get("categoryId") ?? "");
  const price = Number(priceRaw);
  const published = formData.get("published") === "on";

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) redirect(`/admin/products?error=${encodeURIComponent("Product not found.")}`);

  if (!title || !categoryId || !Number.isFinite(price) || price < 0) {
    redirect(
      `/admin/products/${id}/edit?error=${encodeURIComponent(
        "Please provide a title, industry and a valid price."
      )}`
    );
  }

  const slug = title === existing!.title ? existing!.slug : await uniqueProductSlug(title, id);
  const specs = specsFromFormData(formData);
  const tags = normalizeTags(String(formData.get("tags") ?? ""));
  const featured = formData.get("featured") === "on";

  await prisma.product.update({
    where: { id },
    data: {
      title,
      slug,
      description: description || null,
      price,
      categoryId,
      specs,
      tags,
      featured,
      published,
    },
  });

  const uploads = pairedImageUploads(formData, "images", "imageLabels");
  const existingImageCount = await prisma.productImage.count({ where: { productId: id } });

  for (let i = 0; i < uploads.length; i++) {
    try {
      const path = await saveUploadedImage(uploads[i].file, "products");
      await prisma.productImage.create({
        data: {
          productId: id,
          path,
          label: uploads[i].label.trim() || "General",
          sortOrder: existingImageCount + i,
        },
      });
    } catch {
      // skip invalid image
    }
  }

  revalidatePath("/admin/products");
  revalidatePath(`/product/${slug}`);
  revalidatePath("/");
  redirect(`/admin/products/${id}/edit?saved=1`);
}

export async function deleteProductImage(formData: FormData) {
  await requireStaff();
  const imageId = String(formData.get("imageId") ?? "");
  const productId = String(formData.get("productId") ?? "");

  await prisma.productImage.delete({ where: { id: imageId } }).catch(() => {});

  revalidatePath(`/admin/products/${productId}/edit`);
  redirect(`/admin/products/${productId}/edit`);
}

export async function deleteProduct(formData: FormData) {
  await requireStaff();
  const id = String(formData.get("id") ?? "");

  await prisma.product.delete({ where: { id } }).catch(() => {});

  revalidatePath("/admin/products");
  revalidatePath("/");
  redirect("/admin/products");
}
