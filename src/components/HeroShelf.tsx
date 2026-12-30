import Link from "next/link";
import Image from "next/image";
import { Package, type LucideIcon } from "lucide-react";

type ShelfCategory = {
  id: string;
  slug: string;
  name: string;
  imagePath: string | null;
};

type Feature = { icon: LucideIcon; label: string };

export function HeroShelf({
  categories,
  features,
}: {
  categories: ShelfCategory[];
  features: Feature[];
}) {
  return (
    <section className="bg-dasom-cream">
      <div className="mx-auto max-w-6xl px-4 py-10 text-center sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-dasom-blush-dark">
          Danida International Trade
        </p>
        <h1 className="mt-3 font-heading text-3xl font-semibold italic tracking-tight text-dasom-plum sm:text-5xl">
          We source it in China. You receive it anywhere.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm text-dasom-espresso/80 sm:text-base">
          Vehicles, furniture, construction materials, machinery and clothing — sourced from
          verified factories and shipped straight to your door.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href="/inquiry"
            className="rounded-full bg-dasom-plum px-7 py-2.5 text-sm font-semibold text-dasom-cream shadow-md transition hover:bg-dasom-espresso"
          >
            Request a Quotation
          </Link>
        </div>

        <div className="mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-5 text-xs text-dasom-espresso/70 sm:mt-8 sm:grid-cols-4 sm:text-sm">
          {features.map((f) => (
            <div key={f.label} className="flex flex-col items-center gap-1.5">
              <f.icon size={18} className="text-dasom-blush-dark" />
              <span>{f.label}</span>
            </div>
          ))}
        </div>

        {categories.length > 0 && (
          <div className="mt-12 flex flex-wrap items-end justify-center gap-4 sm:gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/industries/${cat.slug}`}
                className="group flex w-24 flex-col items-center gap-2 sm:w-32"
              >
                <span className="relative block aspect-3/4 w-full overflow-hidden rounded-t-full border border-dasom-hairline bg-dasom-cream-deep shadow-sm transition group-hover:-translate-y-1 group-hover:shadow-md">
                  {cat.imagePath ? (
                    <Image
                      src={cat.imagePath}
                      alt={cat.name}
                      fill
                      sizes="(min-width: 640px) 128px, 96px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center text-dasom-plum/30">
                      <Package size={20} strokeWidth={1.5} />
                    </span>
                  )}
                </span>
                <span className="text-xs font-medium text-dasom-plum sm:text-sm">{cat.name}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
