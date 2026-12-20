"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ListingCard } from "@/components/listings/ListingCard";
import { ListingSkeleton } from "@/components/listings/ListingSkeleton";

export default function UserWishlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/api/users/wishlist")
      .then((res) => setItems(res.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const handleWishlistChange = (listingId, isNowWishlisted) => {
    if (!isNowWishlisted) {
      setItems((prev) => prev.filter((item) => item._id !== listingId));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Saved Wishlist</h1>
        <p className="text-sm text-slate-500">
          Keep track of pre-owned items you want to purchase later.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <ListingSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center px-4">
          <Heart className="mx-auto h-10 w-10 text-slate-300 mb-3" />
          <p className="text-sm font-semibold text-slate-700">
            Your wishlist is empty
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tap the heart icon on any listing to save it here.
          </p>
          <Button className="mt-4" size="sm" asChild>
            <Link href="/listings">Explore Listings</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <ListingCard
              key={item._id}
              listing={item}
              initialWishlisted={true}
              onWishlistChange={handleWishlistChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}
