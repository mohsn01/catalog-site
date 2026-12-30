import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/slugify";
import { QuoteStatusBadge } from "@/components/QuoteStatusBadge";

export default async function AdminQuotesPage() {
  const requests = await prisma.quoteRequest.findMany({
    orderBy: { createdAt: "desc" },
    include: { product: true, category: true, user: true },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Inquiries</h1>

      <div className="mt-6 overflow-hidden rounded-xl border border-black/10 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Product / Category</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Quoted Price</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r.id} className="border-t border-black/5">
                <td className="px-4 py-3">
                  <p className="flex items-center gap-1.5 font-medium text-gray-900">
                    {r.user ? r.user.name : r.guestName || "Anonymous"}
                    {!r.user && (
                      <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                        Guest
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-gray-500">
                    {r.user ? r.user.email : [r.guestEmail, r.guestWhatsapp].filter(Boolean).join(" · ") || "—"}
                  </p>
                </td>
                <td className="px-4 py-3 text-gray-700">
                  {r.product ? r.product.title : `General inquiry${r.category ? ` — ${r.category.name}` : ""}`}
                </td>
                <td className="px-4 py-3 text-gray-600">{r.quantity}</td>
                <td className="px-4 py-3">
                  <QuoteStatusBadge status={r.status} />
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {r.quotedPrice !== null ? formatPrice(r.quotedPrice) : "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/quotes/${r.id}`} className="text-brand hover:underline">
                    View
                  </Link>
                </td>
              </tr>
            ))}
            {requests.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  No inquiries yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
