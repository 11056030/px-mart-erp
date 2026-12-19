"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

interface NavItem {
  href: string;
  label: string;
  exact?: boolean;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "總覽",
    items: [{ href: "/", label: "營運儀表板", exact: true }],
  },
  {
    title: "銷售與行銷",
    items: [{ href: "/marketing", label: "門市銷售與促銷", exact: true }],
  },
  {
    title: "生產與庫存",
    items: [
      { href: "/production", label: "門市庫存總覽", exact: true },
      { href: "/production/procurement", label: "採購與到貨驗收", exact: true },
      { href: "/production/operations", label: "補貨調撥與盤點", exact: true },
      { href: "/production/master", label: "商品與供應商主檔", exact: true },
    ],
  },
  {
    title: "人力資源",
    items: [{ href: "/hr", label: "排班支援與計薪", exact: true }],
  },
  {
    title: "財務管理",
    items: [
      { href: "/finance", label: "門市日結與收款", exact: true },
      { href: "/finance/ledger", label: "總帳傳票與關帳", exact: true },
      { href: "/finance/payables", label: "應付帳款與費用", exact: true },
      { href: "/finance/payroll", label: "薪資撥款管理", exact: true },
    ],
  },
  {
    title: "系統管理",
    items: [{ href: "/integration", label: "跨部門作業流程", exact: true }],
  },
];

const ROUTE_TITLES: Record<string, string> = {
  "/": "營運儀表板",
  "/marketing": "銷售與行銷管理",
  "/production": "門市庫存總覽",
  "/production/procurement": "採購與到貨驗收",
  "/production/operations": "補貨調撥與盤點",
  "/production/master": "商品與供應商主檔",
  "/hr": "人力資源管理",
  "/finance": "門市日結與銷售收款",
  "/finance/ledger": "總帳傳票與會計期間",
  "/finance/payables": "應付帳款與營業費用",
  "/finance/payroll": "薪資撥款管理",
  "/integration": "跨部門作業流程與系統設定",
};

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

  const currentTitle = ROUTE_TITLES[pathname] ?? "全聯企業營運管理系統";

  const sidebarContent = (
    <div className="flex h-full flex-col bg-px-navy text-white">
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/15 px-5">
        <Link
          href="/"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-2.5 focus-visible:outline-white"
        >
          <Image
            src="/images/pxmart-logo-white.svg"
            alt="全聯福利中心"
            width={150}
            height={18}
            className="h-6 w-auto"
            priority
          />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="關閉側邊選單"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/80 hover:bg-white/15 hover:text-white lg:hidden"
        >
          ✕
        </button>
      </div>

      {/* Navigation Groups */}
      <nav aria-label="主導覽選單" className="min-h-0 flex-1 overflow-y-auto px-3 py-3 space-y-3.5">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <div className="mb-1 px-3 text-[11px] font-semibold tracking-wider text-white/55">
              {group.title}
            </div>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(item);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center justify-between whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                        active
                          ? "bg-white text-px-navy font-bold shadow-sm"
                          : "text-white/85 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-px-navy" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Sidebar Bottom Info */}
      <div className="shrink-0 border-t border-white/15 px-5 py-3.5 text-xs text-white/70">
        <div className="font-semibold text-white/90">企業營運管理系統</div>
        <div className="mt-0.5 text-[11px] text-white/60">台北大安店 · 台北信義店 · 總公司</div>
      </div>
    </div>
  );

  return (
    <div id="top" className="min-h-screen flex bg-[#f4f6fa] text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 py-2 focus:font-bold focus:text-px-navy focus:shadow-lg"
      >
        跳至主要內容
      </a>

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-60 lg:border-r lg:border-px-navy-dark">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Slide-over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="行動版選單">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[82vw] shadow-2xl">{sidebarContent}</div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-60">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-px-navy-dark bg-px-navy px-4 text-white lg:border-slate-200 lg:bg-white lg:px-8 lg:text-slate-900">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="開啟主選單"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-lg text-white hover:bg-white/20 lg:hidden"
            >
              ☰
            </button>

            {/* Mobile Logo */}
            <Link href="/" className="flex items-center lg:hidden">
              <Image
                src="/images/pxmart-logo-white.svg"
                alt="全聯福利中心"
                width={136}
                height={16}
                className="h-6 w-auto"
                priority
              />
            </Link>

            {/* Desktop Page Breadcrumb Title */}
            <div className="hidden min-w-0 items-center gap-2.5 lg:flex">
              <span className="truncate text-base font-bold text-slate-900">{currentTitle}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3 text-xs">
            <span className="hidden whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 font-medium text-slate-600 sm:inline-block lg:inline-block">
              營運據點：台北大安店 · 台北信義店 · 總公司
            </span>
          </div>
        </header>

        {/* Main Content */}
        <main id="main-content" className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1320px]">{children}</div>
        </main>

        {/* Compact Enterprise Deep-Navy Footer */}
        <footer className="mt-auto border-t border-px-navy-dark bg-px-navy px-4 py-5 text-white sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <Image
                src="/images/pxmart-logo-white.svg"
                alt="全聯福利中心"
                width={120}
                height={14}
                className="h-5 w-auto opacity-90"
              />
              <span className="text-xs text-white/75">© 2026 全聯福利中心企業營運管理系統</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-white/75">
              <Link href="/" className="whitespace-nowrap hover:text-white">營運儀表板</Link>
              <Link href="/marketing" className="whitespace-nowrap hover:text-white">銷售行銷</Link>
              <Link href="/production" className="whitespace-nowrap hover:text-white">生產庫存</Link>
              <Link href="/hr" className="whitespace-nowrap hover:text-white">人力資源</Link>
              <Link href="/finance" className="whitespace-nowrap hover:text-white">財務管理</Link>
              <a href="#top" className="whitespace-nowrap hover:text-white">回到頂端 ↑</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
