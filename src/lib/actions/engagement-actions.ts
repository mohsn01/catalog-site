"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser, getCurrentUser } from "@/lib/auth";

export async function toggleLike(formData: FormData) {
  const user = await requireUser();
  const productId = String(formData.get("productId") ?? "");
  const productSlug = String(formData.get("productSlug") ?? "");

  const existing = await prisma.like.findUnique({
    where: { productId_userId: { productId, userId: user.id } },
  });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
  } else {
    await prisma.like.create({ data: { productId, userId: user.id } });
  }

  revalidatePath(`/product/${productSlug}`);
  redirect(`/product/${productSlug}`);
}

export async function addComment(formData: FormData) {
  const user = await requireUser();
  const productId = String(formData.get("productId") ?? "");
  const productSlug = String(formData.get("productSlug") ?? "");
  const body = String(formData.get("body") ?? "").trim();

  if (!body) {
    redirect(`/product/${productSlug}?error=${encodeURIComponent("Comment cannot be empty.")}`);
  }

  await prisma.comment.create({ data: { productId, userId: user.id, body } });

  revalidatePath(`/product/${productSlug}`);
  redirect(`/product/${productSlug}`);
}

export async function deleteComment(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const commentId = String(formData.get("commentId") ?? "");
  const productSlug = String(formData.get("productSlug") ?? "");

  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (comment && (comment.userId === user.id || user.role === "ADMIN" || user.role === "STAFF")) {
    await prisma.comment.delete({ where: { id: commentId } });
  }

  revalidatePath(`/product/${productSlug}`);
  redirect(`/product/${productSlug}`);
}
