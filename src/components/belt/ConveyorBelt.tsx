"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play, Plus } from "lucide-react";
import { formatPrice } from "@/lib/slugify";
import { parseSpecs } from "@/lib/specs";
import type { BeltProduct } from "./types";

type Props = {
  products: BeltProduct[];
  variant: "shop" | "cars";
  dockRef: React.RefObject<HTMLDivElement | null>;
  onQuickAdd: (product: BeltProduct) => void;
  onOpenQuickView: (product: BeltProduct) => void;
};

function keyMetric(product: BeltProduct, variant: "shop" | "cars") {
  if (variant === "shop") return formatPrice(product.price);
  const specs = parseSpecs(product.specs).filter((s) => s.key !== "Color Options");
  return specs[0] ? `${specs[0].key}: ${specs[0].value}` : "";
}

export function ConveyorBelt({ products, variant, dockRef, onQuickAdd, onOpenQuickView }: Props) {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const directionRef = useRef<1 | -1>(1);
  const wasDraggedRef = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion || paused) return;
    const track = trackRef.current;
    if (!track) return;

    let raf: number;
    function step() {
      if (!track) return;
      const max = track.scrollWidth - track.clientWidth;
      if (max <= 0) return;
      if (track.scrollLeft >= max) directionRef.current = -1;
      if (track.scrollLeft <= 0) directionRef.current = 1;
      track.scrollLeft += directionRef.current * 0.6;
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [prefersReducedMotion, paused]);

  function nudge(dir: 1 | -1) {
    trackRef.current?.scrollBy({ left: dir * 220, behavior: "smooth" });
  }

  function handleDragEnd(product: BeltProduct, info: PanInfo) {
    const dock = dockRef.current?.getBoundingClientRect();
    if (dock) {
      const { x, y } = info.point;
      if (x >= dock.left && x <= dock.right && y >= dock.top && y <= dock.bottom) {
        onQuickAdd(product);
      }
    }
    // Cleared slightly after the gesture ends, so whichever of onDragEnd/onTap
    // fires second for this same gesture still sees the flag set by onDragStart.
    setTimeout(() => {
      wasDraggedRef.current = false;
    }, 50);
  }

  function handleTap(product: BeltProduct) {
    if (wasDraggedRef.current) return;
    onOpenQuickView(product);
  }

  return (
    <div className="dasom">
      <div className="relative overflow-hidden rounded-2xl border border-dasom-cream/10 bg-linear-to-b from-dasom-espresso to-dasom-plum p-4 pb-5">
        <div
          ref={trackRef}
          className="scrollbar-none flex gap-5 overflow-x-auto scroll-smooth pb-2"
          style={{ scrollbarWidth: "none" }}
        >
          {products.map((p) => (
            <div key={p.id} className="flex w-[150px] shrink-0 flex-col items-center gap-2">
              <div className="relative">
                <motion.div
                  drag
                  dragSnapToOrigin
                  dragElastic={0.15}
                  whileDrag={{ scale: 1.08, zIndex: 20 }}
                  onDragStart={() => {
                    wasDraggedRef.current = true;
                  }}
                  onDragEnd={(_, info) => handleDragEnd(p, info)}
                  onTap={() => handleTap(p)}
                  className="flex h-28 w-28 cursor-pointer items-center justify-center rounded-full border-4 border-dasom-cream/80 bg-linear-to-br from-gray-200 to-gray-400 shadow-lg"
                >
                  <div className="relative h-20 w-20 overflow-hidden rounded-full bg-dasom-cream">
                    {p.images[0] && (
                      <Image src={p.images[0].path} alt={p.title} fill sizes="80px" className="object-cover" />
                    )}
                  </div>
                </motion.div>
                {/* Sibling, not a descendant of the draggable/tappable layer above —
                    avoids fighting framer-motion's own pointer gesture recognizer. */}
                <button
                  type="button"
                  onClick={() => onQuickAdd(p)}
                  aria-label={variant === "shop" ? `Add ${p.title} to cart` : `Park ${p.title} in garage`}
                  className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-dasom-blush-dark text-dasom-plum shadow hover:bg-dasom-blush"
                >
                  <Plus size={14} />
                </button>
              </div>
              <div className="w-full rounded-lg border border-dasom-cream/15 bg-dasom-cream/5 px-2 py-1.5 text-center">
                <p className="truncate text-xs font-medium text-dasom-cream">{p.title}</p>
                <p className="truncate text-[10px] text-dasom-blush">{keyMetric(p, variant)}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full border border-dasom-cream/15 bg-dasom-espresso/70 px-1.5 py-1 backdrop-blur">
          <button
            type="button"
            onClick={() => nudge(-1)}
            aria-label="Scroll belt left"
            className="flex h-7 w-7 items-center justify-center rounded-full text-dasom-cream hover:bg-dasom-cream/10"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
            aria-label={paused ? "Resume belt" : "Pause belt"}
            className="flex h-7 w-7 items-center justify-center rounded-full text-dasom-cream hover:bg-dasom-cream/10"
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
          <button
            type="button"
            onClick={() => nudge(1)}
            aria-label="Scroll belt right"
            className="flex h-7 w-7 items-center justify-center rounded-full text-dasom-cream hover:bg-dasom-cream/10"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
      <div className="mx-auto h-3 w-[96%] rounded-b-xl bg-linear-to-b from-dasom-cream-deep to-dasom-hairline" />
    </div>
  );
}
