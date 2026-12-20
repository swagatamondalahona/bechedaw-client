"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  ShieldCheck,
  SearchCheck,
  CreditCard,
  MessageSquareHeart,
  Sparkles,
  UserPlus,
  PackageSearch,
  Lock,
  Star,
  CheckCircle2,
  Store,
  PackageOpen,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ListingCard } from "@/components/listings/ListingCard";
import { ListingSkeleton } from "@/components/listings/ListingSkeleton";
import { getInitials } from "@/lib/utils";

const STEPS = [
  {
    step: "01",
    title: "Create Your Account",
    desc: "Sign up in seconds as a Buyer to start shopping right away, or apply as a Verified Seller.",
    icon: UserPlus,
  },
  {
    step: "02",
    title: "List or Browse",
    desc: "Sellers publish moderated listings with clear photos; buyers filter by category, price, condition, and city.",
    icon: PackageSearch,
  },
  {
    step: "03",
    title: "Complete Secure Payment",
    desc: "Checkout safely through our server-verified Stripe payment gateway — zero risky cash transfers.",
    icon: Lock,
  },
  {
    step: "04",
    title: "Receive & Review",
    desc: "Track shipment, confirm delivery in your dashboard, and leave a verified rating for the community.",
    icon: Star,
  },
];

const BENEFITS = [
  {
    title: "Verified Sellers",
    desc: "Every seller account is manually reviewed and approved by our admin team before they can publish a single product.",
    icon: ShieldCheck,
  },
  {
    title: "Moderated Listings",
    desc: "All product listings pass moderation checks for accurate condition tags, genuine photos, and transparent pricing.",
    icon: SearchCheck,
  },
  {
    title: "Secure Payments",
    desc: "Server-verified Stripe checkout calculates authoritative database prices and prevents duplicate or fraudulent payments.",
    icon: CreditCard,
  },
  {
    title: "Community Reviews",
    desc: "Only buyers with delivered orders can leave a single verified review, keeping seller trust scores authentic.",
    icon: MessageSquareHeart,
  },
  {
    title: "AI Shopping Assistant",
    desc: "Ask Bechedaw Assistant in plain language to discover matching live listings within your exact budget and city.",
    icon: Sparkles,
  },
];

export default function HomePage() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [loadingCats, setLoadingCats] = useState(true);

  useEffect(() => {
    let active = true;

    apiRequest("/api/listings/featured", { auth: false })
      .then((res) => {
        if (active) setFeatured(res.data || []);
      })
      .catch(() => {
        if (active) setFeatured([]);
      })
      .finally(() => {
        if (active) setLoadingFeatured(false);
      });

    apiRequest("/api/categories", { auth: false })
      .then((res) => {
        if (active) setCategories((res.data || []).slice(0, 6));
      })
      .catch(() => {
        if (active) setCategories([]);
      })
      .finally(() => {
        if (active) setLoadingCats(false);
      });

    apiRequest("/api/reviews/public", { auth: false })
      .then((res) => {
        if (active) setTestimonials(res.data || []);
      })
      .catch(() => {
        if (active) setTestimonials([]);
      });

    return () => {
      active = false;
    };
  }, []);

  const sellCtaHref =
    user?.role === "seller"
      ? "/dashboard/seller/listings/create"
      : user?.role === "user"
      ? "/dashboard/user/become-seller"
      : "/register?role=seller";

  return (
    <div className="overflow-x-clip">
      {/* 1. HERO SECTION */}
      <section className="relative border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 space-y-6"
            >
              <Badge
                variant="success"
                className="px-3 py-1 text-xs font-semibold tracking-wide"
              >
                <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
                Verified Community Pre-Owned Marketplace
              </Badge>

              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
                Buy &amp; Sell Pre-Owned Goods with{" "}
                <span className="text-[#0F766E]">Real Community Trust.</span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Skip the chaos of unverified social media groups. Bechedaw.com
                connects you with admin-verified sellers, moderated listings,
                secure Stripe checkout, and an AI shopping assistant.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button size="lg" asChild>
                  <Link href={sellCtaHref}>
                    <Store className="h-4 w-4" /> Start Selling
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/listings">
                    Explore Listings <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-6">
                <div>
                  <p className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                    100%
                  </p>
                  <p className="text-xs text-slate-500">Moderated Listings</p>
                </div>
                <div>
                  <p className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                    Verified
                  </p>
                  <p className="text-xs text-slate-500">Approved Sellers</p>
                </div>
                <div>
                  <p className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                    Stripe
                  </p>
                  <p className="text-xs text-slate-500">Protected Checkout</p>
                </div>
              </div>
            </motion.div>

            {/* Editorial Visual Collage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm aspect-[4/3]">
                    <img
                      src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80"
                      alt="Pre-owned electronics"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="rounded-2xl border border-teal-100 bg-teal-50/70 p-4">
                    <div className="flex items-center gap-2 text-[#0F766E]">
                      <CheckCircle2 className="h-5 w-5" />
                      <span className="text-sm font-bold">
                        Escrow-Style Order Tracking
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Every order tracks payment, shipping, delivery confirmation,
                      and downloadable PDF receipts.
                    </p>
                  </div>
                </div>

                <div className="space-y-4 pt-6">
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm aspect-[4/5]">
                    <img
                      src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80"
                      alt="Pre-loved home furniture"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED LISTINGS (DYNAMIC SECTION) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
              Curated Picks
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Featured Listings
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Hand-picked, admin-approved pre-owned items ready for secure checkout.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/listings">
              View All Listings <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {loadingFeatured ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ListingSkeleton key={i} />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 px-4 text-center">
            <PackageOpen className="h-10 w-10 text-slate-400 mb-3" />
            <h3 className="text-base font-bold text-slate-900">
              No featured listings yet
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              New verified items are approved daily. Browse the full marketplace
              or become a seller to list your first item.
            </p>
            <Button className="mt-5" asChild>
              <Link href="/listings">Explore Marketplace</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.slice(0, 8).map((item, idx) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                className="h-full"
              >
                <ListingCard listing={item} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* 3. POPULAR CATEGORIES */}
      <section className="border-y border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                Browse by Interest
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Popular Categories
              </h2>
            </div>
            <Button variant="ghost" asChild>
              <Link href="/categories">
                All Categories <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {loadingCats ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-44 w-full rounded-xl" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <p className="text-sm text-slate-500">
              Categories will appear once configured by an administrator.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/categories/${cat._id}`}
                  className="group relative flex h-44 flex-col justify-end overflow-hidden rounded-xl border border-slate-200 bg-slate-900 p-5 shadow-xs transition-all hover:shadow-md"
                >
                  <img
                    src={
                      cat.image ||
                      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80"
                    }
                    alt={cat.name}
                    className="absolute inset-0 h-full w-full object-cover opacity-65 transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
                  <div className="relative z-10 flex items-end justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-white">
                        {cat.name}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-200">
                        {cat.description || "Verified pre-owned items"}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                      {cat.listingCount || 0} items
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. HOW BECHEDAW.COM WORKS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
            Simple &amp; Transparent
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            How Bechedaw.com Works
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Four straightforward steps to buy or sell pre-owned goods without worry.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-2xl font-extrabold text-slate-200">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 flex-1">
                  {item.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 5. WHY CHOOSE BECHEDAW.COM */}
      <section className="border-y border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
              Built for Peace of Mind
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Why Choose Bechedaw.com?
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="flex h-full flex-col rounded-xl border border-slate-200 bg-[#FAF9F6] p-6 transition-colors hover:border-teal-300 hover:bg-white"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F766E] text-white mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {b.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 flex-1">
                    {b.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. DYNAMIC CUSTOMER TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
              Verified Buyer Feedback
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Trusted by Our Community
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.slice(0, 3).map((rev) => (
              <div
                key={rev._id}
                className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-center gap-0.5 text-amber-500 mb-3">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                  <Avatar className="h-9 w-9">
                    <AvatarImage
                      src={rev.reviewerId?.profileImage || rev.reviewerId?.image}
                      alt={rev.reviewerId?.name}
                    />
                    <AvatarFallback>
                      {getInitials(rev.reviewerId?.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {rev.reviewerId?.name || "Verified Buyer"}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      Purchased: {rev.listingId?.title || "Marketplace Item"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 7. START SELLING CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl bg-[#0F766E] px-6 py-12 text-white shadow-lg sm:px-12 lg:flex lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Have Quality Pre-Owned Items Gathering Dust?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-teal-100 sm:text-base">
              Become a verified Bechedaw.com seller today. List your products in
              minutes, reach serious local buyers, and get paid securely online.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
            <Button
              size="lg"
              className="bg-white text-[#0F766E] hover:bg-teal-50 font-bold"
              asChild
            >
              <Link href={sellCtaHref}>
                Become a Seller <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-teal-400 bg-transparent text-white hover:bg-teal-800 hover:text-white"
              asChild
            >
              <Link href="/listings">Browse Deals</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
