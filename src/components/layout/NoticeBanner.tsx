"use client";

import type { ToastNotice } from "@/hooks/useErpData";

export function NoticeBanner({
  notice,
  onClose,
}: {
  notice: ToastNotice | null;
  onClose: () => void;
}) {
  if (!notice) return null;

  const isErr = notice.type === "error";
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed right-4 top-20 z-50 flex max-w-md items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
        isErr
          ? "border-rose-300 bg-rose-50 text-rose-900"
          : "border-emerald-300 bg-emerald-50 text-emerald-900"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <span
          className={`mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full ${
            isErr ? "bg-rose-600" : "bg-emerald-600"
          }`}
        />
        <span className="leading-snug">{notice.text}</span>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="shrink-0 rounded-md px-2 py-0.5 text-xs font-bold hover:bg-black/10"
        aria-label="關閉訊息"
      >
        ✕
      </button>
    </div>
  );
}
