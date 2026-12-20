"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { Button } from "@/components/ui/button";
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
import { formatDate } from "@/lib/utils";

export default function AdminManageReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/api/reviews/admin/all");
      setReviews(res.data || []);
    } catch (err) {
      toast.error(err.message || "Could not load reviews.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await apiRequest(`/api/reviews/admin/${deleteTarget._id}`, {
        method: "DELETE",
      });
      toast.success("Review removed.");
      setDeleteTarget(null);
      loadReviews();
    } catch (err) {
      toast.error(err.message || "Could not delete review.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Manage Reviews
        </h1>
        <p className="text-sm text-slate-500">
          Audit community reviews and remove abusive or fraudulent feedback.
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <p className="py-14 text-center text-sm text-slate-500">
              No reviews submitted on the platform yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reviewer</TableHead>
                  <TableHead>Seller &amp; Item</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Comment</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reviews.map((rev) => (
                  <TableRow key={rev._id}>
                    <TableCell className="text-xs">
                      <p className="font-semibold text-slate-900">
                        {rev.reviewerId?.name}
                      </p>
                      <p className="text-slate-500">{rev.reviewerId?.email}</p>
                    </TableCell>
                    <TableCell className="text-xs">
                      <p className="font-semibold text-slate-900 truncate max-w-[180px]">
                        {rev.listingId?.title || "Item"}
                      </p>
                      <p className="text-slate-500">
                        {rev.sellerId?.businessName || rev.sellerId?.name}
                      </p>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                        <Star className="h-3.5 w-3.5 fill-current" />{" "}
                        {rev.rating}/5
                      </span>
                    </TableCell>
                    <TableCell className="max-w-sm text-xs text-slate-700">
                      {rev.comment}
                    </TableCell>
                    <TableCell className="text-xs text-slate-500 whitespace-nowrap">
                      {formatDate(rev.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-rose-600 hover:bg-rose-50"
                        onClick={() => setDeleteTarget(rev)}
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </Button>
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
        title="Remove Review?"
        description="Permanently delete this review from the platform?"
        confirmLabel="Remove Review"
        onConfirm={handleConfirmDelete}
        loading={busy}
      />
    </div>
  );
}
