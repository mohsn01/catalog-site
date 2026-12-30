import "server-only";
import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { Role } from "@/generated/prisma/client";

const SESSION_COOKIE = "session_token";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

const GUEST_COOKIE = "guest_token";
const GUEST_DURATION_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await prisma.session.create({
    data: { token, userId, expiresAt },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { token } }).catch(() => {});
  }
  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: true },
  });

  if (!session || session.expiresAt < new Date()) {
    if (session) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    }
    return null;
  }

  return session.user;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

// Anonymous-visitor identity for the cart/inquiry flow, mirroring the Session
// cookie pattern above but requiring no account. Read-only: returns null
// rather than creating a session, so merely viewing a page never writes a row.
export async function getGuestSessionId() {
  const cookieStore = await cookies();
  const token = cookieStore.get(GUEST_COOKIE)?.value;
  if (!token) return null;

  const guest = await prisma.guestSession.findUnique({ where: { token } });
  if (!guest || guest.expiresAt < new Date()) {
    if (guest) await prisma.guestSession.delete({ where: { id: guest.id } }).catch(() => {});
    return null;
  }
  return guest.id;
}

// Creates a guest session (and sets its cookie) only when the visitor takes
// an action that needs one to persist against, e.g. adding to cart.
export async function getOrCreateGuestSessionId() {
  const existing = await getGuestSessionId();
  if (existing) return existing;

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + GUEST_DURATION_MS);
  const guest = await prisma.guestSession.create({ data: { token, expiresAt } });

  const cookieStore = await cookies();
  cookieStore.set(GUEST_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  });

  return guest.id;
}

// Returns the logged-in user if there is one, otherwise a guest session id
// (creating one on demand) — the single identity check every cart/inquiry
// action and page needs, so no action requires a real account.
export async function getVisitorIdentity() {
  const user = await getCurrentUser();
  if (user) return { userId: user.id, guestSessionId: null as string | null };
  return { userId: null as string | null, guestSessionId: await getOrCreateGuestSessionId() };
}

// Reassigns a guest's cart items and quote requests to their new account and
// clears the guest cookie — called right after login/registration so nothing
// a visitor built anonymously is lost once they do create an account.
export async function claimGuestSession(userId: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get(GUEST_COOKIE)?.value;
  if (!token) return;

  const guest = await prisma.guestSession.findUnique({
    where: { token },
    include: { cartItems: true },
  });
  if (guest) {
    // Cart items one at a time: merge quantity into an existing line rather
    // than risk a unique-constraint clash if this account already had the
    // same product/variant in its cart from an earlier session.
    for (const item of guest.cartItems) {
      const existing = await prisma.cartItem.findFirst({
        where: { userId, guestSessionId: null, productId: item.productId, variant: item.variant },
      });
      if (existing) {
        await prisma.cartItem.update({
          where: { id: existing.id },
          data: { quantity: existing.quantity + item.quantity },
        });
        await prisma.cartItem.delete({ where: { id: item.id } });
      } else {
        await prisma.cartItem.update({ where: { id: item.id }, data: { userId, guestSessionId: null } });
      }
    }

    await prisma.quoteRequest.updateMany({
      where: { guestSessionId: guest.id },
      data: { userId, guestSessionId: null },
    });
    await prisma.guestSession.delete({ where: { id: guest.id } });
  }
  cookieStore.delete(GUEST_COOKIE);
}

export async function requireStaff() {
  const user = await getCurrentUser();
  if (!user) redirect("/staff/login");
  if (user.role !== ("ADMIN" as Role) && user.role !== ("STAFF" as Role)) {
    redirect("/staff/login");
  }
  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/staff/login");
  if (user.role !== ("ADMIN" as Role)) {
    redirect("/admin");
  }
  return user;
}
