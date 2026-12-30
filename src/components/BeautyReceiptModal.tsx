"use client";

import { useState } from "react";
import Image from "next/image";
import { X, Printer } from "lucide-react";
import { formatPrice } from "@/lib/slugify";

type ReceiptItem = {
  id: string;
  quantity: number;
  variant: string | null;
  product: { title: string; price: number; images: { path: string }[] };
};

export function BeautyReceiptModal({ items, total }: { items: ReceiptItem[]; total: number }) {
  const [open, setOpen] = useState(true);
  if (!open || items.length === 0) return null;

  return (
    <div
      className="dasom fixed inset-0 z-50 flex items-center justify-center bg-dasom-espresso/40 p-4 print:bg-transparent"
      onClick={() => setOpen(false)}
    >
      <div
        className="print-sheet max-h-[85vh] w-full max-w-sm overflow-y-auto rounded-2xl border border-dasom-hairline bg-dasom-cream shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-dasom-hairline px-5 py-4 print:hidden">
          <p className="font-heading italic text-dasom-plum">Your ritual receipt</p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="text-dasom-espresso/60 hover:text-dasom-plum"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-4">
          <p className="text-center text-xs uppercase tracking-[0.2em] text-dasom-blush-dark">
            Danida International Trade
          </p>
          <p className="mt-1 text-center font-heading text-lg italic text-dasom-plum">
            Quote Request Receipt
          </p>
          <p className="mt-0.5 text-center text-xs text-dasom-espresso/50">
            {new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}
          </p>

          <ul className="mt-5 space-y-3 border-t border-dasom-hairline pt-4">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-dasom-cream-deep">
                  {item.product.images[0] && (
                    <Image
                      src={item.product.images[0].path}
                      alt={item.product.title}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-dasom-plum">{item.product.title}</p>
                  <p className="text-xs text-dasom-espresso/60">
                    Qty {item.quantity}
                    {item.variant ? ` · ${item.variant}` : ""}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-semibold text-dasom-plum">
                  {formatPrice(item.product.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between border-t border-dasom-hairline pt-4">
            <span className="text-sm font-semibold text-dasom-plum">Estimated total</span>
            <span className="text-lg font-bold text-dasom-plum">{formatPrice(total)}</span>
          </div>

          <p className="mt-4 text-center text-xs text-dasom-espresso/50">
            We&apos;ll follow up with final pricing, availability, and delivery details.
          </p>
        </div>

        <div className="flex gap-2 border-t border-dasom-hairline px-5 py-4 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-dasom-hairline px-4 py-2 text-sm font-medium text-dasom-plum hover:bg-dasom-cream-deep"
          >
            <Printer size={14} /> Print
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex-1 rounded-full bg-dasom-plum px-4 py-2 text-sm font-medium text-dasom-cream hover:bg-dasom-espresso"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
