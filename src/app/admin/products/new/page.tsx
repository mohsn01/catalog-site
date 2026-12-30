import { prisma } from "@/lib/prisma";
import { ErrorBanner } from "@/components/Banner";
import { createProduct } from "@/lib/actions/product-actions";
import { FileInput } from "@/components/FileInput";

const SPEC_ROWS = 8;
const IMAGE_SLOTS = 6;

export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900">Add Product</h1>
      <ErrorBanner message={error} />

      {categories.length === 0 ? (
        <p className="mt-4 text-sm text-gray-600">
          Create an industry first before adding products.
        </p>
      ) : (
        <form
          action={createProduct}
          className="mt-6 space-y-8 rounded-xl border border-black/10 bg-white p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Title</label>
              <input
                type="text"
                name="title"
                required
                placeholder="e.g. Mercedes-Benz Vito 2021"
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Industry</label>
              <select
                name="categoryId"
                required
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="">Select an industry</option>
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
                required
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="description"
                rows={4}
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Filter Tags</label>
              <input
                type="text"
                name="tags"
                placeholder="e.g. SUV, New, 7-Seater (comma separated, shown as filter chips on the category page)"
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <input type="checkbox" id="featured" name="featured" className="h-4 w-4" />
              <label htmlFor="featured" className="text-sm text-gray-700">
                Featured (shown on the Offers page)
              </label>
            </div>
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">Specifications</h2>
            <p className="mt-1 text-xs text-gray-500">
              e.g. Year / 2021, Mileage / 58,000 KM, Seats / 7, Material / Oak. Leave rows blank if not
              needed.
            </p>
            <div className="mt-3 space-y-2">
              {Array.from({ length: SPEC_ROWS }).map((_, i) => (
                <div key={i} className="grid grid-cols-2 gap-2">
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
            <h2 className="font-semibold text-gray-900">Photos</h2>
            <p className="mt-1 text-xs text-gray-500">
              Upload images and optionally group them (e.g. Exterior, Interior). Leave label blank for
              General. You can add more photos later from the edit page.
            </p>
            <div className="mt-3 space-y-2">
              {Array.from({ length: IMAGE_SLOTS }).map((_, i) => (
                <div key={i} className="grid grid-cols-[1fr_140px] gap-2">
                  <FileInput
                    name="images"
                    accept="image/*"
                    className="rounded-md border border-gray-300 px-3 py-2 text-sm file:mr-2"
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
            Create Product
          </button>
        </form>
      )}
    </div>
  );
}
