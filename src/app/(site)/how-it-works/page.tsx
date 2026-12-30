import Link from "next/link";
import { FileText, Search, ShieldCheck, Ship } from "lucide-react";

const STEPS = [
  {
    icon: FileText,
    title: "Send Your Requirements",
    desc: "Tell us what you need (products, quantity, specifications).",
  },
  {
    icon: Search,
    title: "Product Sourcing",
    desc: "We find reliable suppliers and get you the best options.",
  },
  {
    icon: ShieldCheck,
    title: "Quality Check",
    desc: "We verify product quality before shipment.",
  },
  {
    icon: Ship,
    title: "Shipping & Delivery",
    desc: "We arrange export and delivery to your country.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">How We Work</h1>
      <p className="mt-1 text-gray-500">A simple and reliable sourcing process.</p>

      <ol className="mt-8 space-y-6">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-accent-dark">
                <step.icon size={20} />
              </div>
              {i < STEPS.length - 1 && <div className="mt-1 h-full w-px flex-1 bg-gray-200" />}
            </div>
            <div className="pb-2">
              <p className="font-semibold text-brand-dark">
                {i + 1}. {step.title}
              </p>
              <p className="mt-1 text-sm text-gray-600">{step.desc}</p>
            </div>
          </li>
        ))}
      </ol>

      <Link
        href="/inquiry"
        className="mt-4 inline-block rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-dark"
      >
        Request a Quotation &rarr;
      </Link>
    </div>
  );
}
