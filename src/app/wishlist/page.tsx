"use client";

import Link from "next/link";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { FloralBanner } from "@/components/FloralBanner";

export default function WishlistPage() {
  const { items, wishlist, toggleWishlist, addToCart } = useApp();
  const wishedItems = items.filter((i) => wishlist.includes(i.id));

  return (
    <div className="space-y-4 pb-8">
      <FloralBanner
        title="My Wishlist"
        subtitle="Your saved decorations and wedding packages"
        icon={<Heart className="h-6 w-6 text-amber-300" />}
      />

      <div className="px-3 md:px-6">
        {wishedItems.length === 0 ? (
          <div className="rounded-2xl border border-[#ebd9c5] bg-white p-10 text-center space-y-3">
            <Heart className="mx-auto h-10 w-10 text-[#800b25]/40" />
            <h2 className="font-serif-display text-lg font-bold text-[#800b25]">
              Your wishlist is empty
            </h2>
            <Link
              href="/shop"
              className="inline-block rounded-full maroon-gradient px-5 py-2 text-xs font-bold text-white"
            >
              Browse Packages &amp; Decor
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {wishedItems.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 rounded-2xl border border-[#ebd9c5] bg-white p-3 shadow-sm"
              >
                <Link href={`/product/${item.id}`} className="shrink-0">
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    className="h-24 w-28 rounded-xl object-cover border border-[#ebd9c5]"
                  />
                </Link>
                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div>
                    <Link href={`/product/${item.id}`}>
                      <h3 className="font-serif-display text-sm font-extrabold text-[#3b131a] truncate">
                        {item.name}
                      </h3>
                    </Link>
                    <p className="text-sm font-extrabold text-[#b91c1c] mt-0.5">
                      ₹{item.price.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(item);
                        toggleWishlist(item.id);
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-full maroon-gradient py-1.5 text-[11px] font-bold text-white"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(item.id)}
                      aria-label="Remove"
                      className="rounded-full border border-[#ebd9c5] p-1.5 text-neutral-500 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
