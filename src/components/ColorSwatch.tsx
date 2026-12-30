import { colorToHex, splitColorway } from "@/lib/colorSwatches";

export function ColorSwatch({ color, className = "" }: { color: string; className?: string }) {
  const parts = splitColorway(color);

  return (
    <span className={`inline-flex shrink-0 -space-x-1 ${className}`} aria-hidden="true">
      {parts.map((part, i) => {
        const hex = colorToHex(part);
        return (
          <span
            key={`${part}-${i}`}
            className="h-3.5 w-3.5 rounded-full border border-white/40"
            style={{ backgroundColor: hex ?? "#888888", zIndex: parts.length - i }}
          />
        );
      })}
    </span>
  );
}
