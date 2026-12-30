"use client";

import { useEffect, useRef, useState } from "react";

export function ConfirmSubmitButton({
  label,
  verb,
  entityLabel,
  className,
  confirmClassName,
}: {
  label: string;
  verb: string;
  entityLabel: string;
  className: string;
  confirmClassName?: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className={className}>
        {label}
      </button>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-2 text-xs"
      onKeyDown={(e) => {
        if (e.key === "Escape") setConfirming(false);
      }}
    >
      <span className="text-gray-500">
        {verb} &ldquo;{entityLabel}&rdquo;?
      </span>
      <button type="submit" className={confirmClassName ?? "font-semibold text-red-600 hover:underline"}>
        {verb}
      </button>
      <button
        ref={cancelRef}
        type="button"
        onClick={() => setConfirming(false)}
        className="text-gray-500 hover:underline"
      >
        Cancel
      </button>
    </span>
  );
}
