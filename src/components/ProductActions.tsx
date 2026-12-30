"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { ColorSwatch } from "./ColorSwatch";

type Props = {
  productId: string;
  productSlug: string;
  colors: string[];
  addToCartAction: (formData: FormData) => void;
  requestQuoteAction: (formData: FormData) => void;
};

export function ProductActions({
  productId,
  productSlug,
  colors,
  addToCartAction,
  requestQuoteAction,
}: Props) {
  const [selectedColor, setSelectedColor] = useState(colors[0] ?? "");

  return (
    <div className="space-y-6">
      {colors.length > 0 && (
        <div role="radiogroup" aria-label="Color">
          <p className="text-sm font-medium text-dasom-plum">Choose your option</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                role="radio"
                aria-checked={selectedColor === color}
                onClick={() => setSelectedColor(color)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                  selectedColor === color
                    ? "border-dasom-plum bg-dasom-cream-deep text-dasom-plum"
                    : "border-dasom-hairline text-dasom-espresso/80 hover:border-dasom-blush-dark"
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                    selectedColor === color ? "border-dasom-plum" : "border-dasom-hairline"
                  }`}
                >
                  {selectedColor === color && <span className="h-2 w-2 rounded-full bg-dasom-plum" />}
                </span>
                <ColorSwatch color={color} />
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      <form action={addToCartAction}>
        <input type="hidden" name="productId" value={productId} />
        <input type="hidden" name="variant" value={selectedColor} />
        <input type="hidden" name="redirectTo" value={`/product/${productSlug}?added=1`} />
        <button
          type="submit"
          className="flex items-center gap-1.5 rounded-full bg-dasom-plum px-4 py-2 text-sm font-medium text-dasom-cream hover:bg-dasom-espresso"
        >
          <ShoppingCart size={16} /> Add to Cart
        </button>
      </form>

      <div className="rounded-xl border border-dasom-hairline bg-dasom-cream-deep p-5">
        <h2 className="font-heading font-semibold text-dasom-plum">Request a Quote</h2>
        <p className="mt-1 text-sm text-dasom-espresso/70">
          Tell us how many you need and we&apos;ll send you a price.
        </p>
        <form action={requestQuoteAction} className="mt-4 space-y-3">
          <input type="hidden" name="productId" value={productId} />
          <input type="hidden" name="productSlug" value={productSlug} />
          <input type="hidden" name="variant" value={selectedColor} />
          <div>
            <label className="block text-sm font-medium text-dasom-plum">Quantity</label>
            <input
              type="number"
              name="quantity"
              min={1}
              defaultValue={1}
              required
              className="mt-1 w-32 rounded-md border border-dasom-hairline px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-dasom-plum">Message (optional)</label>
            <textarea
              name="message"
              rows={3}
              placeholder="Any details we should know?"
              className="mt-1 w-full rounded-md border border-dasom-hairline px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-dasom-blush-dark px-4 py-2 text-sm font-medium text-dasom-plum hover:bg-dasom-blush"
          >
            Request Quote
          </button>
        </form>
      </div>
    </div>
  );
}
