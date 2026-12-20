"use client";

import React from "react";
import Link from "next/link";
import { Store, ShieldCheck, TrendingUp, ArrowRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";

export default function BecomeSellerPublicPage() {
  const { user } = useAuth();

  const ctaHref = !user
    ? "/register?role=seller"
    : user.role === "seller"
    ? "/dashboard/seller"
    : user.role === "admin"
    ? "/dashboard/admin"
    : "/dashboard/user/become-seller";

  const ctaText = !user
    ? "Register as a Seller"
    : user.role === "seller"
    ? "Open Seller Dashboard"
    : user.role === "admin"
    ? "Go to Admin Dashboard"
    : "Submit Seller Application";

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 shadow-xs">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-[#0F766E]">
            <Store className="h-3.5 w-3.5" /> Verified Seller Program
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Turn Your Pre-Owned Goods into Verified Income
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Whether you&apos;re upgrading your laptop, decluttering furniture, or
            running a curated second-hand shop, Bechedaw.com gives you verified
            credibility, analytics, and secure online payouts.
          </p>
          <div className="pt-2">
            <Button size="lg" asChild>
              <Link href={ctaHref}>
                {ctaText} <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: "Verified Trust Badge",
            desc: "Approved sellers earn verified badges and buyer review scores that convert browsers into confident buyers.",
          },
          {
            icon: TrendingUp,
            title: "Seller Analytics Dashboard",
            desc: "Track active, pending, and sold listings, monitor views, manage shipments, and review monthly sales revenue.",
          },
          {
            icon: CheckCircle2,
            title: "Zero Payment Hassle",
            desc: "Buyers pay securely online via Stripe before you ship — no fake orders or unreliable cash meetups.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-[#0F766E] mb-4">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-base font-bold text-slate-900">{item.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
