import { revalidateTag, revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const secret = body.secret || req.nextUrl.searchParams.get("secret");
    const expectedSecret = process.env.REVALIDATION_SECRET || "mb-secret-revalidate-token";

    if (secret !== expectedSecret) {
      return NextResponse.json({ success: false, message: "Invalid secret token" }, { status: 401 });
    }

    const tag = body.tag || req.nextUrl.searchParams.get("tag") || "products";
    revalidateTag(tag, "max");

    // Default general paths
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/category/[slug]", "page");

    // Specific path revalidation if supplied (e.g. /product/192)
    if (body.path && typeof body.path === "string") {
      revalidatePath(body.path);
    }

    return NextResponse.json({
      success: true,
      message: `Cache tag '${tag}' and paths revalidated successfully`,
      path: body.path || null,
      revalidatedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");
  const expectedSecret = process.env.REVALIDATION_SECRET || "mb-secret-revalidate-token";

  if (secret !== expectedSecret) {
    return NextResponse.json({ success: false, message: "Invalid secret token" }, { status: 401 });
  }

  revalidateTag("products", "max");
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/category/[slug]", "page");

  return NextResponse.json({
    success: true,
    message: "All product caches revalidated",
    revalidatedAt: new Date().toISOString(),
  });
}
