"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, ChevronUp } from "lucide-react";
import { formatPrice } from "@/lib/slugify";

// Allowlist, not a denylist: new shop routes added later don't silently
// pick up the bar, and account/legal/admin/auth pages never need to be
// named here to stay clear of it.
const SHOP_ROUTES = [/^\/$/, /^\/industries(\/|$)/, /^\/product(\/|$)/, /^\/search(\/|$)/, /^\/offers(\/|$)/];

type RitualItem = {
  id: string;
  quantity: number;
  variant: string | null;
  product: { title: string; price: number; images: { path: string }[] };
};

export function RitualBasketBar({
  items,
  count,
  subtotal,
}: {
  items: RitualItem[];
  count: number;
  subtotal: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isShopRoute = SHOP_ROUTES.some((re) => re.test(pathname));
  if (!isShopRoute || count === 0) return null;

  return (
    <div className="dasom fixed bottom-20 left-4 z-40 md:bottom-6">
      <div className="w-[calc(100vw-2rem)] max-w-xs overflow-hidden rounded-2xl border border-dasom-hairline bg-dasom-cream shadow-lg">
        {open && (
          <div className="max-h-56 overflow-y-auto border-b border-dasom-hairline p-3">
            <ul className="space-y-2.5">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3">
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-dasom-cream-deep">
                    {item.product.images[0] && (
                      <Image
                        src={item.product.images[0].path}
                        alt={item.product.title}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-dasom-plum">{item.product.title}</p>
                    <p className="text-xs text-dasom-espresso/60">
                      Qty {item.quantity}
                      {item.variant ? ` · ${item.variant}` : ""}
                    </p>
                  </div>
                  <p className="shrink-0 text-xs font-semibold text-dasom-plum">
                    {formatPrice(item.product.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left"
        >
          <span className="text-sm text-dasom-espresso">
            <span className="font-heading italic text-dasom-plum">Your ritual</span> — {count} piece
            {count === 1 ? "" : "s"}
          </span>
          {open ? (
            <ChevronDown size={16} className="shrink-0 text-dasom-plum" />
          ) : (
            <ChevronUp size={16} className="shrink-0 text-dasom-plum" />
          )}
        </button>

        <div className="flex items-center justify-between gap-3 border-t border-dasom-hairline px-4 py-2.5">
          <span className="text-sm font-semibold text-dasom-plum">{formatPrice(subtotal)}</span>
          <Link
            href="/cart"
            className="rounded-full bg-dasom-plum px-4 py-2 text-xs font-semibold text-dasom-cream hover:bg-dasom-espresso"
          >
            Continue to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
