"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  PackageOpen,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/select";
import { ListingCard } from "@/components/listings/ListingCard";
import { ListingSkeleton } from "@/components/listings/ListingSkeleton";

function BrowseListingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [condition, setCondition] = useState(searchParams.get("condition") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 8,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  // Sync URL search param if navigated from Navbar
  useEffect(() => {
    const urlSearch = searchParams.get("search") || "";
    const urlCategory = searchParams.get("category") || "";
    setSearch(urlSearch);
    setCategory(urlCategory);
    setPage(Number(searchParams.get("page")) || 1);
  }, [searchParams]);

  useEffect(() => {
    apiRequest("/api/categories", { auth: false })
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (category) qs.set("category", category);
      if (minPrice !== "") qs.set("minPrice", minPrice);
      if (maxPrice !== "") qs.set("maxPrice", maxPrice);
      if (condition) qs.set("condition", condition);
      if (location.trim()) qs.set("location", location.trim());
      if (sort) qs.set("sort", sort);
      qs.set("page", String(page));
      qs.set("limit", "8");

      const res = await apiRequest(`/api/listings?${qs.toString()}`, {
        auth: false,
      });
      setListings(res.data || []);
      setLocations(res.locations || []);
      setPagination(
        res.pagination || { total: 0, page: 1, limit: 8, totalPages: 1 }
      );
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, minPrice, maxPrice, condition, location, sort, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchListings();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchListings]);

  const handleResetFilters = () => {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setCondition("");
    setLocation("");
    setSort("newest");
    setPage(1);
    router.replace("/listings");
  };

  const hasActiveFilters = Boolean(
    search || category || minPrice || maxPrice || condition || location
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
            Marketplace Catalog
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
            Browse Pre-Owned Listings
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Showing {listings.length} of {pagination.total} verified items
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            className="lg:hidden"
            onClick={() => setShowFiltersMobile((s) => !s)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            {showFiltersMobile ? "Hide Filters" : "Filters"}
          </Button>
          <div className="w-48">
            <NativeSelect
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort listings"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="popular">Sort: Most Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </NativeSelect>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Filter Sidebar */}
        <aside
          className={`lg:col-span-3 ${
            showFiltersMobile ? "block" : "hidden lg:block"
          }`}
        >
          <div className="sticky top-22 rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Filter Listings
              </h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" /> Reset
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="browse-search">Keyword</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="browse-search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Title or description..."
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="filter-category">Category</Label>
              <NativeSelect
                id="filter-category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name} ({cat.listingCount || 0})
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <Label>Price Range (BDT)</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  min={0}
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => {
                    setMinPrice(e.target.value);
                    setPage(1);
                  }}
                />
                <Input
                  type="number"
                  min={0}
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="filter-condition">Condition</Label>
              <NativeSelect
                id="filter-condition"
                value={condition}
                onChange={(e) => {
                  setCondition(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">Any Condition</option>
                <option value="new">New</option>
                <option value="like-new">Like New</option>
                <option value="used">Used</option>
                <option value="refurbished">Refurbished</option>
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="filter-location">Location</Label>
              <Input
                id="filter-location"
                list="bechedaw-locations"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. Dhaka, Chattogram..."
              />
              <datalist id="bechedaw-locations">
                {locations.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>
          </div>
        </aside>

        {/* Results Grid & Pagination */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ListingSkeleton key={idx} />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
              <PackageOpen className="h-12 w-12 text-slate-400 mb-3" />
              <h3 className="text-lg font-bold text-slate-900">
                No matching listings found
              </h3>
              <p className="mt-1 max-w-md text-sm text-slate-500">
                Try adjusting your price range, location, or search keyword to
                discover more pre-owned items.
              </p>
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  className="mt-5"
                  onClick={handleResetFilters}
                >
                  Clear All Filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {listings.map((item) => (
                  <ListingCard key={item._id} listing={item} />
                ))}
              </div>

              {/* Pagination Controls */}
              {pagination.totalPages > 1 && (
                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
                  <p className="text-sm text-slate-600">
                    Page <strong>{pagination.page}</strong> of{" "}
                    <strong>{pagination.totalPages}</strong> ({pagination.total}{" "}
                    items)
                  </p>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => {
                        setPage((p) => Math.max(1, p - 1));
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      <ChevronLeft className="h-4 w-4" /> Prev
                    </Button>

                    {Array.from({ length: pagination.totalPages }).map((_, i) => {
                      const num = i + 1;
                      return (
                        <Button
                          key={num}
                          size="sm"
                          variant={num === page ? "default" : "outline"}
                          onClick={() => {
                            setPage(num);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          {num}
                        </Button>
                      );
                    })}

                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= pagination.totalPages}
                      onClick={() => {
                        setPage((p) => Math.min(pagination.totalPages, p + 1));
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      Next <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BrowseListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <ListingSkeleton key={i} />
          ))}
        </div>
      }
    >
      <BrowseListingsContent />
    </Suspense>
  );
}
