"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { PlusCircle, Pencil, Trash2, Eye, Package } from "lucide-react";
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

export default function SellerListingsPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (statusFilter) qs.set("status", statusFilter);
      const res = await apiRequest(`/api/listings/seller/me?${qs.toString()}`);
      setListings(res.data || []);
    } catch (err) {
      toast.error(err.message || "Could not load your listings.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const t = setTimeout(loadListings, 180);
    return () => clearTimeout(t);
  }, [loadListings]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/listings/${deleteTarget._id}`, {
        method: "DELETE",
      });
      toast.success("Listing deleted.");
      setDeleteTarget(null);
      loadListings();
    } catch (err) {
      toast.error(err.message || "Could not delete listing.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Listings</h1>
          <p className="text-sm text-slate-500">
            Manage your pre-owned inventory. New listings go live after admin approval.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/seller/listings/create">
            <PlusCircle className="h-4 w-4" /> Create Listing
          </Link>
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Search your listings..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-xs bg-white"
        />
        <div className="w-full sm:w-48">
          <NativeSelect
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="pending">Pending Approval</option>
            <option value="sold">Sold</option>
            <option value="rejected">Rejected</option>
          </NativeSelect>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="py-16 text-center px-4">
              <Package className="mx-auto h-10 w-10 text-slate-300 mb-3" />
              <p className="text-sm font-semibold text-slate-700">
                No listings found
              </p>
              <Button className="mt-4" size="sm" asChild>
                <Link href="/dashboard/seller/listings/create">
                  Publish Your First Listing
                </Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Views</TableHead>
                  <TableHead>Created</TableHead>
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
                          <p className="font-semibold text-slate-900 truncate max-w-[220px]">
                            {item.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.categoryId?.name || "Category"} • {item.location}
                          </p>
                        </div>
                      </div>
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
                      {item.status === "rejected" && item.rejectionReason && (
                        <p className="mt-1 text-[11px] text-rose-600 max-w-[180px] truncate">
                          {item.rejectionReason}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                        <Eye className="h-3.5 w-3.5" /> {item.views || 0}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-slate-500 whitespace-nowrap">
                      {formatDate(item.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/listings/${item._id}`}>
                            <Eye className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                        {item.status !== "sold" && (
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/dashboard/seller/listings/${item._id}/edit`}>
                              <Pencil className="h-3.5 w-3.5" /> Edit
                            </Link>
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50"
                          onClick={() => setDeleteTarget(item)}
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
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Listing?"
        description={`Are you sure you want to remove "${deleteTarget?.title}"? Historical order records will remain intact.`}
        confirmLabel="Delete Listing"
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
    </div>
  );
}
