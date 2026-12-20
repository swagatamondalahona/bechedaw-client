"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Eye,
  Download,
  CheckCircle2,
  Star,
  CreditCard,
  XCircle,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { downloadOrderReceiptPDF } from "@/lib/receipt-pdf";
import { ReviewModal } from "@/components/dashboard/ReviewModal";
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
import { cn, formatBDT, formatDate, getStatusBadgeClass } from "@/lib/utils";

export function BuyerOrdersView({ title = "My Orders", subtitle = "View order history, download PDF receipts, confirm deliveries, and leave reviews." }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewOrder, setReviewOrder] = useState(null);
  const [cancelOrder, setCancelOrder] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/api/orders/my-orders");
      setOrders(res.data || []);
    } catch (err) {
      toast.error(err.message || "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleMarkDelivered = async (orderId) => {
    try {
      await apiRequest(`/api/orders/${orderId}/deliver`, { method: "PATCH" });
      toast.success("Order marked as delivered! You can now leave a review.");
      loadOrders();
    } catch (err) {
      toast.error(err.message || "Could not update order.");
    }
  };

  const handlePayNow = async (orderId) => {
    try {
      const res = await apiRequest("/api/payments/create-checkout-session", {
        method: "POST",
        body: { orderId },
      });
      if (res.data?.checkoutUrl) {
        window.location.href = res.data.checkoutUrl;
      }
    } catch (err) {
      toast.error(err.message || "Could not initiate Stripe checkout.");
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelOrder) return;
    setActionLoading(true);
    try {
      await apiRequest(`/api/orders/${cancelOrder._id}/cancel`, {
        method: "PATCH",
      });
      toast.success("Order cancelled.");
      setCancelOrder(null);
      loadOrders();
    } catch (err) {
      toast.error(err.message || "Could not cancel order.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDownloadReceipt = async (order) => {
    try {
      const res = await apiRequest(`/api/orders/${order._id}`);
      downloadOrderReceiptPDF(res.data || order);
      toast.success("Receipt PDF downloaded.");
    } catch {
      downloadOrderReceiptPDF(order);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">{title}</h1>
        <p className="text-sm text-slate-500">{subtitle}</p>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="py-16 text-center px-4">
              <ShoppingBag className="mx-auto h-10 w-10 text-slate-300 mb-3" />
              <p className="text-sm font-semibold text-slate-700">No orders yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Browse the marketplace to place your first verified order.
              </p>
              <Button className="mt-4" size="sm" asChild>
                <Link href="/listings">Browse Listings</Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Listing</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Order Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order._id}>
                    <TableCell className="font-mono text-xs font-semibold text-slate-600">
                      #{String(order._id).slice(-8).toUpperCase()}
                    </TableCell>
                    <TableCell>
                      <p className="font-semibold text-slate-900 max-w-[220px] truncate">
                        {order.listingSnapshot?.title || order.listingId?.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.sellerId?.businessName || order.sellerId?.name}
                      </p>
                    </TableCell>
                    <TableCell className="font-bold text-slate-900">
                      {formatBDT(order.amount)}
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                          getStatusBadgeClass(order.paymentStatus)
                        )}
                      >
                        {order.paymentStatus}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                          getStatusBadgeClass(order.status)
                        )}
                      >
                        {order.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-slate-500 whitespace-nowrap">
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/dashboard/user/orders/${order._id}`}>
                            <Eye className="h-3.5 w-3.5" /> Details
                          </Link>
                        </Button>

                        {order.paymentStatus === "unpaid" &&
                          order.status === "pending" && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handlePayNow(order._id)}
                              >
                                <CreditCard className="h-3.5 w-3.5" /> Pay
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-rose-600 hover:bg-rose-50"
                                onClick={() => setCancelOrder(order)}
                              >
                                <XCircle className="h-3.5 w-3.5" />
                              </Button>
                            </>
                          )}

                        {order.paymentStatus === "paid" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDownloadReceipt(order)}
                            title="Download PDF Receipt"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </Button>
                        )}

                        {order.status === "shipped" && (
                          <Button
                            size="sm"
                            onClick={() => handleMarkDelivered(order._id)}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Delivered
                          </Button>
                        )}

                        {order.status === "delivered" && !order.review && (
                          <Button
                            size="sm"
                            variant="accent"
                            onClick={() => setReviewOrder(order)}
                          >
                            <Star className="h-3.5 w-3.5" /> Review
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <ReviewModal
        open={Boolean(reviewOrder)}
        onOpenChange={(open) => !open && setReviewOrder(null)}
        order={reviewOrder}
        onSubmitted={loadOrders}
      />

      <ConfirmDialog
        open={Boolean(cancelOrder)}
        onOpenChange={(open) => !open && setCancelOrder(null)}
        title="Cancel Unpaid Order?"
        description="This will permanently cancel your unpaid order. You will not be able to pay for it afterward."
        confirmLabel="Yes, Cancel Order"
        onConfirm={handleConfirmCancel}
        loading={actionLoading}
      />
    </div>
  );
}
