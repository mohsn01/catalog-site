import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Categories</h1>

      <div className="space-y-3">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/industries/${cat.slug}`}
            className="flex items-center gap-4 rounded-xl border border-black/10 bg-white p-3 shadow-sm transition hover:shadow-md"
          >
            <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
              {cat.imagePath ? (
                <Image src={cat.imagePath} alt={cat.name} fill sizes="80px" className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-gray-300">
                  No image
                </div>
              )}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-brand-dark">{cat.name}</p>
              <p className="text-sm text-gray-500">{cat.description}</p>
            </div>
            <ChevronRight className="shrink-0 text-gray-400" size={20} />
          </Link>
        ))}
      </div>
    </div>
  );
}
