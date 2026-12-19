"use client";

import { labelZh } from "@/lib/formatters";

const TONE_MAP: Record<string, string> = {
  // Green (Positive / Completed)
  PAID: "bg-emerald-50 text-emerald-700 border-emerald-200",
  POSTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  OPEN: "bg-emerald-50 text-emerald-700 border-emerald-200",
  SUCCESS: "bg-emerald-50 text-emerald-700 border-emerald-200",
  APPROVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  PASSED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  FULL_TIME: "bg-emerald-50 text-emerald-700 border-emerald-200",
  ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  // Amber (Pending / Attention)
  PENDING_REVIEW: "bg-amber-50 text-amber-800 border-amber-200",
  PENDING: "bg-amber-50 text-amber-800 border-amber-200",
  PARTIALLY_PAID: "bg-amber-50 text-amber-800 border-amber-200",
  PARTIAL_PASS: "bg-amber-50 text-amber-800 border-amber-200",
  CONFIRMED: "bg-amber-50 text-amber-800 border-amber-200",
  PART_TIME: "bg-amber-50 text-amber-800 border-amber-200",
  WAREHOUSE: "bg-amber-50 text-amber-800 border-amber-200",
  // Red (Alert / Closed / Unpaid)
  UNPAID: "bg-rose-50 text-rose-700 border-rose-200",
  OVERDUE: "bg-rose-50 text-rose-700 border-rose-200",
  REJECTED: "bg-rose-50 text-rose-700 border-rose-200",
  FAILED: "bg-rose-50 text-rose-700 border-rose-200",
  VOID: "bg-rose-50 text-rose-700 border-rose-200",
  // Blue (Info / Active Channel)
  CLOSED: "bg-slate-100 text-slate-700 border-slate-300",
  SALES_FLOOR: "bg-blue-50 text-blue-700 border-blue-200",
  PX_PAY: "bg-blue-50 text-blue-700 border-blue-200",
  CREDIT_CARD: "bg-indigo-50 text-indigo-700 border-indigo-200",
  E_PAYMENT: "bg-sky-50 text-sky-700 border-sky-200",
  CASH: "bg-teal-50 text-teal-700 border-teal-200",
  DRAFT: "bg-slate-100 text-slate-600 border-slate-200",
};

export function StatusBadge({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  const tone = TONE_MAP[status] ?? "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tone}`}
    >
      {label ?? labelZh(status)}
    </span>
  );
}
