"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Star, MessageSquarePlus } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { ReviewModal } from "@/components/dashboard/ReviewModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";

export default function UserReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewOrder, setReviewOrder] = useState(null);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/api/reviews/my-reviews");
      setReviews(res.data || []);
      setPendingOrders(res.pendingReviewOrders || []);
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Reviews</h1>
        <p className="text-sm text-slate-500">
          Reviews can only be submitted for delivered orders (one review per order).
        </p>
      </div>

      {/* Delivered Orders Awaiting Review */}
      {pendingOrders.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageSquarePlus className="h-4 w-4 text-amber-600" />
              Delivered Orders Ready to Review ({pendingOrders.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-amber-200/60">
            {pendingOrders.map((order) => (
              <div
                key={order._id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {order.listingSnapshot?.title || order.listingId?.title}
                  </p>
                  <p className="text-xs text-slate-600">
                    Seller: {order.sellerId?.businessName || order.sellerId?.name}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="accent"
                  onClick={() => setReviewOrder(order)}
                >
                  <Star className="h-3.5 w-3.5" /> Write Review
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Submitted Reviews */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Submitted Reviews ({reviews.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              You haven&apos;t submitted any reviews yet.
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="rounded-xl border border-slate-200 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {rev.listingId?.title || "Purchased Item"}
                      </p>
                      <p className="text-xs text-slate-500">
                        Seller: {rev.sellerId?.businessName || rev.sellerId?.name} •{" "}
                        {formatDate(rev.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-slate-700">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ReviewModal
        open={Boolean(reviewOrder)}
        onOpenChange={(open) => !open && setReviewOrder(null)}
        order={reviewOrder}
        onSubmitted={loadReviews}
      />
    </div>
  );
}
