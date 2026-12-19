"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PROD_TABS = [
  { href: "/production", label: "門市庫存總覽" },
  { href: "/production/procurement", label: "採購與到貨驗收" },
  { href: "/production/operations", label: "補貨調撥與盤點" },
  { href: "/production/master", label: "商品與供應商主檔" },
];

export function ProductionSubNav() {
  const pathname = usePathname();
  return (
    <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
      {PROD_TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
              active
                ? "bg-px-navy text-white shadow-sm"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
