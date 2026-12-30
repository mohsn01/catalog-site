import { Phone, Mail, MessageCircle } from "lucide-react";
import Link from "next/link";
import { siteConfig, whatsappLink } from "@/lib/site-config";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">Contact Us</h1>
      <p className="mt-1 text-gray-500">We&apos;d love to hear from you.</p>

      <div className="mt-6 space-y-3 rounded-xl border border-black/10 bg-white p-6">
        <a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 text-gray-700 hover:text-accent-dark">
          <Phone size={18} /> {siteConfig.phone}
        </a>
        <a href={`mailto:${siteConfig.email}`} className="flex items-center gap-3 text-gray-700 hover:text-accent-dark">
          <Mail size={18} /> {siteConfig.email}
        </a>
        <a
          href={whatsappLink("Hi, I have a question.")}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 text-gray-700 hover:text-accent-dark"
        >
          <MessageCircle size={18} /> Chat on WhatsApp
        </a>
      </div>

      <p className="mt-6 text-sm text-gray-600">
        Have a specific product in mind?{" "}
        <Link href="/inquiry" className="text-accent-dark hover:underline">
          Send us an inquiry
        </Link>{" "}
        instead and we&apos;ll follow up with a quote.
      </p>
    </div>
  );
}
