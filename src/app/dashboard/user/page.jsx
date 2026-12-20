"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  CreditCard,
  Heart,
  Star,
  ArrowRight,
  Store,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  cn,
  formatBDT,
  formatDate,
  getStatusBadgeClass,
} from "@/lib/utils";

export default function UserDashboardOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/api/analytics/user")
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Buyer Overview
          </h1>
          <p className="text-sm text-slate-500">
            Track your orders, wishlist, spending, and submitted reviews.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/user/become-seller">
            <Store className="h-4 w-4" /> Become a Seller
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Orders"
          value={data?.totalOrders || 0}
          subtitle={`${data?.deliveredOrders || 0} delivered`}
          icon={ShoppingBag}
          accent="teal"
        />
        <StatCard
          title="Total Amount Spent"
          value={formatBDT(data?.totalAmountSpent || 0)}
          subtitle="Verified Stripe payments"
          icon={CreditCard}
          accent="emerald"
        />
        <StatCard
          title="Wishlist Items"
          value={data?.wishlistCount || 0}
          subtitle="Saved for later"
          icon={Heart}
          accent="rose"
        />
        <StatCard
          title="Recent Reviews"
          value={data?.recentReviews?.length || 0}
          subtitle="Verified feedback"
          icon={Star}
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Orders */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Orders</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/user/orders">
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {!data?.recentOrders?.length ? (
              <div className="py-10 text-center text-sm text-slate-500">
                You haven&apos;t placed any orders yet.{" "}
                <Link
                  href="/listings"
                  className="font-semibold text-[#0F766E] hover:underline"
                >
                  Browse listings
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.recentOrders.map((order) => (
                  <div
                    key={order._id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/dashboard/user/orders/${order._id}`}
                        className="text-sm font-semibold text-slate-900 hover:text-[#0F766E] block truncate max-w-[260px]"
                      >
                        {order.listingSnapshot?.title || "Marketplace Item"}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {formatDate(order.createdAt)} • Seller:{" "}
                        {order.sellerName || "Verified Seller"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-bold text-slate-900">
                        {formatBDT(order.amount)}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize",
                          getStatusBadgeClass(order.status)
                        )}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Reviews */}
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Reviews</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/user/reviews">
                All Reviews <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {!data?.recentReviews?.length ? (
              <p className="py-10 text-center text-sm text-slate-500">
                No reviews submitted yet. Deliveries can be reviewed once received.
              </p>
            ) : (
              <div className="space-y-3">
                {data.recentReviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-slate-900 truncate">
                        {rev.listingTitle || "Listing"}
                      </p>
                      <span className="inline-flex items-center gap-0.5 font-bold text-amber-500 shrink-0">
                        <Star className="h-3 w-3 fill-current" /> {rev.rating}
                      </span>
                    </div>
                    <p className="text-slate-600 line-clamp-2">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
