"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MapPin, Heart, Eye, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  cn,
  formatBDT,
  CONDITION_LABELS,
  getConditionBadgeClass,
} from "@/lib/utils";

export function ListingCard({ listing, initialWishlisted = false, onWishlistChange }) {
  const { user, refreshProfile } = useAuth();
  const isInUserWishlist =
    initialWishlisted ||
    (user?.wishlist || []).some(
      (id) => String(id?._id || id) === String(listing._id)
    );
  const [wishlisted, setWishlisted] = useState(isInUserWishlist);
  const [toggling, setToggling] = useState(false);

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.info("Please log in to save items to your wishlist.");
      return;
    }
    try {
      setToggling(true);
      const res = await apiRequest(`/api/users/wishlist/${listing._id}`, {
        method: "POST",
      });
      setWishlisted(res.wishlisted);
      toast.success(res.message);
      refreshProfile();
      onWishlistChange?.(listing._id, res.wishlisted);
    } catch (err) {
      toast.error(err.message || "Could not update wishlist.");
    } finally {
      setToggling(false);
    }
  };

  const categoryName = listing.categoryId?.name || listing.category || "Marketplace";
  const imageSrc =
    listing.images?.[0] ||
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md">
      {/* Equal-aspect image container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <Link href={`/listings/${listing._id}`} className="block h-full w-full">
          <img
            src={imageSrc}
            alt={listing.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Top badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs",
              getConditionBadgeClass(listing.condition)
            )}
          >
            {CONDITION_LABELS[listing.condition] || listing.condition}
          </span>
          {listing.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/95 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
              <Sparkles className="h-3 w-3" /> Featured
            </span>
          )}
        </div>

        {/* Wishlist Heart */}
        <button
          type="button"
          disabled={toggling}
          onClick={handleToggleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className={cn(
            "absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border bg-white/90 backdrop-blur-xs transition-colors cursor-pointer",
            wishlisted
              ? "border-rose-200 text-rose-500"
              : "border-slate-200 text-slate-500 hover:text-rose-500"
          )}
        >
          <Heart className={cn("h-4 w-4", wishlisted && "fill-current")} />
        </button>
      </div>

      {/* Equal-height flex body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-medium text-[#0F766E] truncate">
            {categoryName}
          </span>
          <span className="inline-flex items-center gap-1 shrink-0">
            <Eye className="h-3.5 w-3.5" /> {listing.views || 0}
          </span>
        </div>

        <Link href={`/listings/${listing._id}`} className="mt-1.5 block">
          <h3 className="line-clamp-1 text-base font-bold text-slate-900 transition-colors group-hover:text-[#0F766E]">
            {listing.title}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 flex-1">
          {listing.description}
        </p>

        <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-3">
          <div>
            <p className="text-lg font-extrabold text-slate-900">
              {formatBDT(listing.price)}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              <span className="truncate max-w-[120px]">{listing.location}</span>
            </p>
          </div>
          <Button size="sm" asChild>
            <Link href={`/listings/${listing._id}`}>View Details</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
