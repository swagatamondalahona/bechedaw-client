"use client";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function downloadOrderReceiptPDF(order) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Brand Header Band
  doc.setFillColor(15, 118, 110);
  doc.rect(0, 0, pageWidth, 88, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("Bechedaw.com", 40, 44);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Verified Community Buy & Sell Marketplace", 40, 62);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("PAYMENT RECEIPT", pageWidth - 40, 44, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    `Issued: ${new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })}`,
    pageWidth - 40,
    62,
    { align: "right" }
  );

  // Meta Info Box
  doc.setTextColor(15, 23, 42);
  const txnId = order.payment?.transactionId || "N/A";
  const orderId = order._id || "N/A";
  const orderDate = order.createdAt
    ? new Date(order.createdAt).toLocaleString("en-US")
    : "—";

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Receipt Details", 40, 120);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Order ID: ${orderId}`, 40, 140);
  doc.text(`Transaction ID: ${txnId}`, 40, 156);
  doc.text(`Order Date: ${orderDate}`, 40, 172);
  doc.text(`Payment Method: ${(order.payment?.method || "Stripe").toUpperCase()}`, 40, 188);

  // Payment Status Pill
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(pageWidth - 150, 114, 110, 26, 4, 4, "FD");
  doc.setTextColor(4, 120, 87);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(
    `STATUS: ${(order.paymentStatus || "PAID").toUpperCase()}`,
    pageWidth - 95,
    131,
    { align: "center" }
  );

  // Buyer & Seller Columns
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Buyer & Shipping", 40, 226);
  doc.text("Verified Seller", pageWidth / 2 + 20, 226);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const ship = order.shippingAddress || {};
  doc.text(ship.fullName || order.buyerId?.name || "Buyer", 40, 244);
  doc.text(order.buyerId?.email || "", 40, 259);
  doc.text(ship.phone || order.buyerId?.phone || "", 40, 274);
  doc.text(
    `${ship.street || ""}${ship.city ? `, ${ship.city}` : ""}${
      ship.postalCode ? ` - ${ship.postalCode}` : ""
    }`,
    40,
    289,
    { maxWidth: 230 }
  );

  const sellerName =
    order.sellerId?.businessName || order.sellerId?.name || "Verified Seller";
  doc.text(sellerName, pageWidth / 2 + 20, 244);
  doc.text(order.sellerId?.email || "", pageWidth / 2 + 20, 259);
  doc.text(order.sellerId?.phone || "", pageWidth / 2 + 20, 274);
  doc.text(order.sellerId?.address || "Bangladesh", pageWidth / 2 + 20, 289);

  // Line Items Table
  const itemTitle =
    order.listingSnapshot?.title || order.listingId?.title || "Marketplace Item";
  const condition =
    order.listingSnapshot?.condition || order.listingId?.condition || "Pre-owned";
  const amountText = `BDT ${Number(order.amount || 0).toLocaleString("en-BD")}`;

  autoTable(doc, {
    startY: 330,
    head: [["Item Description", "Condition", "Qty", "Amount"]],
    body: [[itemTitle, condition.toUpperCase(), "1", amountText]],
    headStyles: {
      fillColor: [15, 118, 110],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    styles: {
      fontSize: 10,
      cellPadding: 10,
    },
    columnStyles: {
      2: { halign: "center" },
      3: { halign: "right", fontStyle: "bold" },
    },
  });

  const finalY = doc.lastAutoTable?.finalY || 420;

  // Total Summary
  doc.setDrawColor(226, 232, 240);
  doc.line(40, finalY + 18, pageWidth - 40, finalY + 18);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text("Total Paid:", pageWidth - 200, finalY + 42);
  doc.setTextColor(15, 118, 110);
  doc.text(amountText, pageWidth - 40, finalY + 42, { align: "right" });

  // Footer
  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    "Thank you for shopping safely on Bechedaw.com. This is an electronically generated receipt.",
    pageWidth / 2,
    doc.internal.pageSize.getHeight() - 42,
    { align: "center" }
  );

  doc.save(`Bechedaw-Receipt-${String(orderId).slice(-8).toUpperCase()}.pdf`);
}
