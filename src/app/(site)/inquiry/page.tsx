import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getGuestSessionId } from "@/lib/auth";
import { ErrorBanner, SuccessBanner } from "@/components/Banner";
import { submitGeneralInquiry } from "@/lib/actions/quote-actions";
import { InquiryWizard } from "@/components/InquiryWizard";
import { whatsappLink } from "@/lib/site-config";

export default async function InquiryPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; requested?: string }>;
}) {
  const { error, requested } = await searchParams;

  const [categories, user] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    getCurrentUser(),
  ]);

  const guestSessionId = user ? null : await getGuestSessionId();
  const cartItems =
    user || guestSessionId
      ? await prisma.cartItem.findMany({
          where: { userId: user?.id ?? null, guestSessionId: user ? null : guestSessionId },
          include: { product: { select: { categoryId: true } } },
        })
      : [];
  const cartCategoryIds = new Set(cartItems.map((i) => i.product.categoryId));
  const cartCategoryId = cartCategoryIds.size === 1 ? [...cartCategoryIds][0] : null;

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">Send an Inquiry</h1>
      <p className="mt-1 text-sm text-gray-500">Get a quotation or product sourcing support.</p>

      <div className="mt-4 space-y-3">
        <ErrorBanner message={error} />
        <SuccessBanner
          message={requested ? "Your inquiry has been sent! We'll get back to you soon." : undefined}
        />
      </div>

      {requested && !user ? (
        <div className="mt-6 rounded-xl border border-accent/30 bg-accent/5 p-6 text-sm text-brand-dark">
          <p className="font-semibold">We've got your inquiry.</p>
          <p className="mt-1 text-gray-600">
            Want to track its status and get updates in one place?{" "}
            <Link href="/register" className="font-semibold text-accent-dark hover:underline">
              Create an account
            </Link>{" "}
            — entirely optional.
          </p>
        </div>
      ) : (
        <>
          <InquiryWizard
            categories={categories}
            cartCategoryId={cartCategoryId}
            isGuest={!user}
            action={submitGeneralInquiry}
          />
          <a
            href={whatsappLink("Hi, I'd like to send an inquiry.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 block w-full rounded-md border border-[#25D366] px-4 py-2.5 text-center text-sm font-semibold text-[#128C4A] hover:bg-green-50"
          >
            Chat on WhatsApp
          </a>
        </>
      )}
    </div>
  );
}
