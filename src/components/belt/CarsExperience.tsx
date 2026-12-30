"use client";

import { useEffect, useRef, useState } from "react";
import { ConveyorBelt } from "./ConveyorBelt";
import { CounterDock } from "./CounterDock";
import { ProductQuickViewModal } from "./ProductQuickViewModal";
import { GarageSheetModal } from "./GarageSheetModal";
import type { BeltProduct } from "./types";

const STORAGE_KEY = "danida-garage";

export function CarsExperience({ products }: { products: BeltProduct[] }) {
  const dockRef = useRef<HTMLDivElement>(null);
  const [quickView, setQuickView] = useState<BeltProduct | null>(null);
  const [garage, setGarage] = useState<BeltProduct[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [showSheet, setShowSheet] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setGarage(JSON.parse(raw));
    } catch {
      // corrupt or unavailable storage — start with an empty garage
    }
  }, []);

  function parkCar(product: BeltProduct) {
    setGarage((prev) => {
      if (prev.some((c) => c.id === product.id)) return prev;
      const next = [...prev, product];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    setToast(`${product.title} parked.`);
    setTimeout(() => setToast(null), 2500);
  }

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-8">
        <ConveyorBelt
          products={products}
          variant="cars"
          dockRef={dockRef}
          onQuickAdd={parkCar}
          onOpenQuickView={setQuickView}
        />
      </div>
      <CounterDock
        variant="cars"
        dockRef={dockRef}
        garage={garage}
        toastMessage={toast}
        onViewGarage={() => setShowSheet(true)}
      />
      {quickView && (
        <ProductQuickViewModal
          product={quickView}
          variant="cars"
          onClose={() => setQuickView(null)}
          onParkInGarage={parkCar}
        />
      )}
      {showSheet && <GarageSheetModal garage={garage} onClose={() => setShowSheet(false)} />}
    </>
  );
}
