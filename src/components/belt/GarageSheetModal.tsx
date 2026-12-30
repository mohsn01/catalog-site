"use client";

import { useEffect } from "react";
import Image from "next/image";
import { Printer, X } from "lucide-react";
import { parseSpecs } from "@/lib/specs";
import type { BeltProduct } from "./types";

export function GarageSheetModal({ garage, onClose }: { garage: BeltProduct[]; onClose: () => void }) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const allKeys = Array.from(
    new Set(garage.flatMap((car) => parseSpecs(car.specs).filter((s) => s.key !== "Color Options").map((s) => s.key))),
  );

  return (
    <div className="dasom fixed inset-0 z-50 flex items-center justify-center bg-dasom-espresso/50 p-4" onClick={onClose}>
      <div
        className="print-sheet max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-dasom-hairline bg-dasom-cream shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-dasom-hairline px-5 py-4 print:hidden">
          <p className="font-heading italic text-dasom-plum">Your garage</p>
          <button
            type="button"
            onClick={onClose}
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
          <p className="mt-1 text-center font-heading text-lg italic text-dasom-plum">Garage Spec Sheet</p>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr>
                  <th className="border-b border-dasom-hairline px-2 py-2 text-left text-xs uppercase tracking-wide text-dasom-espresso/50">
                    Vehicle
                  </th>
                  {allKeys.map((key) => (
                    <th
                      key={key}
                      className="border-b border-dasom-hairline px-2 py-2 text-left text-xs uppercase tracking-wide text-dasom-espresso/50"
                    >
                      {key}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {garage.map((car) => {
                  const specs = Object.fromEntries(parseSpecs(car.specs).map((s) => [s.key, s.value]));
                  return (
                    <tr key={car.id}>
                      <td className="flex items-center gap-2 border-b border-dasom-hairline px-2 py-2">
                        <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md bg-dasom-cream-deep">
                          {car.images[0] && (
                            <Image
                              src={car.images[0].path}
                              alt={car.title}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          )}
                        </div>
                        <span className="font-medium text-dasom-plum">{car.title}</span>
                      </td>
                      {allKeys.map((key) => (
                        <td key={key} className="border-b border-dasom-hairline px-2 py-2 text-dasom-espresso/80">
                          {specs[key] ?? "—"}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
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
            onClick={onClose}
            className="flex-1 rounded-full bg-dasom-plum px-4 py-2 text-sm font-medium text-dasom-cream hover:bg-dasom-espresso"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
