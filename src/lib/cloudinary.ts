/**
 * Cloudinary Transformation Helper for Responsive Storefront Delivery
 *
 * Targets & Sizing Workflow:
 * - Product Card:   480 × 640   (3:4 aspect ratio, c_lfill, g_auto:fashion, f_auto, q_auto)
 * - Product Detail: 1080 × 1350 (4:5 aspect ratio, c_lfill, g_auto:fashion, f_auto, q_auto)
 * - Thumbnail:      160 × 200   (4:5 aspect ratio, c_lfill, g_auto, f_auto, q_auto)
 * - Zoom / Modal:   1440 × 1800 (4:5 aspect ratio, c_lfill, g_auto:fashion, f_auto, q_auto)
 * - Blur LQIP:      30 × 40     (e_blur:1000, f_auto, q_1)
 */

export type CloudinaryVariant = "card" | "detail" | "thumb" | "zoom" | "blur" | "original";

const VARIANT_TRANSFORMS: Record<CloudinaryVariant, string> = {
  card: "c_lfill,w_480,h_640,g_auto:fashion,f_auto,q_auto",
  detail: "c_lfill,w_1080,h_1350,g_auto:fashion,f_auto,q_auto",
  thumb: "c_lfill,w_160,h_200,g_auto,f_auto,q_auto",
  zoom: "c_lfill,w_1440,h_1800,g_auto:fashion,f_auto,q_auto",
  blur: "c_lfill,w_30,h_40,e_blur:1000,f_auto,q_1",
  original: "",
};

/**
 * Returns an on-the-fly transformed Cloudinary URL.
 * Preserves the original file on Cloudinary master storage while delivering
 * perfectly sized WebP/AVIF variants to storefront users.
 */
export function getOptimizedImageUrl(
  src: string | undefined | null,
  variant: CloudinaryVariant = "card"
): string {
  if (!src || typeof src !== "string") return "";
  if (variant === "original") return src;

  // Check if URL is from Cloudinary
  if (src.includes("res.cloudinary.com") && src.includes("/image/upload/")) {
    const transform = VARIANT_TRANSFORMS[variant];
    if (!transform) return src;

    // Prevent double transforms if URL already contains transformation parameters
    if (src.includes("/c_lfill,") || src.includes("/c_fill,") || src.includes("/c_crop,")) {
      return src;
    }

    return src.replace("/image/upload/", `/image/upload/${transform}/`);
  }

  // Fallback for non-Cloudinary images
  return src;
}

/**
 * Returns a tiny base64-like blurred placeholder image URL for smooth progressive loading
 */
export function getBlurPlaceholderUrl(src: string | undefined | null): string {
  return getOptimizedImageUrl(src, "blur");
}
