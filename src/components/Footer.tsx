import Link from "next/link";
import { Phone, Mail, FileCheck, Ship, ShieldCheck, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { siteConfig, whatsappLink } from "@/lib/site-config";

const TRUST_ITEMS = [
  { icon: FileCheck, label: "Export Documentation" },
  { icon: Ship, label: "Worldwide Shipping" },
  { icon: ShieldCheck, label: "Quality Checked" },
  { icon: MessageCircle, label: "WhatsApp Support" },
];

export async function Footer() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <footer className="mt-auto bg-brand-dark text-white/80">
      <div className="border-b border-white/10">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-4 py-4 sm:grid-cols-4">
          {TRUST_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center gap-2 text-xs text-white/80">
              <item.icon size={16} className="shrink-0 text-accent" />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-8 text-sm sm:grid-cols-4">
        <div className="col-span-2 sm:col-span-1">
          <p className="text-base font-bold text-white">{siteConfig.name}</p>
          <p className="mt-1.5 text-xs text-white/60">{siteConfig.tagline}</p>
          <div className="mt-3 space-y-1 text-xs">
            <a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-white">
              <Phone size={13} /> {siteConfig.phone}
            </a>
            <a href={`mailto:${siteConfig.email}`} className="flex items-center gap-2 hover:text-white">
              <Mail size={13} /> {siteConfig.email}
            </a>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-white"
            >
              <MessageCircle size={13} /> Chat on WhatsApp
            </a>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-white">Categories</p>
          <ul className="mt-2.5 space-y-1.5 text-xs">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/industries/${c.slug}`} className="hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-white">Company</p>
          <ul className="mt-2.5 space-y-1.5 text-xs">
            <li>
              <Link href="/about" className="hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/how-it-works" className="hover:text-white">
                How It Works
              </Link>
            </li>
            <li>
              <Link href="/shipping" className="hover:text-white">
                Shipping &amp; Delivery
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-white">Support</p>
          <ul className="mt-2.5 space-y-1.5 text-xs">
            <li>
              <Link href="/faq" className="hover:text-white">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/inquiry" className="hover:text-white">
                Send an Inquiry
              </Link>
            </li>
            <li>
              <Link href="/saved" className="hover:text-white">
                Saved Products
              </Link>
            </li>
            <li>
              <Link href="/account" className="hover:text-white">
                My Account
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-3 text-center text-xs text-white/50">
        © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
      </div>
    </footer>
  );
}
