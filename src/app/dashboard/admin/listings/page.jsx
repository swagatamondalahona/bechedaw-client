"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  Sparkles,
  Trash2,
  Eye,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, formatBDT, formatDate, getStatusBadgeClass } from "@/lib/utils";

export default function AdminManageListingsPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [removeTarget, setRemoveTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (status) qs.set("status", status);
      if (sort) qs.set("sort", sort);
      const res = await apiRequest(`/api/listings/admin/all?${qs.toString()}`);
      setListings(res.data || []);
    } catch (err) {
      toast.error(err.message || "Could not load listings.");
    } finally {
      setLoading(false);
    }
  }, [search, status, sort]);

  useEffect(() => {
    const t = setTimeout(loadListings, 180);
    return () => clearTimeout(t);
  }, [loadListings]);

  const handleModerate = async (id, decision) => {
    try {
      const res = await apiRequest(`/api/listings/admin/${id}/moderate`, {
        method: "PATCH",
        body: {
          decision,
          rejectionReason:
            decision === "rejected"
              ? "Listing did not meet quality or policy guidelines."
              : "",
        },
      });
      toast.success(res.message);
      loadListings();
    } catch (err) {
      toast.error(err.message || "Moderation failed.");
    }
  };

  const handleToggleFeature = async (id) => {
    try {
      const res = await apiRequest(`/api/listings/admin/${id}/feature`, {
        method: "PATCH",
      });
      toast.success(res.message);
      loadListings();
    } catch (err) {
      toast.error(err.message || "Could not toggle featured status.");
    }
  };

  const handleConfirmRemove = async () => {
    if (!removeTarget) return;
    setBusy(true);
    try {
      await apiRequest(`/api/listings/admin/${removeTarget._id}`, {
        method: "DELETE",
      });
      toast.success("Listing removed.");
      setRemoveTarget(null);
      loadListings();
    } catch (err) {
      toast.error(err.message || "Could not remove listing.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Manage Listings
        </h1>
        <p className="text-sm text-slate-500">
          Approve or reject pending listings, promote featured items, and remove inappropriate content.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Search title or city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-xs bg-white"
        />
        <div className="w-full sm:w-44">
          <NativeSelect
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="sold">Sold</option>
            <option value="rejected">Rejected</option>
          </NativeSelect>
        </div>
        <div className="w-full sm:w-44">
          <NativeSelect value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="popular">Most Viewed</option>
            <option value="price_asc">Price Low-High</option>
            <option value="price_desc">Price High-Low</option>
          </NativeSelect>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <p className="py-14 text-center text-sm text-slate-500">
              No listings match your criteria.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Listing</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Featured</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {listings.map((item) => (
                  <TableRow key={item._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <img
                          src={item.images?.[0]}
                          alt={item.title}
                          className="h-11 w-14 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate max-w-[200px]">
                            {item.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.categoryId?.name} • {item.location} •{" "}
                            {formatDate(item.createdAt)}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs">
                      <p className="font-semibold text-slate-800">
                        {item.sellerId?.businessName || item.sellerId?.name}
                      </p>
                      <p className="text-slate-500">{item.sellerId?.email}</p>
                    </TableCell>
                    <TableCell className="font-bold text-slate-900">
                      {formatBDT(item.price)}
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                          getStatusBadgeClass(item.status)
                        )}
                      >
                        {item.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant={item.isFeatured ? "accent" : "outline"}
                        disabled={!["active", "approved"].includes(item.status)}
                        onClick={() => handleToggleFeature(item._id)}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {item.isFeatured ? "Featured" : "Feature"}
                      </Button>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5 flex-wrap">
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/listings/${item._id}`}>
                            <Eye className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                        {item.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleModerate(item._id, "approved")}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleModerate(item._id, "rejected")}
                            >
                              <XCircle className="h-3.5 w-3.5" /> Reject
                            </Button>
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-rose-600 hover:bg-rose-50"
                          onClick={() => setRemoveTarget(item)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
        title="Remove Listing?"
        description={`Remove "${removeTarget?.title}" from the marketplace and notify the seller?`}
        confirmLabel="Remove Listing"
        onConfirm={handleConfirmRemove}
        loading={busy}
      />
    </div>
  );
}
