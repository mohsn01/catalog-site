"use client";

import { useEffect, useRef, useState } from "react";
import { ConveyorBelt } from "./ConveyorBelt";
import { CounterDock } from "./CounterDock";
import { ProductQuickViewModal } from "./ProductQuickViewModal";
import { addToCart } from "@/lib/actions/cart-actions";
import type { BeltProduct } from "./types";

type CartLine = {
  id: string;
  quantity: number;
  product: { title: string; images: { path: string }[] };
};

export function ShopExperience({
  products,
  items,
  subtotal,
  addedId,
}: {
  products: BeltProduct[];
  items: CartLine[];
  subtotal: number;
  addedId: string | null;
}) {
  const dockRef = useRef<HTMLDivElement>(null);
  const [quickView, setQuickView] = useState<BeltProduct | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!addedId) return;
    const product = products.find((p) => p.id === addedId);
    if (!product) return;
    setToast(`${product.title} added.`);
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [addedId, products]);

  function quickAdd(product: BeltProduct) {
    const fd = new FormData();
    fd.set("productId", product.id);
    fd.set("variant", "");
    fd.set("redirectTo", `/shop?added=${product.id}`);
    addToCart(fd);
  }

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-8">
        <ConveyorBelt
          products={products}
          variant="shop"
          dockRef={dockRef}
          onQuickAdd={quickAdd}
          onOpenQuickView={setQuickView}
        />
      </div>
      <CounterDock variant="shop" dockRef={dockRef} items={items} subtotal={subtotal} toastMessage={toast} />
      {quickView && <ProductQuickViewModal product={quickView} variant="shop" onClose={() => setQuickView(null)} />}
    </>
  );
}
