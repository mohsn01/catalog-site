import { prisma } from "@/lib/prisma";
import { getCurrentUser, getGuestSessionId } from "@/lib/auth";
import { getCartSummary } from "@/lib/cart";
import { ShopExperience } from "@/components/belt/ShopExperience";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ added?: string }>;
}) {
  const { added } = await searchParams;
  const user = await getCurrentUser();
  const guestSessionId = user ? null : await getGuestSessionId();

  const [products, { items, subtotal }] = await Promise.all([
    prisma.product.findMany({
      where: { published: true, category: { slug: { not: "danida-auto" } } },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 40,
      select: { id: true, slug: true, title: true, price: true, specs: true, images: { take: 1, orderBy: { sortOrder: "asc" } } },
    }),
    getCartSummary({ userId: user?.id ?? null, guestSessionId }),
  ]);

  return (
    <div className="dasom bg-dasom-plum pb-0 pt-10">
      <div className="mx-auto max-w-6xl px-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-dasom-blush">Danida Shop</p>
        <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-dasom-cream sm:text-3xl">
          The Belt
        </h1>
        <p className="mt-2 text-dasom-cream/60">
          A slow-moving shelf of what&apos;s in stock right now — watch it go by, click for details, or drag a
          piece straight into your basket.
        </p>
      </div>
      <ShopExperience products={products} items={items} subtotal={subtotal} addedId={added ?? null} />
    </div>
  );
}
