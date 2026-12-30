import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseSpecs } from "@/lib/specs";
import { ErrorBanner, SuccessBanner } from "@/components/Banner";
import { updateProduct, deleteProductImage, deleteProduct } from "@/lib/actions/product-actions";
import { FileInput } from "@/components/FileInput";

const EXTRA_SPEC_ROWS = 4;
const IMAGE_SLOTS = 4;

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const { id } = await params;
  const { error, saved } = await searchParams;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } } } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!product) notFound();

  const specs = parseSpecs(product.specs);

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
        <form action={deleteProduct}>
          <input type="hidden" name="id" value={product.id} />
          <button className="text-sm text-red-500 hover:underline">Delete product</button>
        </form>
      </div>

      <ErrorBanner message={error} />
      <SuccessBanner message={saved ? "Saved." : undefined} />

      <form
        action={updateProduct}
        className="mt-6 space-y-8 rounded-xl border border-black/10 bg-white p-6"
      >
        <input type="hidden" name="id" value={product.id} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Title</label>
            <input
              type="text"
              name="title"
              defaultValue={product.title}
              required
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Industry</label>
            <select
              name="categoryId"
              defaultValue={product.categoryId}
              required
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Price (USD)</label>
            <input
              type="number"
              name="price"
              step="0.01"
              min={0}
              defaultValue={product.price}
              required
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              name="description"
              defaultValue={product.description ?? ""}
              rows={4}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Filter Tags</label>
            <input
              type="text"
              name="tags"
              defaultValue={product.tags ?? ""}
              placeholder="e.g. SUV, New, 7-Seater (comma separated)"
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="published"
              name="published"
              defaultChecked={product.published}
              className="h-4 w-4"
            />
            <label htmlFor="published" className="text-sm text-gray-700">
              Published (visible to visitors)
            </label>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="featured"
              name="featured"
              defaultChecked={product.featured}
              className="h-4 w-4"
            />
            <label htmlFor="featured" className="text-sm text-gray-700">
              Featured (shown on the Offers page)
            </label>
          </div>
        </div>

        <div>
          <h2 className="font-semibold text-gray-900">Specifications</h2>
          <div className="mt-3 space-y-2">
            {specs.map((s, i) => (
              <div key={i} className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  name="specKey"
                  defaultValue={s.key}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  name="specValue"
                  defaultValue={s.value}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
            ))}
            {Array.from({ length: EXTRA_SPEC_ROWS }).map((_, i) => (
              <div key={`extra-${i}`} className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  name="specKey"
                  placeholder="Label (e.g. Year)"
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  name="specValue"
                  placeholder="Value (e.g. 2021)"
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-semibold text-gray-900">Add More Photos</h2>
          <div className="mt-3 space-y-2">
            {Array.from({ length: IMAGE_SLOTS }).map((_, i) => (
              <div key={i} className="grid grid-cols-[1fr_140px] gap-2">
                <FileInput
                  name="images"
                  accept="image/*"
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  name="imageLabels"
                  placeholder="Exterior / Interior"
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="rounded-md bg-brand px-5 py-2 text-sm font-medium text-white hover:bg-brand-dark"
        >
          Save Changes
        </button>
      </form>

      {product.images.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-3 font-semibold text-gray-900">Current Photos</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {product.images.map((img) => (
              <div key={img.id} className="overflow-hidden rounded-lg border border-black/10 bg-white">
                <div className="relative h-24 w-full bg-gray-100">
                  <Image src={img.path} alt={img.label} fill sizes="(min-width: 640px) 200px, 50vw" className="object-cover" />
                </div>
                <div className="flex items-center justify-between p-2">
                  <span className="text-xs text-gray-500">{img.label}</span>
                  <form action={deleteProductImage}>
                    <input type="hidden" name="imageId" value={img.id} />
                    <input type="hidden" name="productId" value={product.id} />
                    <button className="text-xs text-red-500 hover:underline">Remove</button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
