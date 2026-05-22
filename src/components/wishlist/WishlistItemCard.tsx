"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, Star, Trash2 } from "lucide-react";
import type { CartItem } from "@/lib/api";
import type { Product } from "@/types/product";
import { useCart } from "@/components/providers/CartProvider";

interface WishlistItemCardProps {
  item: CartItem;
  onRemove: (id: number) => void;
  onAddToCart: (item: CartItem) => void;
  addingToCart?: boolean;
}

function getProduct(item: CartItem): Product | null {
  if (item.product?.name && item.product?.image) {
    return item.product;
  }

  const d = item.product_data;
  if (!d || typeof d !== "object") return item.product ?? null;

  return {
    id: item.product_id,
    name: String(d.name ?? "Product"),
    price: Number(d.price ?? 0),
    originalPrice:
      d.originalPrice != null
        ? Number(d.originalPrice)
        : d.original_price != null
          ? Number(d.original_price)
          : undefined,
    category: String(d.category ?? ""),
    image: String(d.image ?? ""),
    rating: Number(d.rating ?? 0),
    reviews: Number(d.reviews ?? 0),
    isNew: Boolean(d.isNew ?? d.is_new),
    discount: d.discount != null ? Number(d.discount) : undefined,
  };
}

export default function WishlistItemCard({
  item,
  onRemove,
  onAddToCart,
  addingToCart = false,
}: WishlistItemCardProps) {
  const router = useRouter();
  const { isInCart } = useCart();
  const product = getProduct(item);
  const rating = product?.rating ? Number(product.rating) : 0;
  const alreadyInCart = isInCart(item.product_id);

  return (
    <div className="group flex gap-3 rounded-xl border border-gray-100 bg-white p-3 transition-all duration-300 hover:shadow-md sm:gap-4 sm:p-4">
      <Link
        href={`/product/${item.product_id}`}
        className="relative h-[88px] w-[66px] flex-shrink-0 overflow-hidden rounded-lg bg-gray-100 sm:h-[100px] sm:w-[75px]"
      >
        {product?.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="75px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-400">
            No image
          </div>
        )}
        {product?.discount ? (
          <span className="absolute left-1.5 top-1.5 rounded-sm bg-red-600 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white">
            -{product.discount}%
          </span>
        ) : null}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {product?.rating != null && (
              <div className="mb-0.5 flex items-center gap-1">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-2.5 w-2.5 fill-current ${
                        i < Math.floor(rating) ? "text-yellow-400" : "text-gray-200"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[9px] text-gray-400">({product.reviews ?? 0})</span>
              </div>
            )}
            <p className="mb-0.5 text-[10px] font-bold uppercase tracking-widest text-orange-600">
              {product?.category}
            </p>
            <Link
              href={`/product/${item.product_id}`}
              className="line-clamp-2 text-sm font-bold text-gray-900 transition-colors hover:text-orange-600"
            >
              {product?.name ?? "Product"}
            </Link>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-sm font-black text-gray-900">₹{product?.price ?? "—"}</span>
              {product?.originalPrice != null && (
                <span className="text-[10px] text-gray-400 line-through">
                  ₹{product.originalPrice}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            className="flex-shrink-0 rounded-full p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
            aria-label="Remove from wishlist"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => (alreadyInCart ? router.push("/cart") : onAddToCart(item))}
            disabled={addingToCart || !product}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-white transition-colors disabled:opacity-50 ${
              alreadyInCart ? "bg-orange-600 hover:bg-orange-700" : "bg-gray-900 hover:bg-orange-600"
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {addingToCart ? "Adding…" : alreadyInCart ? "Go to cart" : "Add to cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

