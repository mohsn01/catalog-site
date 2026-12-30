import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Truck, Globe2, Headphones, BadgeCheck, Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/lib/site-config";
import { ShowcaseCard } from "@/components/ShowcaseCard";
import { HeroShelf } from "@/components/HeroShelf";

const FEATURES = [
  { icon: ShieldCheck, label: "Verified Suppliers" },
  { icon: Truck, label: "Export Worldwide" },
  { icon: Globe2, label: "Quality Control" },
  { icon: Headphones, label: "Professional Support" },
];

const WHY_US = [
  { title: "Wide Product Range", desc: "Multiple categories, one partner" },
  { title: "Reliable Quality", desc: "Verified suppliers & quality control" },
  { title: "Global Delivery", desc: "To Africa, Europe, Middle East & more" },
  { title: "Dedicated Support", desc: "Fast response & tailoring service" },
];

export default async function HomePage() {
  const [categories, productCount, featuredProducts] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { products: { where: { published: true } } } } },
    }),
    prisma.product.count({ where: { published: true } }),
    prisma.product.findMany({
      where: { published: true, featured: true },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        images: { take: 1, orderBy: { sortOrder: "asc" } },
        _count: { select: { likes: true, comments: true } },
      },
    }),
  ]);

  const stats = [
    { value: `${categories.length}`, label: "Industries covered" },
    { value: `${productCount}+`, label: "Products listed" },
    { value: "Worldwide", label: "Export & shipping" },
    { value: "WhatsApp", label: "Direct support" },
  ];

  return (
    <div className="dasom bg-dasom-cream">
      <HeroShelf categories={categories} features={FEATURES} />

      <section className="border-b border-dasom-hairline bg-dasom-plum">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-dasom-cream/15 px-4 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="px-2 py-2 text-center sm:py-3">
              <p className="text-base font-bold text-dasom-blush sm:text-lg">{s.value}</p>
              <p className="mt-0.5 text-xs text-dasom-cream/60 sm:text-xs">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold text-dasom-plum sm:text-xl">
            Explore Our Main Categories
          </h2>
          <div className="h-0.5 flex-1 ml-4 bg-linear-to-r from-dasom-blush-dark/50 to-transparent" />
        </div>
        {categories.length === 0 ? (
          <p className="text-center text-dasom-espresso/60">No categories have been added yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/industries/${cat.slug}`}
                className="group overflow-hidden rounded-md border border-dasom-hairline bg-dasom-cream-deep shadow-sm transition hover:border-dasom-blush-dark/60 hover:shadow-md"
              >
                <div className="relative h-24 w-full overflow-hidden bg-linear-to-br from-dasom-cream to-dasom-cream-deep">
                  {cat.imagePath ? (
                    <Image
                      src={cat.imagePath}
                      alt={cat.name}
                      fill
                      sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-dasom-plum/20">
                      <Package size={22} strokeWidth={1.5} />
                    </div>
                  )}
                  {cat._count.products === 0 && (
                    <span className="absolute right-1.5 top-1.5 rounded-full bg-dasom-cream/90 px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-dasom-espresso/60 shadow-sm">
                      Coming Soon
                    </span>
                  )}
                </div>
                <div className="border-t border-dasom-hairline p-2.5">
                  <h3 className="truncate text-sm font-semibold text-dasom-plum group-hover:text-dasom-blush-dark">
                    {cat.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-dasom-espresso/60">
                    {cat._count.products === 0
                      ? "New arrivals soon"
                      : `${cat._count.products} product${cat._count.products === 1 ? "" : "s"}`}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {featuredProducts.length > 0 && (
        <section className="bg-dasom-plum py-10">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-dasom-cream sm:text-xl">
                Featured Products
              </h2>
              <Link
                href="/offers"
                className="shrink-0 text-sm font-medium text-dasom-blush hover:text-dasom-blush-dark"
              >
                View All &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {featuredProducts.map((p) => (
                <ShowcaseCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-dasom-cream-deep py-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-6 flex items-center gap-2">
            <BadgeCheck size={20} className="text-dasom-plum" />
            <h2 className="font-heading text-lg font-semibold text-dasom-plum sm:text-xl">
              Why Choose {siteConfig.shortName}?
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_US.map((item) => (
              <div key={item.title} className="border-l-2 border-dasom-blush-dark pl-3">
                <p className="text-sm font-semibold text-dasom-plum">{item.title}</p>
                <p className="mt-1 text-xs text-dasom-espresso/70">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-10 pt-2">
        <div className="flex flex-col items-center justify-between gap-4 rounded-md border border-dasom-hairline bg-dasom-cream-deep p-5 sm:flex-row">
          <div>
            <p className="text-sm font-semibold text-dasom-plum">Looking for Something Specific?</p>
            <p className="mt-1 text-xs text-dasom-espresso/70">
              Send us your requirements, product photos or specifications — we will source it for you
              in China.
            </p>
          </div>
          <Link
            href="/inquiry"
            className="shrink-0 rounded-full bg-dasom-plum px-5 py-2.5 text-sm font-semibold text-dasom-cream hover:bg-dasom-espresso"
          >
            Send Inquiry Now &rarr;
          </Link>
        </div>
      </section>
    </div>
  );
}
