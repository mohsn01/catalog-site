import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ErrorBanner } from "@/components/Banner";
import { updateCategory } from "@/lib/actions/category-actions";
import { FileInput } from "@/components/FileInput";

export default async function EditCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) notFound();

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold text-gray-900">Edit Industry</h1>
      <ErrorBanner message={error} />

      <form
        action={updateCategory}
        className="mt-6 space-y-4 rounded-xl border border-black/10 bg-white p-6"
      >
        <input type="hidden" name="id" value={category.id} />

        {category.imagePath && (
          <div className="relative h-32 w-full overflow-hidden rounded-lg bg-gray-100">
            <Image src={category.imagePath} alt={category.name} fill sizes="400px" className="object-cover" />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700">Name</label>
          <input
            type="text"
            name="name"
            defaultValue={category.name}
            required
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            name="description"
            defaultValue={category.description ?? ""}
            rows={3}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Replace cover image</label>
          <FileInput name="image" accept="image/*" className="mt-1 w-full text-sm" />
        </div>
        <button
          type="submit"
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
        >
          Save Changes
        </button>
      </form>
    </div>
  );
}
