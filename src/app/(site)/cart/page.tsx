import Link from "next/link";
import Image from "next/image";
import { getCurrentUser, getGuestSessionId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/slugify";
import { updateCartQuantity, removeFromCart, submitCartInquiry } from "@/lib/actions/cart-actions";
import { ColorSwatch } from "@/components/ColorSwatch";
import { ConfirmSubmitButton } from "@/components/ConfirmSubmitButton";
import { ErrorBanner, SuccessBanner } from "@/components/Banner";
import { BeautyReceiptModal } from "@/components/BeautyReceiptModal";

export default async function CartPage({
  searchParams,
}: {
  searchParams: Promise<{ requested?: string; error?: string }>;
}) {
  const { requested, error } = await searchParams;
  const user = await getCurrentUser();
  const guestSessionId = user ? null : await getGuestSessionId();
  const ownerWhere = { userId: user?.id ?? null, guestSessionId: user ? null : guestSessionId };

  const items = user || guestSessionId
    ? await prisma.cartItem.findMany({
        where: ownerWhere,
        orderBy: { createdAt: "desc" },
        include: { product: { include: { images: { take: 1, orderBy: { sortOrder: "asc" } } } } },
      })
    : [];

  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  // Cart items are already deleted by the time this page renders after a
  // successful submission, so the receipt is read from the QuoteRequest rows
  // that submitCartInquiry just created — a presentation-only read, no change
  // to that action itself. A 5s window around the latest row groups "this
  // submission's" items without needing a dedicated batch id on the schema.
  let receiptItems: Awaited<ReturnType<typeof prisma.quoteRequest.findMany<{
    include: { product: { include: { images: { take: 1; orderBy: { sortOrder: "asc" } } } } };
  }>>> = [];
  if (requested && (user || guestSessionId)) {
    const latest = await prisma.quoteRequest.findFirst({ where: ownerWhere, orderBy: { createdAt: "desc" } });
    if (latest) {
      receiptItems = await prisma.quoteRequest.findMany({
        where: { ...ownerWhere, createdAt: { gte: new Date(latest.createdAt.getTime() - 5000) } },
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
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">My Quote Cart</h1>
      <p className="mt-1 text-sm text-gray-500">
        Add products here, then send them all as one inquiry for a combined quote.
      </p>

      <div className="mt-4">
        <ErrorBanner message={error} />
        <SuccessBanner
          message={requested ? "Your inquiry has been sent! We'll get back to you soon." : undefined}
        />
      </div>

      {requested && !user && (
        <div className="mt-3 rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-brand-dark">
          Want to track this inquiry?{" "}
          <Link href="/register" className="font-semibold text-accent-dark hover:underline">
            Create an account
          </Link>{" "}
          — no need to do it now.
        </div>
      )}

      {items.length === 0 ? (
        <p className="mt-6 text-gray-500">
          Your cart is empty.{" "}
          <Link href="/" className="text-accent-dark hover:underline">
            Browse products
          </Link>
          .
        </p>
      ) : (
        <>
          <ul className="mt-6 space-y-3">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-4 rounded-xl border border-black/10 bg-white p-4"
              >
                <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                  {item.product.images[0] ? (
                    <Image
                      src={item.product.images[0].path}
                      alt={item.product.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-gray-300">
                      No image
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <Link
                    href={`/product/${item.product.slug}`}
                    className="font-medium text-gray-900 hover:text-accent-dark"
                  >
                    {item.product.title}
                  </Link>
                  <p className="flex flex-wrap items-center gap-1.5 text-sm text-gray-500">
                    {formatPrice(item.product.price)} each
                    {item.variant && (
                      <span className="flex items-center gap-1.5 text-gray-400">
                        · Color: <ColorSwatch color={item.variant} /> {item.variant}
                      </span>
                    )}
                  </p>
                </div>
                <form action={updateCartQuantity} className="flex items-center gap-2">
                  <input type="hidden" name="itemId" value={item.id} />
                  <label className="text-xs text-gray-500" htmlFor={`qty-${item.id}`}>
                    Qty
                  </label>
                  <input
                    id={`qty-${item.id}`}
                    type="number"
                    name="quantity"
                    min={1}
                    defaultValue={item.quantity}
                    className="w-16 rounded-md border border-gray-300 px-2 py-1 text-sm"
                  />
                  <button className="rounded-md border border-gray-300 px-2 py-1 text-xs text-gray-700 hover:bg-gray-50">
                    Update
                  </button>
                </form>
                <form action={removeFromCart}>
                  <input type="hidden" name="itemId" value={item.id} />
                  <ConfirmSubmitButton
                    label="Remove"
                    verb="Remove"
                    entityLabel={item.product.title}
                    className="text-xs text-red-500 hover:underline"
                  />
                </form>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-center justify-between rounded-xl border border-black/10 bg-white p-4">
            <span className="text-sm text-gray-600">Estimated total</span>
            <span className="text-lg font-semibold text-brand-dark">{formatPrice(total)}</span>
          </div>

          <form action={submitCartInquiry} className="mt-6 space-y-3 rounded-xl border border-black/10 bg-white p-5">
            {!user && (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700" htmlFor="guestName">
                      Your name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="guestName"
                      name="guestName"
                      type="text"
                      required
                      placeholder="Jane Doe"
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700" htmlFor="guestEmail">
                      Email
                    </label>
                    <input
                      id="guestEmail"
                      name="guestEmail"
                      type="email"
                      placeholder="jane@example.com"
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700" htmlFor="guestWhatsapp">
                    WhatsApp number
                  </label>
                  <input
                    id="guestWhatsapp"
                    name="guestWhatsapp"
                    type="tel"
                    placeholder="+1 555 123 4567"
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                  <p className="mt-1 text-xs text-gray-400">Provide an email or a WhatsApp number — at least one.</p>
                </div>
              </>
            )}

            <label className="block text-sm font-medium text-gray-700">
              Message for this order (optional)
            </label>
            <textarea
              name="message"
              rows={3}
              placeholder="Delivery destination, deadline, or anything else we should know..."
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-dark"
            >
              Send Inquiry for {items.length} Item{items.length > 1 ? "s" : ""}
            </button>
          </form>
        </>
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
