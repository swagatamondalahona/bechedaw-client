"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Heart,
  Star,
  Store,
  User as UserIcon,
  Package,
  PlusCircle,
  TrendingUp,
  Users,
  ShieldCheck,
  FolderKanban,
  Receipt,
  MessageSquareWarning,
  Menu,
  X,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { PendingSellerGate } from "@/components/dashboard/PendingSellerGate";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, getInitials } from "@/lib/utils";

const USER_LINKS = [
  { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
  { href: "/dashboard/user/payments", label: "Payment History", icon: Receipt },
  { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
  { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store },
  { href: "/dashboard/user/profile", label: "Profile Settings", icon: UserIcon },
];

const SELLER_LINKS = [
  { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/seller/listings", label: "My Listings", icon: Package },
  {
    href: "/dashboard/seller/listings/create",
    label: "Create Listing",
    icon: PlusCircle,
  },
  { href: "/dashboard/seller/sales", label: "My Sales", icon: TrendingUp },
  { href: "/dashboard/seller/payments", label: "Payment History", icon: Receipt },
  {
    href: "/dashboard/seller/purchases",
    label: "My Purchases",
    icon: ShoppingBag,
  },
  {
    href: "/dashboard/seller/profile",
    label: "Profile & Shop",
    icon: UserIcon,
  },
];

const ADMIN_LINKS = [
  { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
  { href: "/dashboard/admin/sellers", label: "Manage Sellers", icon: ShieldCheck },
  { href: "/dashboard/admin/listings", label: "Manage Listings", icon: Package },
  {
    href: "/dashboard/admin/categories",
    label: "Manage Categories",
    icon: FolderKanban,
  },
  { href: "/dashboard/admin/orders", label: "Manage Orders", icon: ShoppingBag },
  {
    href: "/dashboard/admin/transactions",
    label: "Transactions",
    icon: Receipt,
  },
  {
    href: "/dashboard/admin/reviews",
    label: "Manage Reviews",
    icon: MessageSquareWarning,
  },
];

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAdminRoute = pathname.startsWith("/dashboard/admin");
  const isSellerRoute = pathname.startsWith("/dashboard/seller");
  const isUserRoute = pathname.startsWith("/dashboard/user");

  // Wait for auth hydration before redirecting so private route reloads NEVER bounce to /login
  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (isAdminRoute && user.role !== "admin") {
      router.replace("/unauthorized");
      return;
    }
    if (isSellerRoute && user.role !== "seller" && user.role !== "admin") {
      router.replace("/unauthorized");
      return;
    }
  }, [loading, user, isAdminRoute, isSellerRoute, pathname, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen bg-[#FAF9F6]">
        <div className="hidden lg:block w-64 border-r border-slate-200 bg-white p-5 space-y-4">
          <Skeleton className="h-9 w-36" />
          <div className="space-y-2 pt-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </div>
        <div className="flex-1 p-6 space-y-6">
          <Skeleton className="h-14 w-full" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  // Block unauthorized flash before redirect completes
  if (
    (isAdminRoute && user.role !== "admin") ||
    (isSellerRoute && user.role !== "seller" && user.role !== "admin")
  ) {
    return null;
  }

  const isPendingOrRejectedSeller =
    isSellerRoute &&
    user.role === "seller" &&
    user.sellerStatus !== "approved";

  const navLinks = isAdminRoute
    ? ADMIN_LINKS
    : isSellerRoute
    ? isPendingOrRejectedSeller
      ? [
          { href: "/dashboard/seller", label: "Approval Status", icon: ShieldCheck },
          {
            href: "/dashboard/seller/purchases",
            label: "My Purchases",
            icon: ShoppingBag,
          },
          { href: "/dashboard/seller/profile", label: "Profile", icon: UserIcon },
        ]
      : SELLER_LINKS
    : USER_LINKS;

  const dashboardLabel = isAdminRoute
    ? "Admin Workspace"
    : isSellerRoute
    ? "Seller Hub"
    : "Buyer Dashboard";

  const isAllowedRouteForPendingSeller =
    pathname === "/dashboard/seller" ||
    pathname.startsWith("/dashboard/seller/purchases") ||
    pathname.startsWith("/dashboard/seller/profile");

  const SidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
        <BrandLogo />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pt-4 pb-2">
        <span className="inline-flex items-center rounded-md bg-teal-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
          {dashboardLabel}
        </span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {navLinks.map((item) => {
          const Icon = item.icon;
          const isExactRoot =
            item.href === "/dashboard/user" ||
            item.href === "/dashboard/seller" ||
            item.href === "/dashboard/admin";
          const active = isExactRoot
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-[#0F766E] text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-3 space-y-1.5">
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-start"
          asChild
        >
          <Link href="/">
            <ExternalLink className="h-4 w-4" /> View Marketplace
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={logout}
          className="w-full justify-start text-rose-600 hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-4 w-4" /> Logout
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#FAF9F6]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 bg-white sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-[82vw] h-full shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Dashboard Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Open dashboard menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="text-sm font-bold text-slate-800 sm:text-base truncate">
              {dashboardLabel}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50/70 py-1 pl-1 pr-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.profileImage} alt={user.name} />
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <div className="hidden sm:block leading-tight">
                <p className="text-xs font-bold text-slate-900 max-w-[130px] truncate">
                  {user.name}
                </p>
                <p className="text-[10px] font-medium capitalize text-[#0F766E]">
                  {user.role}
                  {user.role === "seller" && user.sellerStatus
                    ? ` • ${user.sellerStatus}`
                    : ""}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {isPendingOrRejectedSeller && !isAllowedRouteForPendingSeller ? (
            <PendingSellerGate />
          ) : isPendingOrRejectedSeller && pathname === "/dashboard/seller" ? (
            <PendingSellerGate />
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
