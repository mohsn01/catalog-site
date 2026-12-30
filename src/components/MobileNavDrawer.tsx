"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { IconTooltip } from "@/components/IconTooltip";
import { HeaderSearchForm } from "@/components/HeaderSearchForm";

type Category = { id: string; slug: string; name: string };

export function MobileNavDrawer({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    const focusable = panel?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusable?.[0]?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab" || !focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="group relative flex h-11 w-11 items-center justify-center text-gray-700 md:hidden"
      >
        <Menu size={22} />
        <IconTooltip label="Open menu" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Site menu">
          <div
            className="absolute inset-0 bg-black/40 opacity-100 transition-opacity duration-200"
            onClick={close}
          />
          <div
            ref={panelRef}
            className="absolute inset-y-0 right-0 flex w-[min(320px,85vw)] translate-x-0 flex-col overflow-y-auto bg-white opacity-100 shadow-xl transition-all duration-200"
          >
            <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
              <span className="text-sm font-semibold text-gray-900">Menu</span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={close}
                className="group relative flex h-11 w-11 items-center justify-center text-gray-500 hover:text-gray-900"
              >
                <X size={20} />
                <IconTooltip label="Close menu" />
              </button>
            </div>

            <Suspense fallback={<div className="h-[52px] border-b border-black/10" />}>
              <HeaderSearchForm
                id="mobile-search"
                formClassName="flex items-center gap-2 border-b border-black/10 px-4 py-3"
                inputClassName="min-w-0 flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
                buttonClassName="group relative flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-gray-50 text-gray-600 hover:bg-gray-100"
                iconSize={18}
              />
            </Suspense>

            <nav className="flex flex-col py-2 text-sm font-medium text-gray-700">
              <Link href="/" onClick={close} className="px-4 py-3 hover:bg-gray-50 hover:text-accent-dark">
                Home
              </Link>
              <Link href="/shop" onClick={close} className="px-4 py-3 hover:bg-gray-50 hover:text-accent-dark">
                Shop
              </Link>
              <Link href="/cars" onClick={close} className="px-4 py-3 hover:bg-gray-50 hover:text-accent-dark">
                Cars
              </Link>
              <Link href="/about" onClick={close} className="px-4 py-3 hover:bg-gray-50 hover:text-accent-dark">
                About Us
              </Link>
              <Link href="/offers" onClick={close} className="px-4 py-3 hover:bg-gray-50 hover:text-accent-dark">
                Offers
              </Link>
              <Link href="/contact" onClick={close} className="px-4 py-3 hover:bg-gray-50 hover:text-accent-dark">
                Contact Us
              </Link>

              <p className="mt-2 border-t border-black/5 px-4 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
                Products
              </p>
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/industries/${c.slug}`}
                  onClick={close}
                  className="px-4 py-2.5 hover:bg-gray-50 hover:text-accent-dark"
                >
                  {c.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
