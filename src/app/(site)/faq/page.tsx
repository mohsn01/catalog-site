const FAQS = [
  {
    q: "How do I get a price?",
    a: "Browse a product and click \"Request a Quote\", or use \"Send an Inquiry\" for something you don't see listed. We'll review your requirements and reply with a price.",
  },
  {
    q: "What countries do you deliver to?",
    a: "We export worldwide, with particular experience shipping to Africa, Europe and the Middle East.",
  },
  {
    q: "Can I order a custom quantity or specification?",
    a: "Yes — tell us the quantity and any specifications in your inquiry message, and we'll quote accordingly.",
  },
  {
    q: "Do you check product quality before shipping?",
    a: "Yes, every order goes through a quality check before it ships. See \"How It Works\" for our full process.",
  },
  {
    q: "How do I track an inquiry I sent?",
    a: "Log in and open \"My Inquiries\" in your account to see its status and any reply from our team.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">Frequently Asked Questions</h1>

      <div className="mt-6 space-y-5">
        {FAQS.map((item) => (
          <div key={item.q} className="rounded-xl border border-black/10 bg-white p-5">
            <p className="font-semibold text-brand-dark">{item.q}</p>
            <p className="mt-1.5 text-sm text-gray-600">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
