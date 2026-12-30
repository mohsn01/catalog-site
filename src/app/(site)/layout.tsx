import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { RitualBasketBar } from "@/components/RitualBasketBar";
import { getCurrentUser, getGuestSessionId } from "@/lib/auth";
import { getCartSummary } from "@/lib/cart";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const guestSessionId = user ? null : await getGuestSessionId();
  const { items, count, subtotal } = await getCartSummary({ userId: user?.id ?? null, guestSessionId });

  return (
    <>
      <Header />
      <main className="flex-1 pb-16 md:pb-0">{children}</main>
      <Footer />
      <WhatsAppButton />
      <MobileBottomNav />
      <RitualBasketBar items={items} count={count} subtotal={subtotal} />
    </>
  );
}
