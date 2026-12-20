"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  ShieldCheck,
  Package,
  ShoppingBag,
  Banknote,
  Clock,
  ArrowRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { apiRequest } from "@/lib/api";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT } from "@/lib/utils";

const PIE_COLORS = ["#0F766E", "#D97706", "#4F46E5", "#E11D48"];

export default function AdminDashboardOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/api/analytics/admin")
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  const listings = data?.listings || { active: 0, pending: 0, sold: 0, rejected: 0, total: 0 };
  const sellers = data?.sellers || { total: 0, approved: 0, pending: 0 };
  const apps = data?.sellerApplications || { pending: 0, approved: 0, rejected: 0 };

  const listingPieData = [
    { name: "Active", value: listings.active },
    { name: "Pending", value: listings.pending },
    { name: "Sold", value: listings.sold },
    { name: "Rejected", value: listings.rejected },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Platform Analytics Overview
          </h1>
          <p className="text-sm text-slate-500">
            Real-time statistics powered by MongoDB aggregation pipelines.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {apps.pending > 0 && (
            <Button variant="accent" size="sm" asChild>
              <Link href="/dashboard/admin/sellers">
                <Clock className="h-3.5 w-3.5" /> {apps.pending} Pending Seller
                App(s)
              </Link>
            </Button>
          )}
          {listings.pending > 0 && (
            <Button size="sm" asChild>
              <Link href="/dashboard/admin/listings">
                Review {listings.pending} Pending Listing(s)
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Users"
          value={data?.totalUsers || 0}
          subtitle="Registered buyers"
          icon={Users}
          accent="sky"
        />
        <StatCard
          title="Total Sellers"
          value={sellers.total}
          subtitle={`${sellers.approved} approved • ${sellers.pending} pending`}
          icon={ShieldCheck}
          accent="teal"
        />
        <StatCard
          title="Total Listings"
          value={listings.total}
          subtitle={`${listings.active} active • ${listings.pending} pending • ${listings.sold} sold`}
          icon={Package}
          accent="indigo"
        />
        <StatCard
          title="Total Orders"
          value={data?.totalOrders || 0}
          subtitle={`${data?.paidOrders || 0} paid orders`}
          icon={ShoppingBag}
          accent="amber"
        />
        <StatCard
          title="Total Revenue"
          value={formatBDT(data?.totalRevenue || 0)}
          subtitle="Verified paid volume"
          icon={Banknote}
          accent="emerald"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-base">
              Monthly Listing &amp; Order Trends
            </CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {!data?.monthlyTrends?.length ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                No trend data available yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="listings"
                    name="New Listings"
                    stroke="#0F766E"
                    strokeWidth={2.5}
                  />
                  <Line
                    type="monotone"
                    dataKey="orders"
                    name="Orders"
                    stroke="#D97706"
                    strokeWidth={2.5}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base">
              Listing Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {listingPieData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                No listings yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={listingPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={88}
                    paddingAngle={4}
                  >
                    {listingPieData.map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Monthly Revenue Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Monthly Revenue Trends (BDT)
          </CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          {!data?.monthlyTrends?.length ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              No monthly revenue data available yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val) => formatBDT(val)} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Verified Revenue"
                  stroke="#0F766E"
                  fill="#CCFBF1"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-base">
              Most Popular Categories (by Listing Count)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {!data?.popularCategories?.length ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                No category data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.popularCategories}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar
                    dataKey="count"
                    name="Listings"
                    fill="#0F766E"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">
              Seller Applications &amp; Top Performers
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/admin/sellers">
                Manage <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl bg-amber-50 p-3">
                <p className="text-xl font-extrabold text-amber-700">
                  {apps.pending}
                </p>
                <p className="text-[11px] font-semibold text-amber-800">
                  Pending
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3">
                <p className="text-xl font-extrabold text-emerald-700">
                  {apps.approved}
                </p>
                <p className="text-[11px] font-semibold text-emerald-800">
                  Approved
                </p>
              </div>
              <div className="rounded-xl bg-rose-50 p-3">
                <p className="text-xl font-extrabold text-rose-700">
                  {apps.rejected}
                </p>
                <p className="text-[11px] font-semibold text-rose-800">
                  Rejected
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Top Sellers by Revenue
              </p>
              {!data?.topSellers?.length ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No paid seller orders yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.topSellers.map((s) => (
                    <div
                      key={s.sellerId}
                      className="flex items-center justify-between py-2 text-sm"
                    >
                      <span className="font-semibold text-slate-800 truncate">
                        {s.name}
                      </span>
                      <span className="font-bold text-[#0F766E]">
                        {formatBDT(s.revenue)} ({s.orders})
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
