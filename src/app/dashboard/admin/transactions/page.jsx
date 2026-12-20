"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Banknote, CheckCircle2, RotateCcw, Clock } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { StatCard } from "@/components/dashboard/StatCard";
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
import { cn, formatBDT, formatDateTime, getStatusBadgeClass } from "@/lib/utils";

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (status) qs.set("status", status);
      if (search.trim()) qs.set("search", search.trim());
      const res = await apiRequest(`/api/payments/admin/all?${qs.toString()}`);
      setTransactions(res.data || []);
      setSummary(res.summary || null);
    } catch (err) {
      toast.error(err.message || "Could not load transactions.");
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  useEffect(() => {
    const t = setTimeout(loadTransactions, 180);
    return () => clearTimeout(t);
  }, [loadTransactions]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Manage Transactions
        </h1>
        <p className="text-sm text-slate-500">
          Monitor platform-wide Stripe payment records and verified revenue.
        </p>
      </div>

      {summary && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Verified Paid Revenue"
            value={formatBDT(summary.paidRevenue)}
            icon={Banknote}
            accent="emerald"
          />
          <StatCard
            title="Successful Payments"
            value={summary.paidCount}
            icon={CheckCircle2}
            accent="teal"
          />
          <StatCard
            title="Refunded Volume"
            value={formatBDT(summary.refundedAmount)}
            icon={RotateCcw}
            accent="rose"
          />
          <StatCard
            title="Pending / Failed"
            value={`${summary.pendingCount} / ${summary.failedCount}`}
            icon={Clock}
            accent="amber"
          />
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Search Transaction ID..."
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
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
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
          ) : transactions.length === 0 ? (
            <p className="py-14 text-center text-sm text-slate-500">
              No payment transactions recorded yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Buyer</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((txn) => (
                  <TableRow key={txn._id}>
                    <TableCell className="font-mono text-xs font-bold text-slate-800">
                      {txn.transactionId}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-600">
                      #{String(txn.orderId?._id || txn.orderId).slice(-8).toUpperCase()}
                    </TableCell>
                    <TableCell className="text-xs">
                      <p className="font-semibold text-slate-900">
                        {txn.buyerId?.name}
                      </p>
                      <p className="text-slate-500">{txn.buyerId?.email}</p>
                    </TableCell>
                    <TableCell className="text-xs">
                      <p className="font-semibold text-slate-900">
                        {txn.sellerId?.businessName || txn.sellerId?.name}
                      </p>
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
