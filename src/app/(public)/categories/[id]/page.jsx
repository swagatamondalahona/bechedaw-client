"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, PackageOpen } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ListingCard } from "@/components/listings/ListingCard";
import { ListingSkeleton } from "@/components/listings/ListingSkeleton";

export default function CategoryDetailsPage() {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      apiRequest(`/api/categories/${id}`, { auth: false }),
      apiRequest(`/api/listings?category=${id}&limit=24`, { auth: false }),
    ])
      .then(([catRes, listRes]) => {
        setCategory(catRes.data);
        setListings(listRes.data || []);
      })
      .catch(() => {
        setCategory(null);
        setListings([]);
      })
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/categories"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F766E] mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> All Categories
      </Link>

      {loading ? (
        <div className="space-y-6">
          <Skeleton className="h-36 w-full rounded-2xl" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ListingSkeleton key={i} />
            ))}
          </div>
        </div>
      ) : !category ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
          <h1 className="text-xl font-bold text-slate-900">Category not found</h1>
          <Button className="mt-4" asChild>
            <Link href="/categories">Browse All Categories</Link>
          </Button>
        </div>
      ) : (
        <>
          <div className="relative mb-10 overflow-hidden rounded-2xl bg-slate-900 px-6 py-10 text-white sm:px-10">
            {category.image && (
              <img
                src={category.image}
                alt={category.name}
                className="absolute inset-0 h-full w-full object-cover opacity-35"
              />
            )}
            <div className="relative z-10 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-teal-300">
                Category
              </p>
              <h1 className="mt-1 text-3xl font-extrabold">{category.name}</h1>
              <p className="mt-2 text-sm text-slate-200">
                {category.description || "Verified pre-owned listings in this category."}
              </p>
            </div>
          </div>

          {listings.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <PackageOpen className="h-10 w-10 text-slate-400 mb-3" />
              <h2 className="text-base font-bold text-slate-900">
                No active listings in {category.name} yet
              </h2>
              <Button className="mt-4" variant="outline" asChild>
                <Link href="/listings">Browse All Marketplace Items</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {listings.map((item) => (
                <ListingCard key={item._id} listing={item} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
