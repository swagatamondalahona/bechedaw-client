"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  ShoppingBag,
  Banknote,
  Truck,
  PlusCircle,
  ArrowRight,
  Star,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { apiRequest } from "@/lib/api";
import { StatCard } from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatBDT, formatDate, getStatusBadgeClass } from "@/lib/utils";

export default function SellerDashboardOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/api/analytics/seller")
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
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  const listings = data?.listings || { active: 0, pending: 0, sold: 0, total: 0 };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Seller Overview
          </h1>
          <p className="text-sm text-slate-500">
            Monitor your inventory, orders, shipments, and revenue trends.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/seller/listings/create">
            <PlusCircle className="h-4 w-4" /> Create New Listing
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Listings"
          value={listings.total}
          subtitle={`${listings.active} active • ${listings.pending} pending • ${listings.sold} sold`}
          icon={Package}
          accent="teal"
        />
        <StatCard
          title="Orders Received"
          value={data?.totalOrdersReceived || 0}
          subtitle={`Rating: ${data?.averageRating || "New"} (${data?.totalReviews || 0} reviews)`}
          icon={ShoppingBag}
          accent="indigo"
        />
        <StatCard
          title="Total Sales Revenue"
          value={formatBDT(data?.totalSalesRevenue || 0)}
          subtitle="Verified paid sales"
          icon={Banknote}
          accent="emerald"
        />
        <StatCard
          title="Pending Shipments"
          value={data?.pendingShipments || 0}
          subtitle="Confirmed orders to ship"
          icon={Truck}
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Revenue Chart */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-base">Monthly Sales Revenue (BDT)</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {!data?.monthlyRevenueTrends?.length ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                Revenue trend data will appear once your first paid order completes.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.monthlyRevenueTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(val) => formatBDT(val)} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#0F766E"
                    fill="#CCFBF1"
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Recent Sales Orders */}
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Orders</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/seller/sales">
                Manage Sales <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {!data?.recentOrders?.length ? (
              <p className="py-12 text-center text-sm text-slate-500">
                No sales orders received yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.recentOrders.map((order) => (
                  <div
                    key={order._id}
                    className="flex items-center justify-between gap-2 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {order.listingSnapshot?.title || "Item"}
                      </p>
                      <p className="text-xs text-slate-500">
                        Buyer: {order.buyerName} • {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-slate-900">
                        {formatBDT(order.amount)}
                      </p>
                      <span
                        className={cn(
                          "inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize",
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
      </div>
    </div>
  );
}
