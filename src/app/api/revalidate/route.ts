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
    revalidateTag("products", "max");

    if (body.productId) {
      try {
        revalidateTag(`product-${body.productId}`, "max");
      } catch {}
    }
    if (body.slug) {
      try {
        revalidateTag(`product-slug-${body.slug}`, "max");
      } catch {}
    }

    // Default general paths
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/category/[slug]", "page");
    revalidatePath("/product/[id]", "page");
    revalidatePath("/[category]/[subcategory]/[slug]", "page");

    // Multiple paths if supplied
    if (Array.isArray(body.paths)) {
      for (const p of body.paths) {
        if (typeof p === "string" && p.trim()) {
          try {
            revalidatePath(p.trim());
          } catch {}
        }
      }
    }

    // Specific path revalidation if supplied (e.g. /product/192)
    if (body.path && typeof body.path === "string") {
      try {
        revalidatePath(body.path.trim());
      } catch {}
    }

    return NextResponse.json({
      success: true,
      message: `Cache tags and paths revalidated successfully`,
      tag,
      productId: body.productId || null,
      slug: body.slug || null,
      paths: body.paths || (body.path ? [body.path] : []),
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
  revalidatePath("/product/[id]", "page");
  revalidatePath("/[category]/[subcategory]/[slug]", "page");

  return NextResponse.json({
    success: true,
    message: "All product caches revalidated",
    revalidatedAt: new Date().toISOString(),
  });
}
