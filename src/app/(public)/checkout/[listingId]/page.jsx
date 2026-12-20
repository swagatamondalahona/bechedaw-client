"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT, CONDITION_LABELS } from "@/lib/utils";

export default function CheckoutPage() {
  const { listingId } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [shipping, setShipping] = useState({
    fullName: "",
    phone: "",
    street: "",
    city: "Dhaka",
    postalCode: "",
    notes: "",
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/login?redirect=/checkout/${listingId}`);
    }
  }, [authLoading, user, router, listingId]);

  useEffect(() => {
    if (user) {
      setShipping((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || "",
        phone: prev.phone || user.phone || "",
        street: prev.street || user.address || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!listingId) return;
    apiRequest(`/api/listings/${listingId}`)
      .then((res) => setListing(res.data))
      .catch((err) => {
        toast.error(err.message || "Could not load listing.");
        setListing(null);
      })
      .finally(() => setLoading(false));
  }, [listingId]);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (
      !shipping.fullName.trim() ||
      !shipping.phone.trim() ||
      !shipping.street.trim() ||
      !shipping.city.trim()
    ) {
      toast.error("Please fill in all required shipping details.");
      return;
    }

    setSubmitting(true);
    try {
      // 1. Create pending order on backend (amount computed strictly from DB)
      const orderRes = await apiRequest("/api/orders", {
        method: "POST",
        body: {
          listingId: listing._id,
          shippingAddress: shipping,
        },
      });

      const orderId = orderRes.data?._id;
      if (!orderId) throw new Error("Failed to create order.");

      // 2. Create Stripe Checkout Session on backend
      const payRes = await apiRequest("/api/payments/create-checkout-session", {
        method: "POST",
        body: { orderId },
      });

      if (payRes.data?.checkoutUrl) {
        toast.success("Redirecting to Stripe secure payment...");
        window.location.href = payRes.data.checkoutUrl;
      } else {
        throw new Error("Stripe checkout URL was not returned.");
      }
    } catch (err) {
      toast.error(err.message || "Checkout could not be started.");
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <Skeleton className="lg:col-span-7 h-96 rounded-2xl" />
        <Skeleton className="lg:col-span-5 h-72 rounded-2xl" />
      </div>
    );
  }

  if (!listing || !["active", "approved"].includes(listing.status)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Listing Unavailable for Checkout
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          This item may have already been sold or removed.
        </p>
        <Button className="mt-6" asChild>
          <Link href="/listings">Browse Other Listings</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href={`/listings/${listing._id}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F766E] mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Listing
      </Link>

      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl mb-8">
        Confirm Shipping &amp; Secure Payment
      </h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="h-5 w-5 text-[#0F766E]" />
              Shipping Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCheckout} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="ship-name">Recipient Full Name *</Label>
                  <Input
                    id="ship-name"
                    value={shipping.fullName}
                    onChange={(e) =>
                      setShipping({ ...shipping, fullName: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ship-phone">Phone Number *</Label>
                  <Input
                    id="ship-phone"
                    placeholder="+8801XXXXXXXXX"
                    value={shipping.phone}
                    onChange={(e) =>
                      setShipping({ ...shipping, phone: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ship-street">Street Address *</Label>
                <Input
                  id="ship-street"
                  placeholder="House, Road, Area / Sector"
                  value={shipping.street}
                  onChange={(e) =>
                    setShipping({ ...shipping, street: e.target.value })
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="ship-city">City *</Label>
                  <Input
                    id="ship-city"
                    placeholder="e.g. Dhaka"
                    value={shipping.city}
                    onChange={(e) =>
                      setShipping({ ...shipping, city: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ship-postal">Postal Code</Label>
                  <Input
                    id="ship-postal"
                    placeholder="e.g. 1212"
                    value={shipping.postalCode}
                    onChange={(e) =>
                      setShipping({ ...shipping, postalCode: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ship-notes">Delivery Notes (Optional)</Label>
                <Textarea
                  id="ship-notes"
                  placeholder="Any delivery instructions for the seller..."
                  value={shipping.notes}
                  onChange={(e) =>
                    setShipping({ ...shipping, notes: e.target.value })
                  }
                  className="min-h-[72px]"
                />
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Redirecting to
                    Stripe...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" /> Pay{" "}
                    {formatBDT(listing.price)} with Stripe
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Order Summary */}
        <div className="lg:col-span-5 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-3.5">
                <img
                  src={
                    listing.images?.[0] ||
                    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80"
                  }
                  alt={listing.title}
                  className="h-20 w-24 shrink-0 rounded-lg object-cover border border-slate-200"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 line-clamp-2">
                    {listing.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Condition:{" "}
                    {CONDITION_LABELS[listing.condition] || listing.condition}
                  </p>
                  <p className="text-xs text-slate-500">
                    Seller:{" "}
                    {listing.sellerId?.businessName || listing.sellerId?.name}
                  </p>
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Item Price (DB Verified)</span>
                  <span>{formatBDT(listing.price)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Platform Protection Fee</span>
                  <span className="text-emerald-600 font-medium">Free</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
                  <span>Total Payable</span>
                  <span className="text-[#0F766E]">
                    {formatBDT(listing.price)}
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600 space-y-1.5">
                <p className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <Lock className="h-3.5 w-3.5 text-[#0F766E]" /> Encrypted
                  Stripe Checkout
                </p>
                <p className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E]" /> Amount
                  verified server-side; instant PDF receipt upon confirmation.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
