"use client";

import Image from "next/image";
import Link from "next/link";
import { useErpData } from "@/hooks/useErpData";
import { formatNtd, getProductImage, labelZh } from "@/lib/formatters";
import { NoticeBanner } from "@/components/layout/NoticeBanner";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default function HomePage() {
  const { snapshot, loading, notice, clearNotice, refresh } = useErpData();

  const kpis = snapshot?.kpis;
  const products = snapshot?.tables.products ?? [];
  const batches = snapshot?.tables.product_batches ?? [];
  const inventory = snapshot?.tables.inventory ?? [];
  const closings = snapshot?.tables.store_daily_closings ?? [];
  const expenses = snapshot?.tables.expense_records ?? [];
  const salaries = snapshot?.tables.salary_records ?? [];
  const payables = snapshot?.tables.accounts_payable ?? [];
  const recentOrders = (snapshot?.tables.sales_orders ?? []).slice(0, 5);

  const pendingClosings = closings.filter((c) => c.closing_status !== "CLOSED").length;
  const pendingExpenses = expenses.filter((e) => e.expense_status === "PENDING" || e.expense_status === "APPROVED").length;
  const pendingPayroll = salaries.filter((s) => s.payment_status === "CONFIRMED").length;
  const unpaidAp = payables.filter((a) => a.payable_status !== "PAID" && a.payable_status !== "VOID").length;

  const todoItems = [
    {
      label: "待覆核門市日結",
      count: pendingClosings,
      unit: "筆",
      desc: "存在現金短溢或刷卡差額之門市日結單",
      href: "/finance",
      tone: pendingClosings > 0 ? "text-amber-700 bg-amber-50 border-amber-200" : "text-emerald-700 bg-emerald-50 border-emerald-200",
    },
    {
      label: "待審核或待撥款費用",
      count: pendingExpenses,
      unit: "筆",
      desc: "門市與總公司送出之營業費用報銷單",
      href: "/finance/payables",
      tone: pendingExpenses > 0 ? "text-amber-700 bg-amber-50 border-amber-200" : "text-emerald-700 bg-emerald-50 border-emerald-200",
    },
    {
      label: "待執行撥款薪資單",
      count: pendingPayroll,
      unit: "筆",
      desc: "人資已完成核算確認、等待財務撥款",
      href: "/finance/payroll",
      tone: pendingPayroll > 0 ? "text-amber-700 bg-amber-50 border-amber-200" : "text-emerald-700 bg-emerald-50 border-emerald-200",
    },
    {
      label: "未結清供應商應付發票",
      count: unpaidAp,
      unit: "筆",
      desc: "尚未付款或部分付款之供應商貨款",
      href: "/finance/payables",
      tone: unpaidAp > 0 ? "text-rose-700 bg-rose-50 border-rose-200" : "text-emerald-700 bg-emerald-50 border-emerald-200",
    },
  ];

  const shortcuts = [
    {
      title: "銷售與行銷",
      desc: "門市收銀結帳、小時達外送、即期促銷與生鮮報廢處理",
      href: "/marketing",
      cta: "開啟銷售作業",
    },
    {
      title: "生產與庫存",
      desc: "批號效期追蹤、供應商採購驗收、賣場補貨與定期盤點",
      href: "/production",
      cta: "開啟庫存管理",
    },
    {
      title: "人力資源",
      desc: "門市人員名冊、早晚班排班、跨店支援調度與薪資核算",
      href: "/hr",
      cta: "開啟人資管理",
    },
    {
      title: "財務管理",
      desc: "門市日結對帳、總帳傳票過帳、應付沖銷與薪資撥款",
      href: "/finance",
      cta: "開啟財務中心",
    },
  ];

  return (
    <div>
      <NoticeBanner notice={notice} onClose={clearNotice} />

      {/* Original Hero Top Section (Clean Enterprise Adaptation) */}
      <section className="mb-6 rounded-2xl border border-slate-200 bg-white px-5 py-6 shadow-sm sm:px-8 sm:py-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
            全聯福利中心企業營運管理系統
          </span>
          <div className="flex items-center gap-3">
            <span>台北營運總部暨全台門市</span>
            <button type="button" onClick={() => void refresh()} className="px-btn !px-3 !py-1.5 text-xs">
              重新整理數據
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-3.5">
            <span
              aria-hidden="true"
              className="select-none text-[48px] font-bold leading-none text-px-sky sm:text-[72px] lg:text-[92px]"
              style={{ WebkitTextStroke: "1.5px #142280" }}
            >
              {"{"}
            </span>
            <h1 className="text-[34px] font-bold leading-none tracking-[-0.04em] text-slate-900 sm:text-[56px] lg:text-[72px]">
              全聯 <span className="text-px-navy">ERP</span>
            </h1>
            <span
              aria-hidden="true"
              className="select-none text-[48px] font-bold leading-none text-px-sky sm:text-[72px] lg:text-[92px]"
              style={{ WebkitTextStroke: "1.5px #142280" }}
            >
              {"}"}
            </span>
          </div>

          <div className="relative rounded-full border-2 border-px-navy bg-px-gold px-5 py-2.5 text-center font-bold leading-tight text-slate-900 shadow-sm sm:px-6 sm:py-3">
            <div className="text-base sm:text-xl">全通路</div>
            <div className="text-xs sm:text-sm">營運整合平台</div>
          </div>
        </div>

        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600">
          整合門市銷售促銷、供應鏈採購與庫存效期、排班出勤計薪及財務總帳控制，提供門市與總部一致的即時營運儀表板與待辦審核作業。
        </p>
      </section>

      {/* 4 Core KPI Cards */}
      <section aria-label="核心營運指標" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="px-card p-5">
          <div className="text-xs font-semibold text-slate-500">門市累計營收</div>
          <div className="mt-2 text-2xl font-bold text-px-navy tabular-nums">
            {loading ? "載入中..." : formatNtd(kpis?.total_sales_revenue ?? 0)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            累計訂單 {kpis?.total_orders_count ?? 0} 筆 · 有效促銷 {kpis?.active_promotions_count ?? 0} 項
          </div>
        </div>

        <div className="px-card p-5">
          <div className="text-xs font-semibold text-slate-500">在庫商品總量</div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {loading ? "載入中..." : `${kpis?.total_inventory_units ?? 0} 件`}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            存貨總成本 {formatNtd(kpis?.total_inventory_cost_value ?? 0)}
          </div>
        </div>

        <div className="px-card p-5">
          <div className="text-xs font-semibold text-slate-500">在職門市人員</div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {loading ? "載入中..." : `${kpis?.active_employees_count ?? 0} 位`}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            跨店支援時數累計 {kpis?.total_support_hours ?? 0} 小時
          </div>
        </div>

        <div className="px-card p-5">
          <div className="text-xs font-semibold text-slate-500">未付應付帳款</div>
          <div className="mt-2 text-2xl font-bold text-rose-600 tabular-nums">
            {loading ? "載入中..." : formatNtd(kpis?.total_ap_outstanding ?? 0)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            已過帳會計傳票 {kpis?.posted_vouchers_count ?? 0} 張
          </div>
        </div>
      </section>

      {/* Pending Action Items + Recent Orders */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="px-card min-w-0 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">待處理審核與待辦事項</h2>
              <p className="mt-0.5 text-xs text-slate-500">點擊項目可直接前往對應作業頁面處理</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {todoItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center justify-between gap-4 py-3.5 transition-colors hover:bg-slate-50 -mx-2 px-2 rounded-lg"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900">{item.label}</div>
                  <div className="mt-0.5 text-xs text-slate-500">{item.desc}</div>
                </div>
                <span
                  className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-bold tabular-nums ${item.tone}`}
                >
                  {item.count} {item.unit}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="px-card min-w-0 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">近期門市銷售紀錄</h2>
              <p className="mt-0.5 text-xs text-slate-500">最新成立之實體收銀與小時達訂單</p>
            </div>
            <Link href="/marketing" className="whitespace-nowrap text-xs font-semibold text-px-navy hover:underline">
              查看全部
            </Link>
          </div>

          <div className="px-table-wrap">
            <table className="w-full min-w-[460px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="whitespace-nowrap px-3 py-2.5 font-semibold">訂單編號</th>
                  <th className="whitespace-nowrap px-3 py-2.5 font-semibold">通路</th>
                  <th className="whitespace-nowrap px-3 py-2.5 text-right font-semibold">實收金額</th>
                  <th className="whitespace-nowrap px-3 py-2.5 text-right font-semibold">時間</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono font-semibold text-px-navy">
                      {ord.id}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      <StatusBadge status={ord.channel} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums">
                      {formatNtd(ord.final_amount)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-slate-500">
                      {ord.created_at.slice(0, 16)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Department Quick Entries */}
      <section className="mt-6">
        <h2 className="mb-3 text-base font-bold text-slate-900">部門作業入口</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {shortcuts.map((s) => (
            <div key={s.href} className="px-card flex flex-col justify-between p-5">
              <div>
                <h3 className="text-base font-bold text-slate-900">{s.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{s.desc}</p>
              </div>
              <div className="mt-4">
                <Link href={s.href} className="px-btn px-btn-sm w-full">
                  {s.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Products & Stock Overview */}
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">主力商品庫存狀態</h2>
          <Link href="/production" className="whitespace-nowrap text-xs font-semibold text-px-navy hover:underline">
            前往庫存總覽
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {products.slice(0, 5).map((prod) => {
            const prodBatches = batches.filter((b) => b.product_id === prod.id);
            const batchIds = new Set(prodBatches.map((b) => b.id));
            const totalStock = inventory
              .filter((i) => batchIds.has(i.batch_id))
              .reduce((sum, i) => sum + i.quantity, 0);
            const latestBatch = prodBatches[0];

            return (
              <div key={prod.id} className="px-card flex flex-col overflow-hidden">
                <div className="relative aspect-[4/3] w-full border-b border-slate-100 bg-white">
                  <Image
                    src={getProductImage(prod.id)}
                    alt={prod.name}
                    fill
                    className="object-cover"
                  />
                  <span className="absolute left-2.5 top-2.5 whitespace-nowrap rounded-md border border-slate-200 bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                    {labelZh(prod.storage_type)}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="text-xs font-medium text-slate-500">{prod.category}</div>
                    <h3 className="mt-0.5 text-sm font-bold text-slate-900">{prod.name}</h3>
                    <div className="mt-1 font-mono text-[11px] text-slate-400">{prod.barcode}</div>
                  </div>
                  <div className="mt-3 space-y-1 border-t border-slate-100 pt-2.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">售價</span>
                      <span className="font-bold text-px-navy tabular-nums">{formatNtd(prod.selling_price)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">進貨成本</span>
                      <span className="font-medium tabular-nums">
                        {latestBatch ? formatNtd(latestBatch.unit_cost) : "—"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">現有庫存</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {totalStock} {prod.unit}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
