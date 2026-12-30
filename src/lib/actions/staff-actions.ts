"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { hashPassword } from "@/lib/password";

export async function createStaffAccount(formData: FormData) {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "STAFF");

  if (!name || !email || password.length < 6 || !["STAFF", "ADMIN"].includes(role)) {
    redirect(
      `/admin/staff?error=${encodeURIComponent(
        "Please provide a name, valid email, and a password of at least 6 characters."
      )}`
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    redirect(`/admin/staff?error=${encodeURIComponent("An account with that email already exists.")}`);
  }

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await hashPassword(password),
      role: role as "STAFF" | "ADMIN",
    },
  });

  revalidatePath("/admin/staff");
  redirect("/admin/staff");
}

export async function deleteStaffAccount(formData: FormData) {
  const admin = await requireAdmin();
  const userId = String(formData.get("userId") ?? "");

  if (userId === admin.id) {
    redirect(`/admin/staff?error=${encodeURIComponent("You cannot remove your own account.")}`);
  }

  await prisma.user.delete({ where: { id: userId } }).catch(() => {});

  revalidatePath("/admin/staff");
  redirect("/admin/staff");
}
