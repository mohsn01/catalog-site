import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BadgeCheck, Heart, MessageCircle, ShoppingCart } from "lucide-react";
import { formatPrice } from "@/lib/slugify";
import { parseColorOptions } from "@/lib/colorSwatches";
import { addToCart } from "@/lib/actions/cart-actions";
import { IconTooltip } from "./IconTooltip";

type ShowcaseProduct = {
  id: string;
  slug: string;
  title: string;
  price: number;
  images: { path: string }[];
  specs?: string | null;
  _count?: { likes: number; comments: number };
};

export function ShowcaseCard({ product }: { product: ShowcaseProduct }) {
  const cover = product.images[0];
  const counts = product._count;
  const colors = parseColorOptions(product.specs);

  return (
    <div className="group relative aspect-[3/4] overflow-hidden rounded-lg bg-dasom-plum">
      <Link href={`/product/${product.slug}`} className="absolute inset-0 block">
        {cover ? (
          <Image
            src={cover.path}
            alt={product.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-dasom-cream/30">No image</div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/85 via-black/10 to-transparent" />

        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-r-sm bg-verified px-2 py-0.5 text-xs font-semibold text-white">
          <BadgeCheck size={11} /> Verified
        </span>

        <div className="absolute inset-x-0 bottom-0 p-4 pr-16">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-dasom-cream">
            {product.title}
          </h3>
          {counts && (
            <span className="mt-1.5 flex items-center gap-3 text-xs text-dasom-cream/60">
              <span className="flex items-center gap-1">
                <Heart size={11} /> {counts.likes}
              </span>
              <span className="flex items-center gap-1">
                <MessageCircle size={11} /> {counts.comments}
              </span>
            </span>
          )}
          <div className="mt-2">
            <span className="block text-xs uppercase tracking-wide text-dasom-cream/50">FOB Price</span>
            <span className="block text-lg font-bold text-dasom-blush">{formatPrice(product.price)}</span>
          </div>
        </div>
      </Link>

      <span className="pointer-events-none absolute bottom-4 right-4 z-10 flex items-center gap-1 rounded-full bg-dasom-blush-dark px-3 py-1.5 text-xs font-semibold text-dasom-plum transition group-hover:bg-dasom-blush">
        View <ArrowRight size={13} />
      </span>

      <form action={addToCart} className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
        <input type="hidden" name="redirectTo" value="/cart" />
        <input type="hidden" name="productId" value={product.id} />
        {colors.length > 0 && (
          <select
            name="variant"
            aria-label="Color"
            defaultValue={colors[0]}
            className="h-11 rounded-full border border-dasom-cream/30 bg-dasom-cream/15 pl-2.5 pr-6 text-xs font-medium text-dasom-cream backdrop-blur-sm [color-scheme:dark] focus:outline-none focus:ring-2 focus:ring-dasom-blush"
          >
            {colors.map((color) => (
              <option key={color} value={color} className="text-black">
                {color}
              </option>
            ))}
          </select>
        )}
        <button
          type="submit"
          aria-label="Add to cart"
          className="group relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-dasom-cream/30 bg-dasom-cream/15 text-dasom-cream backdrop-blur-sm hover:bg-dasom-blush-dark"
        >
          <ShoppingCart size={14} />
          <IconTooltip label="Add to cart" />
        </button>
      </form>
    </div>
  );
}
