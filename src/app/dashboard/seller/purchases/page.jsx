"use client";

import { BuyerOrdersView } from "@/components/dashboard/BuyerOrdersView";

export default function SellerPurchasesPage() {
  return (
    <BuyerOrdersView
      title="My Purchases (Buyer View)"
      subtitle="Orders you placed as a buyer on Bechedaw.com."
    />
  );
}
