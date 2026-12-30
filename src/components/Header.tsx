import { Suspense } from "react";
import Link from "next/link";
import { Phone, Mail, MessageCircle, ShoppingCart, ChevronDown } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { logout } from "@/lib/actions/auth-actions";
import { siteConfig, whatsappLink } from "@/lib/site-config";
import { getCartCount } from "@/lib/cart";
import { IconTooltip } from "@/components/IconTooltip";
import { MobileNavDrawer } from "@/components/MobileNavDrawer";
import { HeaderSearchForm } from "@/components/HeaderSearchForm";

export async function Header() {
  const [categories, user] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    getCurrentUser(),
  ]);
  const cartCount = await getCartCount(user?.id ?? null);

  return (
    <header className="sticky top-0 z-30 bg-white">
      <div className="hidden bg-brand-dark text-xs text-white/90 sm:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5">
          <span>{siteConfig.tagline}</span>
          <div className="flex items-center gap-4">
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-white">
              <MessageCircle size={13} /> WhatsApp
            </a>
            <a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`} className="flex items-center gap-1 hover:text-white">
              <Phone size={13} /> {siteConfig.phone}
            </a>
            <a href={`mailto:${siteConfig.email}`} className="hidden items-center gap-1 hover:text-white lg:flex">
              <Mail size={13} /> {siteConfig.email}
            </a>
          </div>
        </div>
      </div>

      <div className="border-b border-black/10 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-1">
            <MobileNavDrawer categories={categories.map((c) => ({ id: c.id, slug: c.slug, name: c.name }))} />
            <Link href="/" className="flex flex-col leading-none">
              <span className="text-lg font-extrabold tracking-tight text-brand-dark">
                {siteConfig.name.split(" ")[0].toUpperCase()}
              </span>
              <span className="text-xs font-medium tracking-wide text-gray-500">
                {siteConfig.name.split(" ").slice(1).join(" ").toUpperCase()}
              </span>
            </Link>
          </div>

          <nav className="hidden flex-wrap items-center gap-5 text-sm font-medium text-gray-700 md:flex">
            <Link href="/" className="hover:text-accent-dark">
              Home
            </Link>
            <Link href="/shop" className="hover:text-accent-dark">
              Shop
            </Link>
            <Link href="/cars" className="hover:text-accent-dark">
              Cars
            </Link>

            <div className="group relative">
              <button type="button" className="flex items-center gap-1 hover:text-accent-dark">
                Products <ChevronDown size={14} />
              </button>
              <div className="invisible absolute left-0 top-full z-40 w-64 rounded-lg border border-black/10 bg-white py-2 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100">
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/industries/${c.slug}`}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-accent-dark"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>

            <Link href="/about" className="hover:text-accent-dark">
              About Us
            </Link>
            <Link href="/offers" className="hover:text-accent-dark">
              Offers
            </Link>
            <Link href="/contact" className="hover:text-accent-dark">
              Contact Us
            </Link>
          </nav>

          <div className="flex items-center gap-4 text-sm">
            <Suspense fallback={<div className="hidden h-11 w-40 lg:block xl:w-56" />}>
              <HeaderSearchForm
                id="header-search"
                formClassName="hidden items-center lg:flex"
                inputClassName="w-40 rounded-l-md border border-r-0 border-gray-300 px-3 py-1.5 text-sm xl:w-56"
                buttonClassName="group relative flex h-11 items-center justify-center rounded-r-md border border-gray-300 bg-gray-50 px-2.5 text-gray-600 hover:bg-gray-100"
                iconSize={16}
              />
            </Suspense>

            <Link
              href="/cart"
              aria-label="Cart"
              className="group relative flex h-11 w-11 items-center justify-center text-gray-600 hover:text-accent-dark"
            >
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold text-white">
                  {cartCount}
                </span>
              )}
              <IconTooltip label="View cart" />
            </Link>

            {user ? (
              <div className="flex items-center gap-2">
                <Link href="/account" className="hidden font-medium text-gray-700 hover:text-accent-dark sm:inline">
                  Hi, {user.name.split(" ")[0]}
                </Link>
                <form action={logout}>
                  <button className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
                    Log out
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="hidden font-medium text-gray-700 hover:text-accent-dark sm:inline">
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="rounded-md bg-accent px-3 py-1.5 font-medium text-white hover:bg-accent-dark"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
