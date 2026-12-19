"use client";

import { useEffect, useRef } from "react";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  details?: Array<{ label: string; value: string }>;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "primary" | "danger";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  details,
  confirmLabel = "確認執行",
  cancelLabel = "取消",
  variant = "primary",
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel();
      }}
      onClick={(e) => {
        if (e.target === ref.current && !busy) onCancel();
      }}
      aria-labelledby="confirm-dialog-title"
      className="m-auto w-[calc(100vw-2rem)] max-w-md rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl"
    >
      <div className="p-6">
        <h3 id="confirm-dialog-title" className="text-lg font-bold text-slate-900">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>

        {details && details.length > 0 && (
          <dl className="mt-4 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm">
            {details.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-4">
                <dt className="shrink-0 text-slate-500">{item.label}</dt>
                <dd className="text-right font-semibold text-slate-900 tabular-nums break-words">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <button type="button" disabled={busy} onClick={onCancel} className="px-btn">
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`px-btn ${variant === "danger" ? "px-btn-danger" : "px-btn-navy"}`}
          >
            {busy ? "處理中..." : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
