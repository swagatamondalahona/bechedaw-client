"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Star,
  Clock,
  MapPin,
  Store,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { downloadOrderReceiptPDF } from "@/lib/receipt-pdf";
import { ReviewModal } from "@/components/dashboard/ReviewModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  cn,
  formatBDT,
  formatDateTime,
  getStatusBadgeClass,
} from "@/lib/utils";

export default function OrderDetailsPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundReason, setRefundReason] = useState("");
  const [busy, setBusy] = useState(false);

  const fetchOrder = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await apiRequest(`/api/orders/${id}`);
      setOrder(res.data);
    } catch (err) {
      toast.error(err.message || "Could not load order details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleMarkDelivered = async () => {
    setBusy(true);
    try {
      await apiRequest(`/api/orders/${id}/deliver`, { method: "PATCH" });
      toast.success("Order marked as delivered!");
      fetchOrder();
    } catch (err) {
      toast.error(err.message || "Failed to update status.");
    } finally {
      setBusy(false);
    }
  };

  const handleRequestRefund = async (e) => {
    e.preventDefault();
    if (refundReason.trim().length < 5) {
      toast.error("Please describe the reason for your refund request.");
      return;
    }
    setBusy(true);
    try {
      await apiRequest(`/api/orders/${id}/refund-request`, {
        method: "POST",
        body: { reason: refundReason.trim() },
      });
      toast.success("Refund request sent to Admin for review.");
      setRefundOpen(false);
      setRefundReason("");
      fetchOrder();
    } catch (err) {
      toast.error(err.message || "Could not submit refund request.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="py-16 text-center">
        <p className="text-slate-600">Order not found or unauthorized.</p>
        <Button className="mt-4" asChild>
          <Link href="/dashboard/user/orders">Back to Orders</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/user/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0F766E] mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to My Orders
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Order #{String(order._id).slice(-8).toUpperCase()}
          </h1>
          <p className="text-xs text-slate-500">
            Placed on {formatDateTime(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {order.paymentStatus === "paid" && (
            <Button
              variant="outline"
              onClick={() => {
                downloadOrderReceiptPDF(order);
                toast.success("PDF Receipt downloaded!");
              }}
            >
              <Download className="h-4 w-4" /> Download Receipt
            </Button>
          )}
          {order.status === "shipped" && (
            <Button onClick={handleMarkDelivered} disabled={busy}>
              <CheckCircle2 className="h-4 w-4" /> Mark as Delivered
            </Button>
          )}
          {order.status === "delivered" && !order.review && (
            <Button variant="accent" onClick={() => setReviewOpen(true)}>
              <Star className="h-4 w-4" /> Leave a Review
            </Button>
          )}
          {order.paymentStatus === "paid" &&
            !order.refundRequested &&
            order.status !== "refunded" && (
              <Button
                variant="ghost"
                className="text-rose-600 hover:bg-rose-50"
                onClick={() => setRefundOpen(true)}
              >
                <RotateCcw className="h-4 w-4" /> Request Refund
              </Button>
            )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          {/* Item & Payment Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Item &amp; Payment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <img
                  src={
                    order.listingSnapshot?.image ||
                    order.listingId?.images?.[0] ||
                    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80"
                  }
                  alt={order.listingSnapshot?.title}
                  className="h-24 w-28 rounded-xl object-cover border border-slate-200 shrink-0"
                />
                <div className="space-y-1.5 min-w-0">
                  <p className="text-base font-bold text-slate-900">
                    {order.listingSnapshot?.title || order.listingId?.title}
                  </p>
                  <p className="text-lg font-extrabold text-[#0F766E]">
                    {formatBDT(order.amount)}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                        getStatusBadgeClass(order.status)
                      )}
                    >
                      Order: {order.status}
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                        getStatusBadgeClass(order.paymentStatus)
                      )}
                    >
                      Payment: {order.paymentStatus}
                    </span>
                  </div>
                </div>
              </div>

              {order.payment && (
                <div className="rounded-lg bg-slate-50 p-3.5 text-xs grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <span className="text-slate-500 block">Transaction ID</span>
                    <span className="font-mono font-bold text-slate-800">
                      {order.payment.transactionId}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Method</span>
                    <span className="font-semibold uppercase text-slate-800">
                      {order.payment.method}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Verified At</span>
                    <span className="font-semibold text-slate-800">
                      {formatDateTime(order.payment.createdAt)}
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Order Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="h-4 w-4 text-[#0F766E]" /> Order Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="relative border-l border-slate-200 ml-2.5 space-y-5">
                {(order.timeline || []).map((ev, i) => (
                  <li key={i} className="ml-5">
                    <span className="absolute -left-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#0F766E] ring-4 ring-white" />
                    <p className="text-sm font-bold capitalize text-slate-900">
                      {ev.status.replace("_", " ")}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">{ev.note}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {formatDateTime(ev.at)}
                    </p>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          {order.review && (
            <Card className="border-emerald-200 bg-emerald-50/40">
              <CardHeader>
                <CardTitle className="text-base">Your Submitted Review</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5 text-sm">
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: order.review.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-slate-700">{order.review.comment}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Info Column */}
        <div className="lg:col-span-4 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Store className="h-4 w-4 text-[#0F766E]" /> Seller Information
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1 text-slate-600">
              <p className="font-bold text-slate-900">
                {order.sellerId?.businessName || order.sellerId?.name}
              </p>
              <p>{order.sellerId?.email}</p>
              {order.sellerId?.phone && <p>{order.sellerId.phone}</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4 text-[#0F766E]" /> Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1 text-slate-600">
              <p className="font-bold text-slate-900">
                {order.shippingAddress?.fullName}
              </p>
              <p>{order.shippingAddress?.phone}</p>
              <p>{order.shippingAddress?.street}</p>
              <p>
                {order.shippingAddress?.city}
                {order.shippingAddress?.postalCode
                  ? ` - ${order.shippingAddress.postalCode}`
                  : ""}
              </p>
              {order.shippingAddress?.notes && (
                <p className="text-xs italic text-slate-500 pt-1">
                  Note: {order.shippingAddress.notes}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ReviewModal
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        order={order}
        onSubmitted={fetchOrder}
      />

      <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request a Refund</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRequestRefund} className="space-y-4">
            <Textarea
              placeholder="Explain why you are requesting a refund (e.g. item not as described, not shipped)..."
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              required
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRefundOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="destructive" disabled={busy}>
                Submit Refund Request
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
