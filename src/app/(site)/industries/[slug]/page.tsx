import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseTags } from "@/lib/specs";
import { CategorySelector } from "@/components/CategorySelector";

export default async function IndustryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tag?: string }>;
}) {
  const { slug } = await params;
  const { tag } = await searchParams;

  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) notFound();

  const allProducts = await prisma.product.findMany({
    where: { categoryId: category.id, published: true },
    orderBy: { createdAt: "desc" },
    include: {
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      _count: { select: { likes: true, comments: true } },
    },
  });

  const availableTags = Array.from(new Set(allProducts.flatMap((p) => parseTags(p.tags)))).sort();
  const products = tag ? allProducts.filter((p) => parseTags(p.tags).includes(tag)) : allProducts;

  return (
    <div className="dasom bg-dasom-plum py-10">
      <div className="mx-auto max-w-6xl px-4">
        {products.length === 0 ? (
          <>
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-dasom-blush">Danida Industries</p>
              <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-dasom-cream sm:text-3xl">
                {category.name}
              </h1>
              {category.description && <p className="mt-2 text-dasom-cream/60">{category.description}</p>}
            </div>
            <p className="text-dasom-cream/50">
              {allProducts.length === 0
                ? "No products in this industry yet. Check back soon."
                : "No products match this filter."}
            </p>
          </>
        ) : (
          <CategorySelector
            products={products}
            categoryName={category.name}
            categoryDescription={category.description}
            categorySlug={slug}
            availableTags={availableTags}
            selectedTag={tag ?? null}
          />
        )}
      </div>
    </div>
  );
}
