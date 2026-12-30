import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { ErrorBanner } from "@/components/Banner";
import { createCategory, deleteCategory } from "@/lib/actions/category-actions";
import { FileInput } from "@/components/FileInput";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Industries</h1>
      <p className="mt-1 text-sm text-gray-500">
        Industries are the top-level sections of your catalog (e.g. Auto, Furniture, Construction, Clothes).
      </p>

      <ErrorBanner message={error} />

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-xl border border-black/10 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Products</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id} className="border-t border-black/5">
                    <td className="flex items-center gap-3 px-4 py-3">
                      <div className="relative h-10 w-10 overflow-hidden rounded-md bg-gray-100">
                        {cat.imagePath && (
                          <Image src={cat.imagePath} alt={cat.name} fill sizes="40px" className="object-cover" />
                        )}
                      </div>
                      <span className="font-medium text-gray-900">{cat.name}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{cat._count.products}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/categories/${cat.id}/edit`}
                        className="mr-3 text-brand hover:underline"
                      >
                        Edit
                      </Link>
                      <form action={deleteCategory} className="inline">
                        <input type="hidden" name="id" value={cat.id} />
                        <button className="text-red-500 hover:underline">Delete</button>
                      </form>
                    </td>
                  </tr>
                ))}
                {categories.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-4 py-6 text-center text-gray-400">
                      No industries yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="mb-3 font-semibold text-gray-900">Add Industry</h2>
          <form
            action={createCategory}
            className="space-y-3 rounded-xl border border-black/10 bg-white p-5"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <input
                type="text"
                name="name"
                required
                placeholder="e.g. Auto Parts"
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="description"
                rows={2}
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Cover image</label>
              <FileInput name="image" accept="image/*" className="mt-1 w-full text-sm" />
            </div>
            <button
              type="submit"
              className="w-full rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
            >
              Add Industry
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
