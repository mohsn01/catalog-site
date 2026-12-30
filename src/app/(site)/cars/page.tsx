import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CarsExperience } from "@/components/belt/CarsExperience";

export default async function CarsPage() {
  const category = await prisma.category.findUnique({ where: { slug: "danida-auto" } });
  if (!category) notFound();

  const products = await prisma.product.findMany({
    where: { categoryId: category.id, published: true },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: 40,
    select: { id: true, slug: true, title: true, price: true, specs: true, images: { take: 1, orderBy: { sortOrder: "asc" } } },
  });

  return (
    <div className="dasom bg-dasom-plum pb-0 pt-10">
      <div className="mx-auto max-w-6xl px-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-dasom-blush">Danida Auto</p>
        <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-dasom-cream sm:text-3xl">
          The Showroom
        </h1>
        <p className="mt-2 text-dasom-cream/60">
          Browse the belt, click a vehicle for its specs, or drag it into your garage to compare later.
        </p>
      </div>
      {products.length === 0 ? (
        <p className="mx-auto max-w-6xl px-4 pb-10 text-dasom-cream/50">No vehicles listed yet. Check back soon.</p>
      ) : (
        <CarsExperience products={products} />
      )}
    </div>
  );
}
