import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/slugify";
import { parseAttachments } from "@/lib/specs";
import { QuoteStatusBadge } from "@/components/QuoteStatusBadge";
import { ColorSwatch } from "@/components/ColorSwatch";
import { ErrorBanner, SuccessBanner } from "@/components/Banner";
import { respondToQuote, markQuoteCompleted } from "@/lib/actions/quote-actions";

export default async function AdminQuoteDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const { id } = await params;
  const { error, saved } = await searchParams;

  const quote = await prisma.quoteRequest.findUnique({
    where: { id },
    include: { product: true, category: true, user: true, respondedBy: true },
  });
  if (!quote) notFound();

  const attachments = parseAttachments(quote.attachments);
  const defaultPrice = quote.product ? quote.product.price * quote.quantity : undefined;

  return (
    <div className="max-w-xl">
      <Link href="/admin/quotes" className="text-sm text-gray-500 hover:underline">
        &larr; Back to inquiries
      </Link>

      <div className="mt-3 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Inquiry</h1>
        <QuoteStatusBadge status={quote.status} />
      </div>

      <ErrorBanner message={error} />
      <SuccessBanner message={saved ? "Saved." : undefined} />

      <div className="mt-6 space-y-2 rounded-xl border border-black/10 bg-white p-5 text-sm">
        <p>
          <span className="text-gray-500">Customer:</span>{" "}
          {quote.user ? (
            <>
              <span className="font-medium text-gray-900">{quote.user.name}</span> ({quote.user.email})
            </>
          ) : (
            <>
              <span className="font-medium text-gray-900">{quote.guestName || "Anonymous"}</span>{" "}
              <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                Guest
              </span>{" "}
              ({[quote.guestEmail, quote.guestWhatsapp].filter(Boolean).join(" · ") || "no contact given"})
            </>
          )}
        </p>
        {quote.product ? (
          <>
            <p>
              <span className="text-gray-500">Product:</span>{" "}
              <Link href={`/product/${quote.product.slug}`} className="text-brand hover:underline">
                {quote.product.title}
              </Link>
            </p>
            <p>
              <span className="text-gray-500">Base price:</span> {formatPrice(quote.product.price)}
            </p>
            <p>
              <span className="text-gray-500">Quantity:</span> {quote.quantity}
            </p>
            {quote.variant && (
              <p className="flex items-center gap-1.5">
                <span className="text-gray-500">Color:</span>
                <ColorSwatch color={quote.variant} /> {quote.variant}
              </p>
            )}
          </>
        ) : (
          <>
            <p>
              <span className="text-gray-500">Category:</span>{" "}
              {quote.category ? quote.category.name : "General inquiry"}
            </p>
            <p>
              <span className="text-gray-500">Quantity:</span> {quote.quantity}
            </p>
            {[
              ["Compatibility", quote.compatibility],
              ["Part number", quote.partNumber],
              ["Vehicle", [quote.vehicleMake, quote.vehicleModel, quote.vehicleYear].filter(Boolean).join(" ") || null],
              ["Dimensions", quote.dimensions],
              ["Material", quote.material],
              ["Grade", quote.grade],
              ["Unit", quote.unit],
              ["Size", quote.size],
              ["Color", quote.color],
            ]
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <p key={label}>
                  <span className="text-gray-500">{label}:</span> {value}
                </p>
              ))}
            {(quote.company || quote.deliveryCity || quote.deliveryCountry || quote.targetDate) && (
              <p>
                <span className="text-gray-500">Delivery:</span>{" "}
                {[quote.deliveryCity, quote.deliveryCountry].filter(Boolean).join(", ") || "—"}
                {quote.company && ` · ${quote.company}`}
                {quote.targetDate && ` · target ${quote.targetDate}`}
              </p>
            )}
          </>
        )}
        {quote.message && (
          <p>
            <span className="text-gray-500">Message:</span> &ldquo;{quote.message}&rdquo;
          </p>
        )}
        {attachments.length > 0 && (
          <div>
            <span className="text-gray-500">Attachments:</span>
            <ul className="mt-1 flex flex-wrap gap-2">
              {attachments.map((path) => (
                <li key={path}>
                  <a
                    href={path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-gray-300 px-2 py-1 text-xs text-brand hover:underline"
                  >
                    {path.split("/").pop()}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p>
          <span className="text-gray-500">Requested:</span> {quote.createdAt.toLocaleString()}
        </p>
      </div>

      {quote.status === "PENDING" && (
        <form
          action={respondToQuote}
          className="mt-6 space-y-3 rounded-xl border border-black/10 bg-white p-5"
        >
          <input type="hidden" name="quoteId" value={quote.id} />
          <h2 className="font-semibold text-gray-900">Respond</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Quoted price (USD) {!quote.product && "— optional"}
            </label>
            <input
              type="number"
              name="quotedPrice"
              step="0.01"
              min={0}
              defaultValue={defaultPrice}
              required={Boolean(quote.product)}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Note</label>
            <textarea
              name="adminNote"
              rows={3}
              placeholder="Reply to the customer..."
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
          >
            Send Response
          </button>
        </form>
      )}

      {quote.status !== "PENDING" && (quote.quotedPrice !== null || quote.adminNote) && (
        <div className="mt-6 rounded-xl border border-black/10 bg-white p-5 text-sm">
          {quote.quotedPrice !== null && (
            <p className="font-semibold text-gray-900">
              Quoted price: {formatPrice(quote.quotedPrice)}
            </p>
          )}
          {quote.adminNote && <p className="mt-1 text-gray-600">{quote.adminNote}</p>}
          {quote.respondedBy && (
            <p className="mt-1 text-xs text-gray-400">Responded by {quote.respondedBy.name}</p>
          )}
        </div>
      )}

      {quote.status === "ACCEPTED" && (
        <form action={markQuoteCompleted} className="mt-4">
          <input type="hidden" name="quoteId" value={quote.id} />
          <button className="rounded-md bg-brand-dark px-4 py-2 text-sm font-medium text-white hover:bg-brand">
            Mark as Completed
          </button>
        </form>
      )}
    </div>
  );
}
