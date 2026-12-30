import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/slugify";
import { QuoteStatusBadge } from "@/components/QuoteStatusBadge";
import { SuccessBanner } from "@/components/Banner";
import { updateQuoteStatus } from "@/lib/actions/quote-actions";
import { BeautyReceiptModal } from "@/components/BeautyReceiptModal";

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ updated?: string; requested?: string }>;
}) {
  const { updated, requested } = await searchParams;
  const user = (await getCurrentUser())!;

  const requests = await prisma.quoteRequest.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { product: true, category: true },
  });

  // Same read-only "latest batch" lookup as cart/page.tsx — logged-in users land
  // here (not /cart) after submitCartInquiry, so the receipt needs to render here too.
  let receiptItems: Awaited<ReturnType<typeof prisma.quoteRequest.findMany<{
    where: { userId: string; createdAt: { gte: Date } };
    include: { product: { include: { images: { take: 1; orderBy: { sortOrder: "asc" } } } } };
  }>>> = [];
  if (requested) {
    const latest = requests[0];
    if (latest) {
      receiptItems = await prisma.quoteRequest.findMany({
        where: { userId: user.id, createdAt: { gte: new Date(latest.createdAt.getTime() - 5000) } },
        include: { product: { include: { images: { take: 1, orderBy: { sortOrder: "asc" } } } } },
      });
    }
  }
  const receiptProductItems = receiptItems.filter((r) => r.product);
  const receiptTotal = receiptProductItems.reduce(
    (sum, r) => sum + r.product!.price * r.quantity,
    0,
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">My Account</h1>
      <p className="mt-1 text-sm text-gray-500">
        {user.name} &middot; {user.email}
      </p>

      <div className="mt-3 flex gap-4 text-sm">
        <Link href="/cart" className="text-accent-dark hover:underline">
          My Quote Cart
        </Link>
        <Link href="/saved" className="text-accent-dark hover:underline">
          Saved Products
        </Link>
      </div>

      <SuccessBanner
        message={
          requested
            ? "Your inquiry has been sent! We'll get back to you soon."
            : updated
              ? "Updated."
              : undefined
        }
      />

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">My Inquiries</h2>
        <Link href="/inquiry" className="text-sm font-medium text-accent-dark hover:underline">
          + Send a new inquiry
        </Link>
      </div>

      {requests.length === 0 ? (
        <p className="mt-4 text-gray-500">
          You haven&apos;t sent an inquiry yet.{" "}
          <Link href="/" className="text-accent-dark hover:underline">
            Browse products
          </Link>
          .
        </p>
      ) : (
        <ul className="mt-4 space-y-4">
          {requests.map((r) => (
            <li key={r.id} className="rounded-xl border border-black/10 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {r.product ? (
                  <Link
                    href={`/product/${r.product.slug}`}
                    className="font-medium text-gray-900 hover:text-accent-dark"
                  >
                    {r.product.title}
                  </Link>
                ) : (
                  <span className="font-medium text-gray-900">
                    General inquiry{r.category ? ` — ${r.category.name}` : ""}
                  </span>
                )}
                <QuoteStatusBadge status={r.status} />
              </div>
              {r.product && <p className="mt-1 text-sm text-gray-500">Quantity: {r.quantity}</p>}
              {r.message && <p className="mt-1 text-sm text-gray-600">&ldquo;{r.message}&rdquo;</p>}

              {r.status === "QUOTED" && (
                <div className="mt-3 rounded-lg bg-blue-50 p-3">
                  {r.quotedPrice !== null && (
                    <p className="text-sm font-semibold text-blue-900">
                      Quoted price: {formatPrice(r.quotedPrice)}
                    </p>
                  )}
                  {r.adminNote && <p className="mt-1 text-sm text-blue-800">{r.adminNote}</p>}
                  <div className="mt-3 flex gap-2">
                    <form action={updateQuoteStatus}>
                      <input type="hidden" name="quoteId" value={r.id} />
                      <input type="hidden" name="action" value="accept" />
                      <button className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-dark">
                        Accept
                      </button>
                    </form>
                    <form action={updateQuoteStatus}>
                      <input type="hidden" name="quoteId" value={r.id} />
                      <input type="hidden" name="action" value="decline" />
                      <button className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
                        Decline
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {r.status === "ACCEPTED" && (
                <p className="mt-3 text-sm text-green-700">
                  You accepted this quote. We&apos;ll reach out to finalize the order.
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      {requested && receiptProductItems.length > 0 && (
        <BeautyReceiptModal
          items={receiptProductItems.map((r) => ({
            id: r.id,
            quantity: r.quantity,
            variant: r.variant,
            product: r.product!,
          }))}
          total={receiptTotal}
        />
      )}
    </div>
  );
}
