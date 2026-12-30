import type { ReactNode } from "react";

/**
 * Hand-built line-art garage bay (no reference asset exists for this feature) —
 * children render between the back and front SVG layers so parked-car thumbnails
 * look like they're sitting inside the bay, behind the roll-up door frame.
 */
export function GarageBayIllustration({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto aspect-4/3 w-full max-w-[260px]">
      <svg viewBox="0 0 200 150" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <rect x="20" y="24" width="160" height="104" style={{ fill: "var(--dasom-plum)", opacity: 0.15 }} />
        <path d="M20 24 L100 2 L180 24" fill="none" style={{ stroke: "var(--dasom-cream)" }} strokeWidth="3" />
        <path
          d="M28 128 L172 128"
          style={{ stroke: "var(--dasom-cream)", opacity: 0.25 }}
          strokeWidth="2"
        />
        <path
          d="M40 128 L70 96 M90 128 L110 96 M140 128 L160 96"
          style={{ stroke: "var(--dasom-cream)", opacity: 0.15 }}
          strokeWidth="1.5"
          fill="none"
        />
      </svg>

      <div className="absolute inset-x-[16%] top-[30%] bottom-[14%] flex flex-wrap content-end items-end justify-center gap-1 overflow-hidden">
        {children}
      </div>

      <svg
        viewBox="0 0 200 150"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <rect
          x="20"
          y="24"
          width="160"
          height="104"
          fill="none"
          style={{ stroke: "var(--dasom-cream)" }}
          strokeWidth="3"
        />
        <path
          d="M28 36 L172 36 M28 46 L172 46 M28 56 L172 56"
          style={{ stroke: "var(--dasom-cream)", opacity: 0.6 }}
          strokeWidth="2"
          fill="none"
        />
      </svg>
    </div>
  );
}
