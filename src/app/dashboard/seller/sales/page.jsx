"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Truck, CheckCircle2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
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

export default function SellerSalesPage() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSales = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/api/orders/my-sales");
      setSales(res.data || []);
    } catch (err) {
      toast.error(err.message || "Could not load sales.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSales();
  }, [loadSales]);

  const handleMarkShipped = async (orderId) => {
    try {
      await apiRequest(`/api/orders/${orderId}/ship`, { method: "PATCH" });
      toast.success("Order marked as shipped! Buyer has been notified.");
      loadSales();
    } catch (err) {
      toast.error(err.message || "Could not mark shipped.");
    }
  };

  const handleMarkDelivered = async (orderId) => {
    try {
      await apiRequest(`/api/orders/${orderId}/deliver`, { method: "PATCH" });
      toast.success("Order marked as delivered.");
      loadSales();
    } catch (err) {
      toast.error(err.message || "Could not mark delivered.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          My Sales (Seller View)
        </h1>
        <p className="text-sm text-slate-500">
          Manage incoming buyer orders and update shipping &amp; delivery statuses.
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
          ) : sales.length === 0 ? (
            <div className="py-16 text-center px-4">
              <ShoppingBag className="mx-auto h-10 w-10 text-slate-300 mb-3" />
              <p className="text-sm font-semibold text-slate-700">
                No sales orders received yet
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Buyer &amp; Shipping</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sales.map((order) => (
                  <TableRow key={order._id}>
                    <TableCell>
                      <span className="font-mono text-xs font-semibold text-slate-700 block">
                        #{String(order._id).slice(-8).toUpperCase()}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatDate(order.createdAt)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <p className="font-semibold text-slate-900 max-w-[190px] truncate">
                        {order.listingSnapshot?.title || order.listingId?.title}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs">
                      <p className="font-semibold text-slate-900">
                        {order.shippingAddress?.fullName || order.buyerId?.name}
                      </p>
                      <p className="text-slate-500">
                        {order.shippingAddress?.phone || order.buyerId?.phone}
                      </p>
                      <p className="text-slate-500 max-w-[200px] truncate">
                        {order.shippingAddress?.street},{" "}
                        {order.shippingAddress?.city}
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
                    <TableCell className="text-right">
                      {order.paymentStatus === "paid" &&
                        order.status === "confirmed" && (
                          <Button
                            size="sm"
                            onClick={() => handleMarkShipped(order._id)}
                          >
                            <Truck className="h-3.5 w-3.5" /> Mark Shipped
                          </Button>
                        )}
                      {order.paymentStatus === "paid" &&
                        order.status === "shipped" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleMarkDelivered(order._id)}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Mark Delivered
                          </Button>
                        )}
                      {["delivered", "cancelled", "refunded", "pending"].includes(
                        order.status
                      ) && (
                        <span className="text-xs text-slate-400 capitalize">
                          {order.status === "pending"
                            ? "Awaiting payment"
                            : "Completed"}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
