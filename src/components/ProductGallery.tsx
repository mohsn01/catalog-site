"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, Expand } from "lucide-react";

type GalleryImage = { id: string; path: string; label: string };

const SLIDE_DURATION_MS = 3500;

export function ProductGallery({ images, title }: { images: GalleryImage[]; title: string }) {
  const labels = useMemo(() => {
    const unique = Array.from(new Set(images.map((i) => i.label)));
    return unique.length > 0 ? unique : ["General"];
  }, [images]);

  const [activeLabel, setActiveLabel] = useState(labels[0]);
  const filtered = useMemo(() => images.filter((i) => i.label === activeLabel), [images, activeLabel]);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const goPrev = useCallback(() => {
    setIndex((i) => (i - 1 + filtered.length) % filtered.length);
  }, [filtered.length]);

  const goNext = useCallback(() => {
    setIndex((i) => (i + 1) % filtered.length);
  }, [filtered.length]);

  // Reset to the first slide whenever the label tab changes (adjusting state during
  // render, per React's guidance, instead of a separate effect).
  const [renderedLabel, setRenderedLabel] = useState(activeLabel);
  if (renderedLabel !== activeLabel) {
    setRenderedLabel(activeLabel);
    setIndex(0);
  }

  const current = filtered[index] ?? images[0];

  // Re-scheduled every time the slide changes, so manual clicks reset the countdown too.
  useEffect(() => {
    if (paused || lightboxOpen || filtered.length <= 1) return;
    const timer = setTimeout(() => {
      setIndex((i) => (i + 1) % filtered.length);
    }, SLIDE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [index, filtered.length, paused, lightboxOpen]);

  // Arrow keys and Escape while the lightbox is open.
  useEffect(() => {
    if (!lightboxOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
      else if (e.key === "Escape") setLightboxOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, goPrev, goNext]);

  if (images.length === 0) {
    return (
      <div className="flex h-80 items-center justify-center rounded-xl bg-gray-100 text-gray-300">
        No images yet
      </div>
    );
  }

  return (
    <div>
      {labels.length > 1 && (
        <div className="mb-3 flex gap-2">
          {labels.map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => setActiveLabel(label)}
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                activeLabel === label
                  ? "bg-dasom-plum text-dasom-cream"
                  : "bg-dasom-cream-deep text-dasom-espresso/70 hover:bg-dasom-blush/30"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <div
        className="relative h-80 w-full overflow-hidden rounded-2xl border border-dasom-hairline bg-dasom-cream-deep sm:h-96"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {filtered.length > 1 && (
          <div className="absolute inset-x-0 top-0 z-10 flex gap-1 p-2">
            {filtered.map((img, i) => (
              <button
                key={img.id}
                type="button"
                aria-label={`Go to photo ${i + 1}`}
                onClick={() => setIndex(i)}
                className="h-1 flex-1 overflow-hidden rounded-full bg-white/40"
              >
                <span
                  key={`${index}-${i}`}
                  className="block h-full origin-left bg-white"
                  style={
                    i < index
                      ? { transform: "scaleX(1)" }
                      : i > index
                        ? { transform: "scaleX(0)" }
                        : {
                            transform: "scaleX(0)",
                            animation: paused
                              ? undefined
                              : `slideProgress ${SLIDE_DURATION_MS}ms linear forwards`,
                          }
                  }
                />
              </button>
            ))}
          </div>
        )}

        {current && (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="absolute inset-0 cursor-zoom-in"
            aria-label="View full-size photo"
          >
            <Image
              key={current.id}
              src={current.path}
              alt={title}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover fade-in"
              priority
            />
          </button>
        )}

        {filtered.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              className="absolute left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white transition hover:bg-black/60"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              className="absolute right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white transition hover:bg-black/60"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        <button
          type="button"
          aria-label="View full-size photo"
          onClick={() => setLightboxOpen(true)}
          className="absolute bottom-2 right-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white transition hover:bg-black/60"
        >
          <Expand size={16} />
        </button>
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto rounded-xl border border-dasom-hairline bg-dasom-cream-deep p-2 pb-2">
        {filtered.map((img, i) => (
          <button
            key={img.id}
            type="button"
            onClick={() => setIndex(i)}
            className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
              index === i ? "border-dasom-blush-dark" : "border-transparent"
            }`}
          >
            <Image src={img.path} alt={title} fill sizes="80px" className="object-cover" />
          </button>
        ))}
      </div>

      {lightboxOpen && current && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            aria-label="Close"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <X size={22} />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:left-4"
              >
                <ChevronLeft size={26} />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:right-4"
              >
                <ChevronRight size={26} />
              </button>
            </>
          )}

          <div
            className="relative h-[80vh] w-[90vw] sm:w-[85vw]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              key={current.id}
              src={current.path}
              alt={title}
              fill
              sizes="90vw"
              className="object-contain"
              priority
            />
          </div>

          {filtered.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-sm text-white">
              {index + 1} / {filtered.length}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
