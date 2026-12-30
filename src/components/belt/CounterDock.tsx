"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatPrice } from "@/lib/slugify";
import { WireBasketIllustration } from "./WireBasketIllustration";
import { GarageBayIllustration } from "./GarageBayIllustration";
import type { BeltProduct } from "./types";

type CartLine = {
  id: string;
  quantity: number;
  product: { title: string; images: { path: string }[] };
};

type Props =
  | {
      variant: "shop";
      dockRef: React.RefObject<HTMLDivElement | null>;
      items: CartLine[];
      subtotal: number;
      toastMessage: string | null;
    }
  | {
      variant: "cars";
      dockRef: React.RefObject<HTMLDivElement | null>;
      garage: BeltProduct[];
      toastMessage: string | null;
      onViewGarage: () => void;
    };

export function CounterDock(props: Props) {
  const isShop = props.variant === "shop";

  return (
    <div className="dasom border-t border-dasom-hairline bg-dasom-cream">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 sm:grid-cols-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-dasom-blush-dark">
            {isShop ? "01 / THE COUNTER" : "01 / THE SHOWROOM"}
          </p>
          <h2 className="mt-2 font-heading text-xl font-bold text-dasom-plum">
            {isShop ? "Make it your ritual." : "Build your garage."}
          </h2>
          <p className="mt-1 text-sm text-dasom-espresso/70">
            {isShop
              ? "Watch the belt. Click for details or drag to your basket."
              : "Browse the belt. Click for specs or drag to park in your garage."}
          </p>
        </div>

        <div className="relative flex flex-col items-center">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-dasom-blush-dark">
            {isShop ? "02 / YOUR PICKS" : "02 / YOUR GARAGE"}
          </p>
          <div ref={props.dockRef} className="w-full">
            {isShop ? (
              <WireBasketIllustration>
                {props.items.map((item) => (
                  <div
                    key={item.id}
                    className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-dasom-cream/60 bg-dasom-cream shadow"
                  >
                    {item.product.images[0] && (
                      <Image
                        src={item.product.images[0].path}
                        alt={item.product.title}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    )}
                  </div>
                ))}
              </WireBasketIllustration>
            ) : (
              <GarageBayIllustration>
                {props.garage.map((car) => (
                  <div
                    key={car.id}
                    className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md border border-dasom-cream/60 bg-dasom-cream shadow"
                  >
                    {car.images[0] && (
                      <Image src={car.images[0].path} alt={car.title} fill sizes="56px" className="object-cover" />
                    )}
                  </div>
                ))}
              </GarageBayIllustration>
            )}
          </div>
          {props.toastMessage && (
            <div className="absolute bottom-2 rounded-full bg-dasom-espresso px-3 py-1 text-xs font-medium text-dasom-cream shadow-lg">
              {props.toastMessage}
            </div>
          )}
        </div>

        {isShop ? (
          <div className="flex flex-col justify-between rounded-xl border border-dasom-hairline bg-linear-to-b from-dasom-espresso to-dasom-plum p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-dasom-blush">03 / THE TILL</p>
            <div className="mt-3">
              <span className="block text-xs uppercase tracking-wide text-dasom-cream/50">Order Total</span>
              <span className="block text-2xl font-bold tabular-nums text-dasom-cream">
                {formatPrice(props.subtotal)}
              </span>
            </div>
            <Link
              href="/cart"
              className="mt-4 flex items-center justify-center gap-1.5 rounded-full bg-dasom-blush-dark px-4 py-2.5 text-sm font-semibold text-dasom-plum hover:bg-dasom-blush"
            >
              Checkout <ArrowUpRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="flex flex-col justify-between rounded-xl border border-dasom-hairline bg-linear-to-b from-dasom-espresso to-dasom-plum p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-dasom-blush">03 / GARAGE LIST</p>
            <div className="mt-3">
              <span className="block text-xs uppercase tracking-wide text-dasom-cream/50">Vehicles Parked</span>
              <span className="block text-2xl font-bold tabular-nums text-dasom-cream">
                {String(props.garage.length).padStart(2, "0")}
              </span>
            </div>
            <button
              type="button"
              onClick={props.onViewGarage}
              disabled={props.garage.length === 0}
              className="mt-4 flex items-center justify-center gap-1.5 rounded-full bg-dasom-blush-dark px-4 py-2.5 text-sm font-semibold text-dasom-plum hover:bg-dasom-blush disabled:cursor-not-allowed disabled:opacity-40"
            >
              View Garage <ArrowUpRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
