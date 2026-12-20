"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Receipt, Eye } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
  formatDateTime,
  getStatusBadgeClass,
} from "@/lib/utils";

export function PaymentHistoryView({
  endpoint = "/api/payments/my-payments",
  title = "Payment History",
  subtitle = "Verified transaction records for your orders on Bechedaw.com.",
  mode = "buyer",
}) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest(endpoint)
      .then((res) => setPayments(res.data || []))
      .catch((err) => toast.error(err.message || "Could not load payment history."))
      .finally(() => setLoading(false));
  }, [endpoint]);

  const totalPaid = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{title}</h1>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
        <div className="rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-2 text-sm">
          <span className="text-slate-600">
            {mode === "seller" ? "Total Verified Sales:" : "Total Paid:"}{" "}
          </span>
          <strong className="text-[#0F766E]">{formatBDT(totalPaid)}</strong>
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
          ) : payments.length === 0 ? (
            <div className="py-16 text-center px-4">
              <Receipt className="mx-auto h-10 w-10 text-slate-300 mb-3" />
              <p className="text-sm font-semibold text-slate-700">
                No payment transactions yet
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>{mode === "seller" ? "Buyer" : "Seller"}</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Order</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((txn) => {
                  const orderId = txn.orderId?._id || txn.orderId;
                  return (
                    <TableRow key={txn._id}>
                      <TableCell className="font-mono text-xs font-bold text-slate-800">
                        {txn.transactionId}
                      </TableCell>
                      <TableCell className="font-semibold text-slate-900 max-w-[200px] truncate">
                        {txn.orderId?.listingSnapshot?.title || "Marketplace Item"}
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">
                        {mode === "seller"
                          ? txn.buyerId?.name || "Buyer"
                          : txn.sellerId?.businessName ||
                            txn.sellerId?.name ||
                            "Seller"}
                      </TableCell>
                      <TableCell className="font-bold text-slate-900">
                        {formatBDT(txn.amount)}
                      </TableCell>
                      <TableCell className="uppercase text-xs font-semibold text-slate-600">
                        {txn.method}
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                            getStatusBadgeClass(txn.status)
                          )}
                        >
                          {txn.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-slate-500 whitespace-nowrap">
                        {formatDateTime(txn.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        {orderId && (
                          <Button size="sm" variant="outline" asChild>
                            <Link href={`/dashboard/user/orders/${orderId}`}>
                              <Eye className="h-3.5 w-3.5" /> View
                            </Link>
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
