import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { INQUIRY_BUCKET, storage } from "@/lib/storage";

// Customer attachments are private: staff get a link that works for one minute.
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  await requireStaff();
  const { file } = await params;

  const { data, error } = await storage().from(INQUIRY_BUCKET).createSignedUrl(file, 60);
  if (error || !data) return new NextResponse("File not found.", { status: 404 });

  return NextResponse.redirect(data.signedUrl);
}
