"use client";

import React, { useEffect, useState, useCallback } from "react";
import { RotateCcw, Eye, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  cn,
  formatBDT,
  formatDate,
  formatDateTime,
  getStatusBadgeClass,
} from "@/lib/utils";

export default function AdminManageOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [refundTarget, setRefundTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (status) qs.set("status", status);
      if (paymentStatus) qs.set("paymentStatus", paymentStatus);
      if (startDate) qs.set("startDate", startDate);
      if (endDate) qs.set("endDate", endDate);
      const res = await apiRequest(`/api/orders/admin/all?${qs.toString()}`);
      setOrders(res.data || []);
    } catch (err) {
      toast.error(err.message || "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, [search, status, paymentStatus, startDate, endDate]);

  useEffect(() => {
    const t = setTimeout(loadOrders, 200);
    return () => clearTimeout(t);
  }, [loadOrders]);

  const handleConfirmRefund = async () => {
    if (!refundTarget) return;
    setBusy(true);
    try {
      const res = await apiRequest(`/api/orders/admin/${refundTarget._id}/refund`, {
        method: "PATCH",
      });
      toast.success(res.message);
      setRefundTarget(null);
      loadOrders();
    } catch (err) {
      toast.error(err.message || "Refund failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Manage Orders</h1>
        <p className="text-sm text-slate-500">
          Inspect orders across the platform, filter by status or payment, and handle refund requests.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Input
          placeholder="Search order ID, user, or item..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-xs bg-white"
        />
        <div className="w-full sm:w-44">
          <NativeSelect
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All Order Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </NativeSelect>
        </div>
        <div className="w-full sm:w-40">
          <NativeSelect
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
          >
            <option value="">All Payments</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </NativeSelect>
        </div>
        <Input
          type="date"
          aria-label="Start date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="w-full sm:w-40 bg-white"
        />
        <Input
          type="date"
          aria-label="End date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="w-full sm:w-40 bg-white"
        />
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
            <p className="py-14 text-center text-sm text-slate-500">
              No orders found.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>Buyer / Seller</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <TableRow key={o._id}>
                    <TableCell className="font-mono text-xs font-semibold">
                      #{String(o._id).slice(-8).toUpperCase()}
                      {o.refundRequested && (
                        <Badge variant="warning" className="mt-1 block w-fit text-[10px]">
                          <AlertTriangle className="inline h-3 w-3 mr-0.5" /> Refund Req
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="font-semibold text-slate-900 max-w-[180px] truncate">
                      {o.listingSnapshot?.title || o.listingId?.title}
                    </TableCell>
                    <TableCell className="text-xs">
                      <p>
                        <strong>B:</strong> {o.buyerId?.name}
                      </p>
                      <p className="text-slate-500">
                        <strong>S:</strong>{" "}
                        {o.sellerId?.businessName || o.sellerId?.name}
                      </p>
                    </TableCell>
                    <TableCell className="font-bold text-slate-900">
                      {formatBDT(o.amount)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span
                          className={cn(
                            "w-fit rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize",
                            getStatusBadgeClass(o.status)
                          )}
                        >
                          {o.status}
                        </span>
                        <span
                          className={cn(
                            "w-fit rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize",
                            getStatusBadgeClass(o.paymentStatus)
                          )}
                        >
                          Pay: {o.paymentStatus}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-slate-500 whitespace-nowrap">
                      {formatDate(o.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedOrder(o)}
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </Button>
                        {o.paymentStatus === "paid" &&
                          o.status !== "refunded" && (
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => setRefundTarget(o)}
                            >
                              <RotateCcw className="h-3.5 w-3.5" /> Refund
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

      {/* Order Details Modal */}
      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Order #{String(selectedOrder?._id || "").slice(-8).toUpperCase()}
            </DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-3 text-sm">
              <p>
                <strong>Item:</strong> {selectedOrder.listingSnapshot?.title}
              </p>
              <p>
                <strong>Amount:</strong> {formatBDT(selectedOrder.amount)}
              </p>
              <p>
                <strong>Buyer:</strong> {selectedOrder.buyerId?.name} (
                {selectedOrder.buyerId?.email})
              </p>
              <p>
                <strong>Seller:</strong>{" "}
                {selectedOrder.sellerId?.businessName ||
                  selectedOrder.sellerId?.name}
              </p>
              <p>
                <strong>Shipping:</strong>{" "}
                {selectedOrder.shippingAddress?.street},{" "}
                {selectedOrder.shippingAddress?.city} (
                {selectedOrder.shippingAddress?.phone})
              </p>
              {selectedOrder.refundRequested && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <strong>Buyer Refund Reason:</strong>{" "}
                  {selectedOrder.refundReason}
                </div>
              )}
              <div className="border-t border-slate-100 pt-2 text-xs text-slate-500">
                Created: {formatDateTime(selectedOrder.createdAt)}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(refundTarget)}
        onOpenChange={(open) => !open && setRefundTarget(null)}
        title="Process Order Refund?"
        description={`Refund ${formatBDT(refundTarget?.amount)} for "${refundTarget?.listingSnapshot?.title}"? This will mark the payment and order as refunded and restore the listing.`}
        confirmLabel="Confirm Refund"
        onConfirm={handleConfirmRefund}
        loading={busy}
      />
    </div>
  );
}
