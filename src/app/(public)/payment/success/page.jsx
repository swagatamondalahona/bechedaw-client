"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Download,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { downloadOrderReceiptPDF } from "@/lib/receipt-pdf";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatBDT } from "@/lib/utils";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { user, loading: authLoading } = useAuth();

  const [status, setStatus] = useState("verifying"); // verifying | success | error
  const [errorMsg, setErrorMsg] = useState("");
  const [orderData, setOrderData] = useState(null);

  useEffect(() => {
    if (authLoading) return;
    if (!sessionId) {
      setStatus("error");
      setErrorMsg("Missing Stripe checkout session ID.");
      return;
    }

    let cancelled = false;

    async function verify() {
      try {
        const res = await apiRequest("/api/payments/verify-session", {
          method: "POST",
          body: { sessionId },
        });
        if (cancelled) return;

        // Fetch full populated order for PDF receipt
        const orderId = res.data?.order?._id;
        if (orderId) {
          const fullOrderRes = await apiRequest(`/api/orders/${orderId}`);
          if (!cancelled) {
            setOrderData(fullOrderRes.data);
          }
        } else {
          setOrderData(res.data?.order || null);
        }
        setStatus("success");
      } catch (err) {
        if (!cancelled) {
          setStatus("error");
          setErrorMsg(err.message || "Payment verification failed.");
        }
      }
    }

    verify();
    return () => {
      cancelled = true;
    };
  }, [sessionId, authLoading]);

  const ordersPath =
    user?.role === "seller"
      ? "/dashboard/seller/purchases"
      : "/dashboard/user/orders";

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <Card className="shadow-sm">
        <CardContent className="p-8 text-center space-y-5">
          {status === "verifying" && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-[#0F766E]">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Verifying Your Payment...
              </h1>
              <p className="text-sm text-slate-600">
                Please wait while we verify your transaction directly with Stripe
                and confirm your order.
              </p>
            </>
          )}

          {status === "success" && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Payment Confirmed!
              </h1>
              <p className="text-sm text-slate-600">
                Your order has been confirmed and the seller has been notified
                to prepare shipment.
              </p>

              {orderData && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Item</span>
                    <span className="font-semibold text-slate-900 truncate max-w-[240px]">
                      {orderData.listingSnapshot?.title ||
                        orderData.listingId?.title}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Amount Paid</span>
                    <span className="font-bold text-[#0F766E]">
                      {formatBDT(orderData.amount)}
                    </span>
                  </div>
                  {orderData.payment?.transactionId && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Transaction ID</span>
                      <span className="font-mono text-xs font-semibold text-slate-800">
                        {orderData.payment.transactionId}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
                {orderData && (
                  <Button
                    variant="outline"
                    onClick={() => downloadOrderReceiptPDF(orderData)}
                  >
                    <Download className="h-4 w-4" /> Download PDF Receipt
                  </Button>
                )}
                <Button asChild>
                  <Link
                    href={
                      orderData?._id && user?.role !== "seller"
                        ? `/dashboard/user/orders/${orderData._id}`
                        : ordersPath
                    }
                  >
                    <ShoppingBag className="h-4 w-4" /> View Order{" "}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </>
          )}

          {status === "error" && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <XCircle className="h-9 w-9" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Verification Failed
              </h1>
              <p className="text-sm text-rose-700">{errorMsg}</p>
              <div className="flex justify-center gap-3 pt-2">
                <Button variant="outline" asChild>
                  <Link href={ordersPath}>View My Orders</Link>
                </Button>
                <Button asChild>
                  <Link href="/listings">Back to Marketplace</Link>
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#0F766E]" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
