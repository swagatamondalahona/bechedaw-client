import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatBDT(amount) {
  const num = Number(amount) || 0;
  return `৳${num.toLocaleString("en-BD")}`;
}

export function formatDate(dateInput) {
  if (!dateInput) return "—";
  return new Date(dateInput).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(dateInput) {
  if (!dateInput) return "—";
  return new Date(dateInput).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "U"
  );
}

export const CONDITION_LABELS = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

export function getConditionBadgeClass(condition) {
  switch (condition) {
    case "new":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "like-new":
      return "bg-teal-50 text-teal-700 border-teal-200";
    case "refurbished":
      return "bg-amber-50 text-amber-700 border-amber-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export function getStatusBadgeClass(status) {
  switch (status) {
    case "active":
    case "approved":
    case "paid":
    case "delivered":
    case "confirmed":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "shipped":
      return "bg-sky-50 text-sky-700 border-sky-200";
    case "pending":
    case "unpaid":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "sold":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "rejected":
    case "cancelled":
    case "failed":
    case "refunded":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}
