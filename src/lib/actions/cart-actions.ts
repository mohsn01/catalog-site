"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getVisitorIdentity } from "@/lib/auth";

export async function addToCart(formData: FormData) {
  const owner = await getVisitorIdentity();
  const productId = String(formData.get("productId") ?? "");
  const variant = String(formData.get("variant") ?? "").trim();
  const redirectTo = String(formData.get("redirectTo") ?? "/cart");

  // findFirst, not findUnique: Prisma's compound-unique-key input type requires
  // non-null strings even though userId/guestSessionId are nullable columns.
  const existing = await prisma.cartItem.findFirst({
    where: { userId: owner.userId, guestSessionId: owner.guestSessionId, productId, variant },
  });

  if (existing) {
    await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: existing.quantity + 1 } });
  } else {
    await prisma.cartItem.create({
      data: { userId: owner.userId, guestSessionId: owner.guestSessionId, productId, variant, quantity: 1 },
    });
  }

  revalidatePath("/cart");
  redirect(redirectTo);
}

export async function updateCartQuantity(formData: FormData) {
  const owner = await getVisitorIdentity();
  const itemId = String(formData.get("itemId") ?? "");
  const quantity = Math.max(1, Number(formData.get("quantity") ?? 1) || 1);

  const item = await prisma.cartItem.findUnique({ where: { id: itemId } });
  if (item && item.userId === owner.userId && item.guestSessionId === owner.guestSessionId) {
    await prisma.cartItem.update({ where: { id: itemId }, data: { quantity } });
  }

  revalidatePath("/cart");
  redirect("/cart");
}

export async function removeFromCart(formData: FormData) {
  const owner = await getVisitorIdentity();
  const itemId = String(formData.get("itemId") ?? "");

  const item = await prisma.cartItem.findUnique({ where: { id: itemId } });
  if (item && item.userId === owner.userId && item.guestSessionId === owner.guestSessionId) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  }

  revalidatePath("/cart");
  redirect("/cart");
}

export async function submitCartInquiry(formData: FormData) {
  const owner = await getVisitorIdentity();
  const message = String(formData.get("message") ?? "").trim();

  const isGuest = !owner.userId;
  const guestName = isGuest ? String(formData.get("guestName") ?? "").trim() : null;
  const guestEmail = isGuest ? String(formData.get("guestEmail") ?? "").trim() : null;
  const guestWhatsapp = isGuest ? String(formData.get("guestWhatsapp") ?? "").trim() : null;

  if (isGuest && (!guestName || (!guestEmail && !guestWhatsapp))) {
    redirect(
      `/cart?error=${encodeURIComponent("Please add your name and an email or WhatsApp number so we can send your quote.")}`,
    );
  }

  const items = await prisma.cartItem.findMany({
    where: { userId: owner.userId, guestSessionId: owner.guestSessionId },
  });
  if (items.length === 0) {
    redirect("/cart");
  }

  await prisma.$transaction([
    ...items.map((item) =>
      prisma.quoteRequest.create({
        data: {
          productId: item.productId,
          userId: owner.userId,
          guestSessionId: owner.guestSessionId,
          guestName,
          guestEmail: guestEmail || null,
          guestWhatsapp: guestWhatsapp || null,
          quantity: item.quantity,
          variant: item.variant || null,
          message: message || null,
          status: "PENDING",
        },
      }),
    ),
    prisma.cartItem.deleteMany({ where: { userId: owner.userId, guestSessionId: owner.guestSessionId } }),
  ]);

  revalidatePath("/cart");
  revalidatePath("/admin/quotes");

  if (owner.userId) {
    revalidatePath("/account");
    redirect("/account?requested=1");
  }
  redirect("/cart?requested=1");
}
