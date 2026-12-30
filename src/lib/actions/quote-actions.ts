"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser, requireStaff, getVisitorIdentity } from "@/lib/auth";
import { saveUploadedAttachment } from "@/lib/upload";

function field(formData: FormData, name: string) {
  const value = String(formData.get(name) ?? "").trim();
  return value || null;
}

export async function submitGeneralInquiry(formData: FormData) {
  const owner = await getVisitorIdentity();
  const categoryId = String(formData.get("categoryId") ?? "").trim();
  const quantityRaw = Number(formData.get("quantity") ?? 1);
  const quantity = Number.isFinite(quantityRaw) && quantityRaw > 0 ? Math.floor(quantityRaw) : 1;
  const message = field(formData, "message");

  const isGuest = !owner.userId;
  const guestName = isGuest ? field(formData, "guestName") : null;
  const guestEmail = isGuest ? field(formData, "guestEmail") : null;
  const guestWhatsapp = isGuest ? field(formData, "guestWhatsapp") : null;

  if (!categoryId) {
    redirect(`/inquiry?error=${encodeURIComponent("Please select a category.")}`);
  }
  if (isGuest && (!guestName || (!guestEmail && !guestWhatsapp))) {
    redirect(
      `/inquiry?error=${encodeURIComponent("Please add your name and an email or WhatsApp number so we can send your quote.")}`,
    );
  }
  const deliveryCity = field(formData, "deliveryCity");
  const deliveryCountry = field(formData, "deliveryCountry");
  if (!deliveryCity || !deliveryCountry) {
    redirect(`/inquiry?error=${encodeURIComponent("Please add your delivery city and country.")}`);
  }

  const files = formData.getAll("attachments").filter((f): f is File => f instanceof File && f.size > 0);
  const paths: string[] = [];
  for (const file of files) {
    try {
      paths.push(await saveUploadedAttachment(file, "inquiries"));
    } catch {
      // skip files that fail validation (wrong type / too large)
    }
  }

  await prisma.quoteRequest.create({
    data: {
      categoryId,
      userId: owner.userId,
      guestSessionId: owner.guestSessionId,
      guestName,
      guestEmail: guestEmail || null,
      guestWhatsapp: guestWhatsapp || null,
      quantity,
      message,
      attachments: paths.length > 0 ? JSON.stringify(paths) : null,
      status: "PENDING",
      // Step 2 category-specific quick fields — only the selected category's
      // subset will actually be present in formData, the rest resolve to null.
      compatibility: field(formData, "compatibility"),
      partNumber: field(formData, "partNumber"),
      vehicleMake: field(formData, "vehicleMake"),
      vehicleModel: field(formData, "vehicleModel"),
      vehicleYear: field(formData, "vehicleYear"),
      dimensions: field(formData, "dimensions"),
      material: field(formData, "material"),
      grade: field(formData, "grade"),
      unit: field(formData, "unit"),
      size: field(formData, "size"),
      color: field(formData, "color"),
      // Step 3 contact/delivery details
      company: field(formData, "company"),
      deliveryCity,
      deliveryCountry,
      targetDate: field(formData, "targetDate"),
    },
  });

  revalidatePath("/admin/quotes");

  if (owner.userId) {
    revalidatePath("/account");
    redirect("/account?requested=1");
  }
  redirect("/inquiry?requested=1");
}

export async function requestQuote(formData: FormData) {
  const user = await requireUser();
  const productId = String(formData.get("productId") ?? "");
  const productSlug = String(formData.get("productSlug") ?? "");
  const quantity = Math.max(1, Number(formData.get("quantity") ?? 1) || 1);
  const variant = String(formData.get("variant") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  await prisma.quoteRequest.create({
    data: {
      productId,
      userId: user.id,
      quantity,
      variant: variant || null,
      message: message || null,
      status: "PENDING",
    },
  });

  revalidatePath(`/product/${productSlug}`);
  revalidatePath("/admin/quotes");
  redirect(`/product/${productSlug}?requested=1`);
}

export async function respondToQuote(formData: FormData) {
  const staff = await requireStaff();
  const quoteId = String(formData.get("quoteId") ?? "");
  const quotedPriceRaw = String(formData.get("quotedPrice") ?? "").trim();
  const adminNote = String(formData.get("adminNote") ?? "").trim();
  const quotedPrice = quotedPriceRaw ? Number(quotedPriceRaw) : null;

  if (quotedPrice !== null && (!Number.isFinite(quotedPrice) || quotedPrice < 0)) {
    redirect(`/admin/quotes/${quoteId}?error=${encodeURIComponent("Enter a valid price, or leave it blank.")}`);
  }
  if (quotedPrice === null && !adminNote) {
    redirect(`/admin/quotes/${quoteId}?error=${encodeURIComponent("Enter a price and/or a note to respond.")}`);
  }

  await prisma.quoteRequest.update({
    where: { id: quoteId },
    data: {
      status: "QUOTED",
      quotedPrice,
      adminNote: adminNote || null,
      respondedById: staff.id,
    },
  });

  revalidatePath("/admin/quotes");
  revalidatePath(`/admin/quotes/${quoteId}`);
  redirect(`/admin/quotes/${quoteId}?saved=1`);
}

export async function markQuoteCompleted(formData: FormData) {
  await requireStaff();
  const quoteId = String(formData.get("quoteId") ?? "");

  await prisma.quoteRequest.update({ where: { id: quoteId }, data: { status: "COMPLETED" } });

  revalidatePath("/admin/quotes");
  revalidatePath(`/admin/quotes/${quoteId}`);
  redirect(`/admin/quotes/${quoteId}?saved=1`);
}

export async function updateQuoteStatus(formData: FormData) {
  const user = await requireUser();
  const quoteId = String(formData.get("quoteId") ?? "");
  const action = String(formData.get("action") ?? "");

  const quote = await prisma.quoteRequest.findUnique({ where: { id: quoteId } });
  if (!quote || quote.userId !== user.id) {
    redirect("/account");
  }

  if (action === "accept") {
    await prisma.quoteRequest.update({ where: { id: quoteId }, data: { status: "ACCEPTED" } });
  } else if (action === "decline") {
    await prisma.quoteRequest.update({ where: { id: quoteId }, data: { status: "DECLINED" } });
  }

  revalidatePath("/account");
  revalidatePath("/admin/quotes");
  redirect("/account?updated=1");
}
