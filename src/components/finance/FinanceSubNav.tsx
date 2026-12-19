"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const FINANCE_TABS = [
  { href: "/finance", label: "門市日結與收款" },
  { href: "/finance/ledger", label: "總帳傳票與期間" },
  { href: "/finance/payables", label: "應付帳款與費用" },
  { href: "/finance/payroll", label: "薪資撥款管理" },
];

export function FinanceSubNav() {
  const pathname = usePathname();

  return (
    <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
      {FINANCE_TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
              active
                ? "bg-px-navy text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
