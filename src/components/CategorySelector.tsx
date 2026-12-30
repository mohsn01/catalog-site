"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion, type PanInfo } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  LayoutGrid,
  GalleryHorizontal,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { formatPrice } from "@/lib/slugify";
import { parseSpecs } from "@/lib/specs";
import { addToCart } from "@/lib/actions/cart-actions";
import { ShowcaseCard } from "./ShowcaseCard";
import { ColorSwatch } from "./ColorSwatch";
import { parseColorOptions } from "@/lib/colorSwatches";
import { IconTooltip } from "./IconTooltip";

type SelectorProduct = {
  id: string;
  slug: string;
  title: string;
  price: number;
  images: { path: string }[];
  specs: string | null;
  _count?: { likes: number; comments: number };
};

type Role = "active" | "near" | "far";

const SPRING = { type: "spring" as const, stiffness: 260, damping: 32, mass: 0.9 };
const EASE = [0.2, 0.8, 0.2, 1] as const;
const DRAG_THRESHOLD = 70;
const WHEEL_COOLDOWN = 350;
const HOTSPOT_POSITIONS = [
  { x: 26, y: 62 },
  { x: 50, y: 32 },
  { x: 74, y: 62 },
];

function roleFor(distance: number): Role {
  const abs = Math.abs(distance);
  if (abs === 0) return "active";
  if (abs === 1) return "near";
  return "far";
}

function FocusPanelBody({ product }: { product: SelectorProduct }) {
  const allSpecs = parseSpecs(product.specs);
  const colors = parseColorOptions(product.specs);
  const otherSpecs = allSpecs.filter((s) => s.key !== "Color Options").slice(0, 2);
  const [selectedColor, setSelectedColor] = useState(colors[0] ?? "");

  return (
    <>
      {otherSpecs.length > 0 && (
        <div className="mt-4 space-y-2 border-t border-dasom-cream/10 pt-4">
          {otherSpecs.map((spec) => (
            <div key={spec.key} className="flex items-center justify-between gap-3 text-xs">
              <span className="text-dasom-cream/50">{spec.key}</span>
              <span className="font-medium text-dasom-cream">{spec.value}</span>
            </div>
          ))}
        </div>
      )}

      {colors.length > 0 && (
        <div className="mt-4 border-t border-dasom-cream/10 pt-4">
          <span className="block text-xs uppercase tracking-wide text-dasom-cream/50">Color</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setSelectedColor(color)}
                aria-pressed={selectedColor === color}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  selectedColor === color
                    ? "border-dasom-blush-dark bg-dasom-blush-dark text-dasom-plum"
                    : "border-dasom-cream/20 text-dasom-cream/70 hover:border-dasom-cream"
                }`}
              >
                <ColorSwatch color={color} />
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 border-t border-dasom-cream/10 pt-4">
        <p className="text-xs text-dasom-cream/60">
          <span className="font-semibold text-dasom-cream">{product.title}</span>
          {selectedColor && (
            <span className="ml-1 inline-flex items-center gap-1.5">
              — Color:
              <ColorSwatch color={selectedColor} />
              <span className="text-dasom-cream">{selectedColor}</span>
            </span>
          )}
        </p>
        <span className="mt-2 block text-xs uppercase tracking-wide text-dasom-cream/50">FOB Price</span>
        <span className="block text-2xl font-bold text-dasom-blush">{formatPrice(product.price)}</span>
      </div>

      <div className="mt-5 flex flex-col gap-2">
        <form action={addToCart}>
          <input type="hidden" name="productId" value={product.id} />
          <input type="hidden" name="variant" value={selectedColor} />
          <input type="hidden" name="redirectTo" value="/cart" />
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-dasom-blush-dark px-4 py-2.5 text-sm font-semibold text-dasom-plum transition hover:bg-dasom-blush"
          >
            <ShoppingCart size={15} /> Add to Cart
          </button>
        </form>
        <Link
          href={`/product/${product.slug}`}
          className="flex items-center justify-center gap-1.5 rounded-full border border-dasom-cream/20 px-4 py-2.5 text-sm font-medium text-dasom-cream transition hover:bg-dasom-cream/10"
        >
          View Full Details <ArrowRight size={14} />
        </Link>
      </div>
    </>
  );
}

export function CategorySelector({
  products,
  categoryName,
  categoryDescription,
  categorySlug,
  availableTags,
  selectedTag,
}: {
  products: SelectorProduct[];
  categoryName: string;
  categoryDescription?: string | null;
  categorySlug: string;
  availableTags: string[];
  selectedTag: string | null;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [activeHotspot, setActiveHotspot] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(Boolean(selectedTag) || products.length > 15);

  const viewModeKey = `danida:viewMode:${categorySlug}`;

  // SSR default (above) ignores localStorage to avoid a hydration mismatch —
  // apply the visitor's remembered choice right after mount instead.
  useEffect(() => {
    if (selectedTag) return;
    const stored = window.localStorage.getItem(viewModeKey);
    if (stored === "grid") setShowAll(true);
    else if (stored === "carousel") setShowAll(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categorySlug, selectedTag]);

  function selectShowAll(value: boolean) {
    setShowAll(value);
    if (!selectedTag) window.localStorage.setItem(viewModeKey, value ? "grid" : "carousel");
  }

  const lastWheel = useRef(0);
  const suppressClick = useRef(false);
  const prefersReducedMotion = useReducedMotion();

  const active = products[activeIndex];

  const goTo = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(products.length - 1, index));
      setActiveIndex(clamped);
      setActiveHotspot(null);
    },
    [products.length],
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && focused) setFocused(false);
      if (focused) return;
      if (e.key === "ArrowRight") goTo(activeIndex + 1);
      if (e.key === "ArrowLeft") goTo(activeIndex - 1);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, goTo, focused]);

  function handleWheel(e: React.WheelEvent) {
    if (focused) return;
    const now = Date.now();
    if (now - lastWheel.current < WHEEL_COOLDOWN) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 12) return;
    lastWheel.current = now;
    goTo(activeIndex + (delta > 0 ? 1 : -1));
  }

  function handleDrag(_: unknown, info: PanInfo) {
    if (focused) return;
    setDragOffset(info.offset.x);
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (focused) return;
    suppressClick.current = Math.abs(info.offset.x) > 5;
    if (info.offset.x < -DRAG_THRESHOLD) goTo(activeIndex + 1);
    else if (info.offset.x > DRAG_THRESHOLD) goTo(activeIndex - 1);
    setDragOffset(0);
  }

  function handleFigureClick(index: number) {
    if (focused) return;
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    if (index === activeIndex) setFocused(true);
    else goTo(index);
  }

  if (!active) return null;

  const specs = parseSpecs(active.specs).slice(0, 3);
  const spacing = 230;

  return (
    <div>
      <div className="mb-14 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="relative flex flex-col items-center">
          <motion.div
            className={`relative h-[56vh] max-h-[480px] w-full max-w-3xl touch-pan-y rounded-2xl ${
              focused ? "overflow-visible" : "overflow-hidden border border-dasom-cream/10"
            }`}
            onWheel={handleWheel}
            drag={focused ? false : "x"}
            dragElastic={0.12}
            dragMomentum={false}
            onDrag={handleDrag}
            onDragEnd={handleDragEnd}
          >
            {products.map((p, index) => {
              const distance = index - activeIndex;
              const role = roleFor(distance);
              const isFar = Math.abs(distance) >= 2;
              const isThisFocused = focused && index === activeIndex;
              const isHiddenByFocus = focused && index !== activeIndex;

              const x = isHiddenByFocus
                ? distance * spacing * 2.2
                : distance * spacing + (dragOffset ? dragOffset * 0.6 : 0);
              const scale = isThisFocused ? 1.5 : role === "active" ? 1 : role === "near" ? 0.85 : 0.7;
              const opacity = isHiddenByFocus ? 0 : role === "active" ? 1 : role === "near" ? 0.6 : 0.35;
              const blur = isThisFocused ? 0 : role === "active" ? 0 : role === "near" ? 1 : 2;
              const cover = p.images[0];

              return (
                <motion.div
                  key={p.id}
                  role="button"
                  aria-label={role === "active" ? `View details for ${p.title}` : `Show ${p.title}`}
                  tabIndex={isHiddenByFocus ? -1 : 0}
                  onClick={() => handleFigureClick(index)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleFigureClick(index);
                    }
                  }}
                  className={`absolute left-1/2 top-0 h-full w-[280px] -translate-x-1/2 overflow-hidden rounded-lg bg-dasom-plum ${
                    isThisFocused ? "cursor-default" : "cursor-pointer"
                  } ${isFar && !focused ? "max-md:hidden" : ""}`}
                  style={{ zIndex: isThisFocused ? 20 : 10 - Math.abs(distance) }}
                  animate={{ x, scale, opacity, filter: `blur(${blur}px)` }}
                  transition={prefersReducedMotion ? { duration: 0.2 } : SPRING}
                >
                  {cover ? (
                    <Image
                      src={cover.path}
                      alt={p.title}
                      fill
                      sizes="(min-width: 768px) 420px, 280px"
                      className="object-cover"
                      priority={index === 0}
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-dasom-cream/30">No image</div>
                  )}

                  {role === "active" && !focused && (
                    <span className="absolute left-3 top-3 flex items-center gap-1 rounded-r-sm bg-verified px-2 py-0.5 text-xs font-semibold text-white">
                      <BadgeCheck size={11} /> Verified
                    </span>
                  )}

                  {isThisFocused &&
                    specs.map((spec, i) => {
                      const pos = HOTSPOT_POSITIONS[i];
                      if (!pos) return null;
                      const isOpen = activeHotspot === i;
                      return (
                        <div
                          key={spec.key}
                          className="absolute -translate-x-1/2 -translate-y-1/2"
                          style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                        >
                          <button
                            type="button"
                            aria-label={`${spec.key}: ${spec.value}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveHotspot(isOpen ? null : i);
                            }}
                            className="relative flex h-11 w-11 items-center justify-center rounded-full"
                          >
                            <span className="relative block h-6 w-6">
                              <motion.span
                                className="absolute inset-0 rounded-full border border-dasom-blush"
                                animate={
                                  prefersReducedMotion ? undefined : { scale: [1, 1.8], opacity: [0.7, 0] }
                                }
                                transition={
                                  prefersReducedMotion
                                    ? undefined
                                    : { duration: 1.8, repeat: Infinity, ease: "easeOut" }
                                }
                              />
                              <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dasom-blush bg-dasom-cream" />
                            </span>
                          </button>

                          {isOpen && (
                            <div className="pointer-events-none absolute left-1/2 top-full z-20 mt-2 w-max max-w-[180px] -translate-x-1/2 rounded-md border border-dasom-cream/10 bg-dasom-plum px-3 py-2 text-left shadow-lg">
                              <p className="text-xs uppercase tracking-wide text-dasom-cream/50">{spec.key}</p>
                              <p className="mt-0.5 text-xs font-medium text-dasom-cream">{spec.value}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}

                  {isThisFocused && (
                    <button
                      type="button"
                      aria-label="Close focus view"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFocused(false);
                        setActiveHotspot(null);
                      }}
                      className="group absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/40 text-white backdrop-blur-sm hover:bg-black/60"
                    >
                      <X size={18} />
                      <IconTooltip label="Close focus view" />
                    </button>
                  )}
                </motion.div>
              );
            })}
          </motion.div>

          {!focused && products.length > 1 && (
            <div className="mt-5 flex items-center gap-4">
              <button
                type="button"
                aria-label="Previous"
                onClick={() => goTo(activeIndex - 1)}
                disabled={activeIndex === 0}
                className="group relative flex h-11 w-11 items-center justify-center rounded-full border border-dasom-cream/20 text-dasom-cream transition hover:border-dasom-cream disabled:opacity-30"
              >
                <ChevronLeft size={18} />
                <IconTooltip label="Previous product" />
              </button>
              {products.length > 12 ? (
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-dasom-cream/15">
                    <motion.div
                      className="h-full rounded-full bg-dasom-blush-dark"
                      initial={false}
                      animate={{ width: `${((activeIndex + 1) / products.length) * 100}%` }}
                      transition={{ duration: prefersReducedMotion ? 0.1 : 0.4, ease: EASE }}
                    />
                  </div>
                  <span className="shrink-0 text-xs font-medium tabular-nums text-dasom-cream/50">
                    {activeIndex + 1} / {products.length}
                  </span>
                </div>
              ) : (
                <div className="flex gap-2">
                  {products.map((p, index) => (
                    <button
                      key={p.id}
                      type="button"
                      aria-label={`Go to ${p.title}`}
                      onClick={() => goTo(index)}
                      className="h-1 w-10 overflow-hidden rounded-full bg-dasom-cream/15"
                    >
                      <motion.span
                        className="block h-full bg-dasom-blush-dark"
                        initial={false}
                        animate={{ width: index === activeIndex ? "100%" : "0%" }}
                        transition={{ duration: prefersReducedMotion ? 0.1 : 0.4, ease: EASE }}
                      />
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                aria-label="Next"
                onClick={() => goTo(activeIndex + 1)}
                disabled={activeIndex === products.length - 1}
                className="group relative flex h-11 w-11 items-center justify-center rounded-full border border-dasom-cream/20 text-dasom-cream transition hover:border-dasom-cream disabled:opacity-30"
              >
                <ChevronRight size={18} />
                <IconTooltip label="Next product" />
              </button>
            </div>
          )}
        </div>

        <div key={active.id} className="fade-in flex flex-col rounded-lg border border-dasom-cream/10 bg-[#4f3440] p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-dasom-cream/50">
            {focused ? "Selected" : "In Focus"}
          </p>
          <h3 className="mt-2 font-heading text-lg font-bold leading-snug text-dasom-cream">{active.title}</h3>

          <FocusPanelBody product={active} />

          {!showAll && (
            <button
              type="button"
              onClick={() => selectShowAll(true)}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#533844] px-4 py-2.5 text-sm font-medium text-dasom-cream/80 transition hover:bg-[#5c434e] hover:text-dasom-cream"
            >
              <LayoutGrid size={14} /> See All {categoryName} Products
            </button>
          )}
        </div>
      </div>

      {showAll && (
        <div className="fade-in">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-dasom-blush">Danida Industries</p>
              <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-dasom-cream sm:text-3xl">
                {categoryName}
              </h1>
              {categoryDescription && <p className="mt-2 text-dasom-cream/60">{categoryDescription}</p>}
            </div>
            {!selectedTag && (
              <button
                type="button"
                onClick={() => selectShowAll(false)}
                className="flex shrink-0 items-center gap-1.5 rounded-full border border-dasom-cream/20 px-3 py-2 text-sm font-medium text-dasom-cream/80 transition hover:bg-dasom-cream/10 hover:text-dasom-cream"
              >
                <GalleryHorizontal size={14} /> Back to carousel
              </button>
            )}
          </div>

          {availableTags.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-2">
              <Link
                href={`/industries/${categorySlug}`}
                className={`rounded-full px-3 py-1 text-sm font-medium ${
                  !selectedTag
                    ? "bg-dasom-blush-dark text-dasom-plum"
                    : "border border-dasom-cream/20 text-dasom-cream/70 hover:bg-dasom-cream/10"
                }`}
              >
                All
              </Link>
              {availableTags.map((t) => (
                <Link
                  key={t}
                  href={`/industries/${categorySlug}?tag=${encodeURIComponent(t)}`}
                  className={`rounded-full px-3 py-1 text-sm font-medium ${
                    selectedTag === t
                      ? "bg-dasom-blush-dark text-dasom-plum"
                      : "border border-dasom-cream/20 text-dasom-cream/70 hover:bg-dasom-cream/10"
                  }`}
                >
                  {t}
                </Link>
              ))}
            </div>
          )}

          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-dasom-cream/50">
            All {categoryName} Products
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <ShowcaseCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
