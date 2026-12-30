"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";
import { slugify } from "@/lib/slugify";
import { saveUploadedImage } from "@/lib/upload";

async function uniqueCategorySlug(name: string, ignoreId?: string) {
  const base = slugify(name) || "category";
  let slug = base;
  let suffix = 1;
  while (
    await prisma.category.findFirst({
      where: { slug, ...(ignoreId ? { NOT: { id: ignoreId } } : {}) },
    })
  ) {
    suffix += 1;
    slug = `${base}-${suffix}`;
  }
  return slug;
}

export async function createCategory(formData: FormData) {
  await requireStaff();

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const image = formData.get("image");

  if (!name) {
    redirect(`/admin/categories?error=${encodeURIComponent("Name is required.")}`);
  }

  let imagePath: string | null = null;
  if (image instanceof File && image.size > 0) {
    try {
      imagePath = await saveUploadedImage(image, "categories");
    } catch (err) {
      redirect(`/admin/categories?error=${encodeURIComponent((err as Error).message)}`);
    }
  }

  const slug = await uniqueCategorySlug(name);

  await prisma.category.create({
    data: { name, slug, description: description || null, imagePath },
  });

  revalidatePath("/admin/categories");
  revalidatePath("/");
  redirect("/admin/categories");
}

export async function updateCategory(formData: FormData) {
  await requireStaff();

  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const image = formData.get("image");

  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) redirect(`/admin/categories?error=${encodeURIComponent("Category not found.")}`);

  if (!name) {
    redirect(`/admin/categories/${id}/edit?error=${encodeURIComponent("Name is required.")}`);
  }

  let imagePath = category!.imagePath;
  if (image instanceof File && image.size > 0) {
    try {
      imagePath = await saveUploadedImage(image, "categories");
    } catch (err) {
      redirect(`/admin/categories/${id}/edit?error=${encodeURIComponent((err as Error).message)}`);
    }
  }

  const slug = name === category!.name ? category!.slug : await uniqueCategorySlug(name, id);

  await prisma.category.update({
    where: { id },
    data: { name, slug, description: description || null, imagePath },
  });

  revalidatePath("/admin/categories");
  revalidatePath("/");
  redirect("/admin/categories");
}

export async function deleteCategory(formData: FormData) {
  await requireStaff();
  const id = String(formData.get("id") ?? "");

  const productCount = await prisma.product.count({ where: { categoryId: id } });
  if (productCount > 0) {
    redirect(
      `/admin/categories?error=${encodeURIComponent(
        "This industry still has products in it. Move or delete those products first."
      )}`
    );
  }

  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
  revalidatePath("/");
  redirect("/admin/categories");
}
