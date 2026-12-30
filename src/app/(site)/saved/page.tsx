import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/ProductCard";

export default async function SavedPage() {
  const user = await requireUser();

  const likes = await prisma.like.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          _count: { select: { likes: true, comments: true } },
        },
      },
    },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">Saved Products</h1>

      {likes.length === 0 ? (
        <p className="mt-4 text-gray-500">
          You haven&apos;t saved any products yet.{" "}
          <Link href="/" className="text-accent-dark hover:underline">
            Browse products
          </Link>
          .
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {likes.map((l) => (
            <ProductCard key={l.id} product={l.product} />
          ))}
        </div>
      )}
    </div>
  );
}
