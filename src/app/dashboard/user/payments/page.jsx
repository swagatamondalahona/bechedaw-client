"use client";

import { PaymentHistoryView } from "@/components/dashboard/PaymentHistoryView";

export default function UserPaymentsPage() {
  return (
    <PaymentHistoryView
      endpoint="/api/payments/my-payments"
      title="Payment History"
      subtitle="All verified Stripe transactions for your purchases."
      mode="buyer"
    />
  );
}
