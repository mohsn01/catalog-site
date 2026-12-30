import type { ReactNode } from "react";

/**
 * Hand-built line-art basket (no reference asset exists for this feature) —
 * children render between the back and front SVG layers so dropped thumbnails
 * look like they're sitting inside the basket, behind the front wire mesh.
 */
export function WireBasketIllustration({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto aspect-4/3 w-full max-w-[260px]">
      <svg viewBox="0 0 200 150" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <ellipse cx="100" cy="128" rx="58" ry="10" style={{ fill: "var(--dasom-plum)", opacity: 0.08 }} />
        <path
          d="M46 60 L60 128 L140 128 L154 60 Z"
          style={{ fill: "var(--dasom-blush)", opacity: 0.35 }}
        />
        <path
          d="M52 62 L64 122 M76 62 L82 124 M100 62 L100 126 M124 62 L118 124 M148 62 L136 122"
          style={{ stroke: "var(--dasom-blush-dark)", opacity: 0.5 }}
          strokeWidth="1.5"
          fill="none"
        />
      </svg>

      <div className="absolute inset-x-[18%] top-[20%] bottom-[22%] flex flex-wrap content-end items-end justify-center gap-1 overflow-hidden">
        {children}
      </div>

      <svg
        viewBox="0 0 200 150"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M70 18 Q100 -8 130 18"
          fill="none"
          style={{ stroke: "var(--dasom-plum)" }}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M46 60 L60 128 L140 128 L154 60 Z"
          fill="none"
          style={{ stroke: "var(--dasom-plum)" }}
          strokeWidth="3"
        />
        <ellipse cx="100" cy="60" rx="54" ry="9" fill="none" style={{ stroke: "var(--dasom-plum)" }} strokeWidth="3" />
        <path
          d="M52 70 L148 70 M50 86 L150 86 M62 104 L138 104"
          style={{ stroke: "var(--dasom-blush-dark)" }}
          strokeWidth="1.5"
          fill="none"
        />
      </svg>
    </div>
  );
}
