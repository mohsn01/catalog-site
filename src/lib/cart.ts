import "server-only";
import { prisma } from "@/lib/prisma";

export async function getCartCount(userId: string | null) {
  if (!userId) return 0;
  const result = await prisma.cartItem.aggregate({
    where: { userId },
    _sum: { quantity: true },
  });
  return result._sum.quantity ?? 0;
}

export async function getCartSummary(owner: { userId: string | null; guestSessionId: string | null }) {
  if (!owner.userId && !owner.guestSessionId) {
    return { items: [], count: 0, subtotal: 0 };
  }

  const items = await prisma.cartItem.findMany({
    where: { userId: owner.userId, guestSessionId: owner.userId ? null : owner.guestSessionId },
    orderBy: { createdAt: "desc" },
    include: { product: { include: { images: { take: 1, orderBy: { sortOrder: "asc" } } } } },
  });

  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return { items, count, subtotal };
}
