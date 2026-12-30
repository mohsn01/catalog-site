"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, destroySession, claimGuestSession } from "@/lib/auth";

export async function registerCustomer(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!name || !email || password.length < 6) {
    redirect(
      `/register?error=${encodeURIComponent(
        "Please fill in your name, a valid email, and a password of at least 6 characters."
      )}`
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    redirect(`/register?error=${encodeURIComponent("An account with that email already exists.")}`);
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await hashPassword(password),
      role: "CUSTOMER",
    },
  });

  await createSession(user.id);
  await claimGuestSession(user.id);
  redirect("/account");
}

export async function loginCustomer(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.role !== "CUSTOMER" || !(await verifyPassword(password, user.passwordHash))) {
    redirect(`/login?error=${encodeURIComponent("Invalid email or password.")}`);
  }

  await createSession(user!.id);
  await claimGuestSession(user!.id);
  redirect("/account");
}

export async function loginStaff(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  const user = await prisma.user.findUnique({ where: { email } });
  if (
    !user ||
    (user.role !== "ADMIN" && user.role !== "STAFF") ||
    !(await verifyPassword(password, user.passwordHash))
  ) {
    redirect(`/staff/login?error=${encodeURIComponent("Invalid email or password.")}`);
  }

  await createSession(user!.id);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

export async function staffLogout() {
  await destroySession();
  redirect("/staff/login");
}
