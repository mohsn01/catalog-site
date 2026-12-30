import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { parseSpecs } from "@/lib/specs";
import { parseColorOptions } from "@/lib/colorSwatches";
import { formatPrice } from "@/lib/slugify";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductActions } from "@/components/ProductActions";
import { ReviewQuoteStrip } from "@/components/ReviewQuoteStrip";
import { ErrorBanner, SuccessBanner } from "@/components/Banner";
import { ConfirmSubmitButton } from "@/components/ConfirmSubmitButton";
import { toggleLike, addComment, deleteComment } from "@/lib/actions/engagement-actions";
import { requestQuote } from "@/lib/actions/quote-actions";
import { addToCart } from "@/lib/actions/cart-actions";

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string; requested?: string; added?: string }>;
}) {
  const { slug } = await params;
  const { error, requested, added } = await searchParams;

  const [product, user] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        comments: { orderBy: { createdAt: "desc" }, include: { user: true } },
        _count: { select: { likes: true } },
      },
    }),
    getCurrentUser(),
  ]);

  if (!product) notFound();

  const liked = user
    ? Boolean(
        await prisma.like.findUnique({
          where: { productId_userId: { productId: product.id, userId: user.id } },
        })
      )
    : false;

  const specs = parseSpecs(product.specs);
  const colors = parseColorOptions(product.specs);

  return (
    <div className="dasom mx-auto max-w-6xl bg-dasom-cream px-4 py-10">
      <nav className="mb-6 text-sm text-dasom-espresso/60">
        <Link href="/" className="hover:text-dasom-plum">
          Home
        </Link>{" "}
        /{" "}
        <Link href={`/industries/${product.category.slug}`} className="hover:text-dasom-plum">
          {product.category.name}
        </Link>{" "}
        / <span className="text-dasom-espresso/80">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <ProductGallery images={product.images} title={product.title} />

        <div>
          <h1 className="font-heading text-2xl font-bold text-dasom-plum">{product.title}</h1>
          <p className="mt-2 text-2xl font-semibold text-dasom-plum">{formatPrice(product.price)}</p>

          {product.description && <p className="mt-4 text-dasom-espresso/80">{product.description}</p>}

          {specs.length > 0 && (
            <table className="mt-6 w-full overflow-hidden rounded-lg border border-dasom-hairline text-sm">
              <tbody>
                {specs.map((s, i) => (
                  <tr key={s.key} className={i % 2 === 0 ? "bg-dasom-cream-deep" : "bg-dasom-cream"}>
                    <td className="px-3 py-2 font-medium text-dasom-espresso/70">{s.key}</td>
                    <td className="px-3 py-2 text-dasom-plum">{s.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <ReviewQuoteStrip comments={product.comments} />

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {user ? (
              <form action={toggleLike}>
                <input type="hidden" name="productId" value={product.id} />
                <input type="hidden" name="productSlug" value={product.slug} />
                <button
                  type="submit"
                  className={`rounded-full border px-4 py-2 text-sm font-medium ${
                    liked
                      ? "border-rose-300 bg-rose-50 text-rose-600"
                      : "border-dasom-hairline text-dasom-espresso/80 hover:bg-dasom-cream-deep"
                  }`}
                >
                  {liked ? "♥ Liked" : "♡ Like"} ({product._count.likes})
                </button>
              </form>
            ) : (
              <span className="text-sm text-dasom-espresso/60">
                ♡ {product._count.likes} likes —{" "}
                <Link href="/login" className="text-dasom-plum hover:underline">
                  log in to like or add to cart
                </Link>
              </span>
            )}
          </div>
          <div className="mt-3">
            <SuccessBanner message={added ? "Added to your quote cart." : undefined} />
          </div>

          <SuccessBanner
            message={requested ? "Your quote request has been sent! We'll get back to you soon." : undefined}
          />

          <div className="mt-6">
            {user ? (
              <ProductActions
                productId={product.id}
                productSlug={product.slug}
                colors={colors}
                addToCartAction={addToCart}
                requestQuoteAction={requestQuote}
              />
            ) : (
              <div className="rounded-xl border border-dasom-hairline bg-dasom-cream-deep p-5">
                <h2 className="font-heading font-semibold text-dasom-plum">Request a Quote</h2>
                <p className="mt-3 text-sm text-dasom-espresso/70">
                  <Link href="/login" className="text-dasom-plum hover:underline">
                    Log in
                  </Link>{" "}
                  or{" "}
                  <Link href="/register" className="text-dasom-plum hover:underline">
                    create an account
                  </Link>{" "}
                  to add to cart or request a quote.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <section className="mt-12 max-w-2xl">
        <h2 className="mb-4 font-heading text-lg font-semibold text-dasom-plum">
          Comments ({product.comments.length})
        </h2>

        <ErrorBanner message={error} />

        {user ? (
          <form action={addComment} className="mt-3 flex items-end gap-2">
            <input type="hidden" name="productId" value={product.id} />
            <input type="hidden" name="productSlug" value={product.slug} />
            <div className="flex-1">
              <label htmlFor="comment-body" className="mb-1 block text-xs font-medium text-dasom-espresso/60">
                Comment
              </label>
              <input
                id="comment-body"
                type="text"
                name="body"
                placeholder="Write a comment..."
                required
                className="w-full rounded-md border border-dasom-hairline px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-dasom-plum px-4 py-2 text-sm font-medium text-dasom-cream hover:bg-dasom-espresso"
            >
              Post
            </button>
          </form>
        ) : (
          <p className="text-sm text-dasom-espresso/70">
            <Link href="/login" className="text-dasom-plum hover:underline">
              Log in
            </Link>{" "}
            to leave a comment.
          </p>
        )}

        <ul className="mt-6 space-y-4">
          {product.comments.map((c) => (
            <li key={c.id} className="rounded-lg border border-dasom-hairline bg-dasom-cream-deep p-4">
              <div className="flex items-center justify-between">
                <span className="font-medium text-dasom-plum">{c.user.name}</span>
                <span className="text-xs text-dasom-espresso/50">
                  {c.createdAt.toLocaleDateString()}
                </span>
              </div>
              <p className="mt-1 text-sm text-dasom-espresso/80">{c.body}</p>
              {user && (user.id === c.userId || user.role === "ADMIN" || user.role === "STAFF") && (
                <form action={deleteComment} className="mt-2">
                  <input type="hidden" name="commentId" value={c.id} />
                  <input type="hidden" name="productSlug" value={product.slug} />
                  <ConfirmSubmitButton
                    label="Delete"
                    verb="Delete"
                    entityLabel={c.body.length > 40 ? `${c.body.slice(0, 40)}…` : c.body}
                    className="text-xs text-red-500 hover:underline"
                  />
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
