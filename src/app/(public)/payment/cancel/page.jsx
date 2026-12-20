"use client";

import Link from "next/link";
import { AlertCircle, ArrowLeft, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <Card>
        <CardContent className="p-8 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <AlertCircle className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Payment Cancelled
          </h1>
          <p className="text-sm text-slate-600">
            No charges were made. You can retry payment anytime from your orders
            page or continue browsing Bechedaw.com.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard/user/orders">
                <ShoppingBag className="h-4 w-4" /> My Orders
              </Link>
            </Button>
            <Button asChild>
              <Link href="/listings">
                <ArrowLeft className="h-4 w-4" /> Browse Listings
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
