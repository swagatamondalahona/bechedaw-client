"use client";

import { PaymentHistoryView } from "@/components/dashboard/PaymentHistoryView";

export default function SellerPaymentsPage() {
  return (
    <PaymentHistoryView
      endpoint="/api/payments/seller-payments"
      title="Sales Payment History"
      subtitle="Verified payout transactions received for your sold listings."
      mode="seller"
    />
  );
}
