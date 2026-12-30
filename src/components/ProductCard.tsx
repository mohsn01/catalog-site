import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Heart, MessageCircle, BadgeCheck } from "lucide-react";
import { formatPrice } from "@/lib/slugify";
import { parseSpecs } from "@/lib/specs";
import { addToCart } from "@/lib/actions/cart-actions";

type CardProduct = {
  id: string;
  slug: string;
  title: string;
  price: number;
  specs: string | null;
  images: { path: string; label: string }[];
  _count: { likes: number; comments: number };
};

export function ProductCard({ product }: { product: CardProduct }) {
  const cover = product.images[0];
  const specs = parseSpecs(product.specs).slice(0, 2);

  return (
    <div className="group flex flex-col overflow-hidden rounded-md border border-dasom-hairline bg-dasom-cream transition hover:border-dasom-blush-dark/60 hover:shadow-md">
      <Link href={`/product/${product.slug}`}>
        <div className="relative h-44 w-full bg-dasom-cream-deep">
          {cover ? (
            <Image
              src={cover.path}
              alt={product.title}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-dasom-plum/30">No image</div>
          )}
          <span className="absolute left-0 top-2 flex items-center gap-1 rounded-r-sm bg-verified px-2 py-0.5 text-xs font-semibold text-white">
            <BadgeCheck size={11} /> Verified
          </span>
        </div>
        <div className="border-t border-dasom-hairline p-3 pb-1.5">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-dasom-plum group-hover:text-dasom-blush-dark">
            {product.title}
          </h3>
          {specs.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {specs.map((s) => (
                <span
                  key={s.key}
                  className="rounded-sm bg-dasom-cream-deep px-1.5 py-0.5 text-xs text-dasom-espresso/70"
                >
                  {s.key}: {s.value}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>

      <div className="mt-auto flex items-center justify-between gap-2 px-3 pb-3">
        <div>
          <span className="block text-xs uppercase tracking-wide text-dasom-espresso/50">FOB Price</span>
          <span className="block text-base font-bold text-dasom-plum">{formatPrice(product.price)}</span>
          <span className="mt-0.5 flex items-center gap-2.5 text-xs text-dasom-espresso/60">
            <span className="flex items-center gap-0.5">
              <Heart size={11} /> {product._count.likes}
            </span>
            <span className="flex items-center gap-0.5">
              <MessageCircle size={11} /> {product._count.comments}
            </span>
          </span>
        </div>
        <form action={addToCart}>
          <input type="hidden" name="productId" value={product.id} />
          <input type="hidden" name="redirectTo" value="/cart" />
          <button
            type="submit"
            aria-label="Add to cart"
            className="flex items-center gap-1.5 rounded-full bg-dasom-plum px-2.5 py-1.5 text-xs font-medium text-dasom-cream hover:bg-dasom-espresso"
          >
            <ShoppingCart size={13} /> Add
          </button>
        </form>
      </div>
    </div>
  );
}
