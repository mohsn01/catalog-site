import { prisma } from "@/lib/prisma";
import { ShowcaseCard } from "@/components/ShowcaseCard";

export default async function OffersPage() {
  const products = await prisma.product.findMany({
    where: { published: true, featured: true },
    orderBy: { createdAt: "desc" },
    include: {
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
    },
  });

  return (
    <div className="bg-brand-dark py-14">
      <div className="mx-auto max-w-6xl px-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Danida Selects</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Showcase</h1>
        <p className="mt-2 max-w-xl text-sm text-white/60">
          A closer look at the products our team has hand-picked this season.
        </p>

        {products.length === 0 ? (
          <p className="mt-10 text-white/50">No featured items right now — check back soon.</p>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <ShowcaseCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
