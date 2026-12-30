"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, ShoppingCart, ArrowRight, ParkingSquare } from "lucide-react";
import { formatPrice } from "@/lib/slugify";
import { parseSpecs } from "@/lib/specs";
import { parseColorOptions } from "@/lib/colorSwatches";
import { addToCart } from "@/lib/actions/cart-actions";
import { ColorSwatch } from "@/components/ColorSwatch";
import type { BeltProduct } from "./types";

export function ProductQuickViewModal({
  product,
  variant,
  onClose,
  onParkInGarage,
}: {
  product: BeltProduct;
  variant: "shop" | "cars";
  onClose: () => void;
  onParkInGarage?: (product: BeltProduct) => void;
}) {
  const colors = variant === "shop" ? parseColorOptions(product.specs) : [];
  const [selectedColor, setSelectedColor] = useState(colors[0] ?? "");
  const specs = parseSpecs(product.specs).filter((s) => s.key !== "Color Options");

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="dasom fixed inset-0 z-50 flex items-center justify-center bg-dasom-espresso/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm overflow-hidden rounded-2xl border border-dasom-hairline bg-dasom-cream shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-56 w-full bg-dasom-cream-deep">
          {product.images[0] && (
            <Image src={product.images[0].path} alt={product.title} fill sizes="384px" className="object-cover" />
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-dasom-espresso/40 text-dasom-cream hover:bg-dasom-espresso/60"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5">
          <h3 className="font-heading text-lg font-semibold text-dasom-plum">{product.title}</h3>

          {specs.length > 0 && (
            <div className="mt-3 space-y-1.5 border-t border-dasom-hairline pt-3">
              {specs.slice(0, 4).map((s) => (
                <div key={s.key} className="flex items-center justify-between text-xs">
                  <span className="text-dasom-espresso/50">{s.key}</span>
                  <span className="font-medium text-dasom-plum">{s.value}</span>
                </div>
              ))}
            </div>
          )}

          {variant === "shop" && (
            <>
              {colors.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2 border-t border-dasom-hairline pt-3">
                  {colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                        selectedColor === color
                          ? "border-dasom-blush-dark bg-dasom-blush-dark text-dasom-plum"
                          : "border-dasom-hairline text-dasom-espresso/70 hover:border-dasom-blush-dark"
                      }`}
                    >
                      <ColorSwatch color={color} />
                      {color}
                    </button>
                  ))}
                </div>
              )}
              <p className="mt-3 text-xl font-bold text-dasom-plum">{formatPrice(product.price)}</p>
              <div className="mt-4 flex flex-col gap-2">
                <form action={addToCart}>
                  <input type="hidden" name="productId" value={product.id} />
                  <input type="hidden" name="variant" value={selectedColor} />
                  <input type="hidden" name="redirectTo" value={`/shop?added=${product.id}`} />
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-dasom-plum px-4 py-2.5 text-sm font-semibold text-dasom-cream hover:bg-dasom-espresso"
                  >
                    <ShoppingCart size={15} /> Add to Cart
                  </button>
                </form>
                <Link
                  href={`/product/${product.slug}`}
                  className="flex items-center justify-center gap-1.5 rounded-full border border-dasom-hairline px-4 py-2.5 text-sm font-medium text-dasom-plum hover:bg-dasom-cream-deep"
                >
                  View Full Details <ArrowRight size={14} />
                </Link>
              </div>
            </>
          )}

          {variant === "cars" && (
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  onParkInGarage?.(product);
                  onClose();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-dasom-plum px-4 py-2.5 text-sm font-semibold text-dasom-cream hover:bg-dasom-espresso"
              >
                <ParkingSquare size={15} /> Park in Garage
              </button>
              <Link
                href={`/product/${product.slug}`}
                className="flex items-center justify-center gap-1.5 rounded-full border border-dasom-hairline px-4 py-2.5 text-sm font-medium text-dasom-plum hover:bg-dasom-cream-deep"
              >
                View Full Specs <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
