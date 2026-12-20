"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  MapPin,
  Eye,
  Heart,
  ShieldCheck,
  Star,
  Calendar,
  Tag,
  ShoppingCart,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ListingCard } from "@/components/listings/ListingCard";
import {
  cn,
  formatBDT,
  formatDate,
  getInitials,
  CONDITION_LABELS,
  getConditionBadgeClass,
} from "@/lib/utils";

export default function ListingDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, refreshProfile } = useAuth();

  const [listing, setListing] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiRequest(`/api/listings/${id}`)
      .then((res) => {
        setListing(res.data);
        setSelectedImage(0);
      })
      .catch((err) => {
        setError(err.message || "Listing not found.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user?.wishlist && listing?._id) {
      setWishlisted(
        user.wishlist.some((wid) => String(wid?._id || wid) === String(listing._id))
      );
    }
  }, [user?.wishlist, listing?._id]);

  const handleToggleWishlist = async () => {
    if (!user) {
      toast.info("Please log in to save items to your wishlist.");
      router.push(`/login?redirect=/listings/${id}`);
      return;
    }
    try {
      const res = await apiRequest(`/api/users/wishlist/${listing._id}`, {
        method: "POST",
      });
      setWishlisted(res.wishlisted);
      toast.success(res.message);
      refreshProfile();
    } catch (err) {
      toast.error(err.message || "Could not update wishlist.");
    }
  };

  const handleBuyNow = () => {
    if (!user) {
      toast.info("Please sign in to proceed to secure checkout.");
      router.push(`/login?redirect=/checkout/${listing._id}`);
      return;
    }
    router.push(`/checkout/${listing._id}`);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <Skeleton className="lg:col-span-7 aspect-[4/3] rounded-2xl" />
          <div className="lg:col-span-5 space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Listing Unavailable
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {error || "This product could not be found."}
        </p>
        <Button className="mt-6" asChild>
          <Link href="/listings">
            <ArrowLeft className="h-4 w-4" /> Back to Listings
          </Link>
        </Button>
      </div>
    );
  }

  const images =
    listing.images?.length > 0
      ? listing.images
      : [
          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
        ];

  const isOwnListing =
    user && String(user.id || user._id) === String(listing.sellerId?._id);
  const isAvailable = ["active", "approved"].includes(listing.status);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/listings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F766E]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Browse Listings
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <img
              src={images[selectedImage] || images[0]}
              alt={listing.title}
              className="h-full w-full object-cover"
            />
            {listing.status === "sold" && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/50">
                <span className="rounded-xl bg-white px-6 py-2.5 text-lg font-extrabold tracking-widest text-rose-600 uppercase shadow-lg">
                  SOLD
                </span>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={cn(
                    "h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer",
                    selectedImage === i
                      ? "border-[#0F766E] ring-2 ring-[#0F766E]/20"
                      : "border-slate-200 opacity-75 hover:opacity-100"
                  )}
                >
                  <img
                    src={img}
                    alt={`${listing.title} thumbnail ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Description Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900">
              Product Description
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {listing.description}
            </p>
          </div>
        </div>

        {/* Right Column: Price, Buy Now, Seller Trust */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {listing.categoryId?.name && (
                <Link href={`/categories/${listing.categoryId._id}`}>
                  <Badge variant="outline" className="hover:border-[#0F766E]">
                    <Tag className="mr-1 h-3 w-3 text-[#0F766E]" />
                    {listing.categoryId.name}
                  </Badge>
                </Link>
              )}
              <span
                className={cn(
                  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                  getConditionBadgeClass(listing.condition)
                )}
              >
                {CONDITION_LABELS[listing.condition] || listing.condition}
              </span>
              {!isAvailable && (
                <Badge variant="destructive" className="uppercase">
                  {listing.status}
                </Badge>
              )}
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {listing.title}
              </h1>
              <p className="mt-2 text-3xl font-extrabold text-[#0F766E]">
                {formatBDT(listing.price)}
              </p>
            </div>

            <div className="flex flex-wrap gap-4 border-y border-slate-100 py-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-slate-400" /> {listing.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="h-4 w-4 text-slate-400" /> {listing.views || 0}{" "}
                views
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-slate-400" /> Listed{" "}
                {formatDate(listing.createdAt)}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                size="lg"
                className="flex-1"
                disabled={!isAvailable || isOwnListing}
                onClick={handleBuyNow}
              >
                <ShoppingCart className="h-4 w-4" />
                {isOwnListing
                  ? "Your Listing"
                  : isAvailable
                  ? "Buy Now (Secure Checkout)"
                  : listing.status === "sold"
                  ? "Item Sold"
                  : "Unavailable"}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleToggleWishlist}
                className={cn(
                  wishlisted && "border-rose-200 bg-rose-50 text-rose-600"
                )}
              >
                <Heart
                  className={cn("h-4 w-4", wishlisted && "fill-current")}
                />
                {wishlisted ? "Saved" : "Save"}
              </Button>
            </div>

            <div className="rounded-xl bg-teal-50/70 p-3.5 text-xs text-teal-900 flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#0F766E] shrink-0 mt-0.5" />
              <span>
                Protected by <strong>Bechedaw Safe Pay</strong> — payments are
                verified server-side via Stripe, and PDF receipts are generated
                instantly.
              </span>
            </div>
          </div>

          {/* Seller Trust Card */}
          {listing.sellerId && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Seller Information
                </h2>
                <Badge variant="success" className="text-[11px]">
                  <ShieldCheck className="mr-1 h-3.5 w-3.5" /> Verified Seller
                </Badge>
              </div>

              <div className="flex items-center gap-3.5">
                <Avatar className="h-12 w-12">
                  <AvatarImage
                    src={
                      listing.sellerId.profileImage || listing.sellerId.image
                    }
                    alt={listing.sellerId.name}
                  />
                  <AvatarFallback>
                    {getInitials(listing.sellerId.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-base font-bold text-slate-900 truncate">
                    {listing.sellerId.businessName || listing.sellerId.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    Managed by {listing.sellerId.name}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5 text-xs">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span className="font-bold text-slate-800">
                      {listing.sellerStats?.averageRating || "New"}
                    </span>
                    <span className="text-slate-500">
                      ({listing.sellerStats?.totalReviews || 0} verified{" "}
                      {listing.sellerStats?.totalReviews === 1
                        ? "review"
                        : "reviews"}
                      )
                    </span>
                  </div>
                </div>
              </div>

              {listing.sellerId.businessDescription && (
                <p className="text-xs leading-relaxed text-slate-600">
                  {listing.sellerId.businessDescription}
                </p>
              )}

              {listing.sellerReviews?.length > 0 && (
                <div className="border-t border-slate-100 pt-4 space-y-3">
                  <p className="text-xs font-semibold text-slate-700">
                    Recent Seller Reviews
                  </p>
                  {listing.sellerReviews.slice(0, 3).map((rev) => (
                    <div
                      key={rev._id}
                      className="rounded-lg bg-slate-50 p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800">
                          {rev.reviewerId?.name || "Buyer"}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold">
                          <Star className="h-3 w-3 fill-current" /> {rev.rating}
                        </span>
                      </div>
                      <p className="text-slate-600">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Related Listings */}
      {listing.relatedListings?.length > 0 && (
        <section className="mt-14 border-t border-slate-200 pt-10">
          <h2 className="text-xl font-extrabold text-slate-900 mb-6">
            Similar Pre-Owned Items
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {listing.relatedListings.map((rel) => (
              <ListingCard key={rel._id} listing={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
