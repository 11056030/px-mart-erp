"use client";

import { useUser } from "@/components/Session";
import { useEffect } from "react";
import { todayDate } from "@/lib/formatters";
import Image from "next/image";
import { useMemo, useState } from "react";
import { useErpData } from "@/hooks/useErpData";
import {
  formatNtd,
  getProductImage,
  getStoreLabel,
  labelZh,
} from "@/lib/formatters";
import { NoticeBanner } from "@/components/layout/NoticeBanner";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ProductionSubNav } from "@/components/production/ProductionSubNav";

export default function ProductionInventoryPage() {
  const { snapshot, loading, notice, clearNotice, refresh } = useErpData();
  const [search, setSearch] = useState("");
  const u = useUser();
  useEffect(
    () => setSearch(new URLSearchParams(location.search).get("q") || ""),
    [],
  );
  const [expiry, choose] = useState("");
  const [storeFilter, setStoreFilter] = useState("ALL");
  const [locFilter, setLocFilter] = useState("ALL");
  const [tempFilter, setTempFilter] = useState("ALL");

  const products = useMemo(()=>snapshot?.tables.products??[],[snapshot]);
  const batches = useMemo(()=>snapshot?.tables.product_batches??[],[snapshot]);
  const inventory = useMemo(()=>snapshot?.tables.inventory??[],[snapshot]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inventory
      .map((inv) => {
        const batch = batches.find((b) => b.id === inv.batch_id);
        const prod = products.find((p) => p.id === batch?.product_id);
        return { inv, batch, prod };
      })
      .filter(({ inv, batch, prod }) => {
        if (
          expiry &&
          (!batch?.expiry_date ||
            (expiry === "past"
              ? batch.expiry_date >= todayDate()
              : batch.expiry_date < todayDate() ||
                Date.parse(batch.expiry_date) - Date.parse(todayDate()) >
                  259200000))
        )
          return false;
        if (storeFilter !== "ALL" && inv.store_id !== storeFilter) return false;
        if (locFilter !== "ALL" && inv.storage_location !== locFilter)
          return false;
        if (tempFilter !== "ALL" && prod?.storage_type !== tempFilter)
          return false;
        if (!q) return true;
        return (
          (prod?.id ?? "").toLowerCase().includes(q) ||
          (prod?.name ?? "").toLowerCase().includes(q) ||
          (batch?.batch_number ?? "").toLowerCase().includes(q) ||
          (prod?.barcode ?? "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        (a.batch?.expiry_date ?? "9999").localeCompare(
          b.batch?.expiry_date ?? "9999",
        ),
      );
  }, [
    inventory,
    batches,
    products,
    expiry,
    search,
    storeFilter,
    locFilter,
    tempFilter,
  ]);

  return (
    <div>
      <NoticeBanner notice={notice} onClose={clearNotice} />
      <PageHeader
        title="庫存查詢"
        description="依批號效期與倉庫／賣場雙儲位檢視各門市即時庫存水位與存貨成本。"
        actions={
          <>
            {u.can("inventory.export") && (
              <button
                className="px-btn px-btn-navy"
                onClick={() => {
                  const csv = [
                    ["商品編號", "商品", "批號", "儲位", "效期", "庫存"],
                    ...rows.map(({ prod, batch, inv }) => [
                      prod?.id,
                      prod?.name,
                      batch?.batch_number,
                      labelZh(inv.storage_location),
                      batch?.expiry_date,
                      inv.quantity,
                    ]),
                  ]
                    .map((r) =>
                      r
                        .map((x) =>
                          JSON.stringify(
                            String(x ?? "")
                              .replace(/^[=+@-]/, " ")
                              .replaceAll(String.fromCharCode(34), ""),
                          ),
                        )
                        .join(","),
                    )
                    .join(String.fromCharCode(13, 10));
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(
                    new Blob([String.fromCharCode(65279) + csv]),
                  );
                  a.download = "庫存.csv";
                  a.click();
                  URL.revokeObjectURL(a.href);
                }}
              >
                匯出 CSV
              </button>
            )}
            <button
              type="button"
              onClick={() => void refresh()}
              className="px-btn"
            >
              重新整理
            </button>
          </>
        }
      />
      <ProductionSubNav />

      {/* Summary KPIs */}
      <div className="invstats mb-4 grid grid-cols-3 gap-3">
        <div className="px-card p-4">
          <div className="text-xs font-semibold text-slate-500">在庫總件數</div>
          <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {loading
              ? "載入中..."
              : `${snapshot?.kpis.total_inventory_units ?? 0} 件`}
          </div>
        </div>
        <div className="px-card p-4">
          <div className="text-xs font-semibold text-slate-500">
            存貨總成本金額
          </div>
          <div className="mt-1 text-2xl font-bold text-px-navy tabular-nums">
            {loading
              ? "載入中..."
              : formatNtd(snapshot?.kpis.total_inventory_cost_value ?? 0)}
          </div>
        </div>
        <div className="px-card p-4">
          <div className="text-xs font-semibold text-slate-500">庫存批號數</div>
          <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {batches.length} 批
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="px-card mb-6 p-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜尋商品名稱、條碼或批號..."
            className="px-input"
          />
          <select
            className="px-input"
            aria-label="效期"
            value={expiry}
            onChange={(e) => choose(e.target.value)}
          >
            <option value="">全部效期</option>
            <option value="soon">三日內到期</option>
            <option value="past">已過期</option>
          </select>
          <select
            value={locFilter}
            onChange={(e) => setLocFilter(e.target.value)}
            className="px-input"
          >
            <option value="ALL">全部儲位</option>
            <option value="SALES_FLOOR">賣場陳列架</option>
            <option value="WAREHOUSE">門市倉庫</option>
          </select>
          <select
            value={tempFilter}
            onChange={(e) => setTempFilter(e.target.value)}
            className="px-input"
          >
            <option value="ALL">全部溫層</option>
            <option value="CHILLED">冷藏 0~7°C</option>
            <option value="FROZEN">冷凍 -18°C</option>
            <option value="AMBIENT">常溫</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <section className="px-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3">
          <h2 className="text-sm font-bold text-slate-900">
            批號效期與庫存明細
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            顯示 {rows.length} / {inventory.length} 筆
          </span>
        </div>

        <div className="px-table-wrap">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="whitespace-nowrap px-4 py-3 font-semibold">
                  商品名稱
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-semibold">
                  批號與門市
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-semibold">
                  儲位
                </th>
                <th className="whitespace-nowrap px-4 py-3 font-semibold">
                  有效期限
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-right font-semibold">
                  進貨單價
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-right font-semibold">
                  現有數量
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-right font-semibold">
                  存貨成本
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    找不到符合篩選條件的庫存紀錄。
                  </td>
                </tr>
              ) : (
                rows.map(({ inv, batch, prod }) => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {prod && (
                          <Image
                            src={getProductImage(prod.id)}
                            alt={prod.name}
                            width={36}
                            height={36}
                            className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900">
                            {prod?.name ?? batch?.product_id}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {prod ? labelZh(prod.storage_type) : ""} ·{" "}
                            {prod?.barcode}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="font-mono font-semibold text-slate-800">
                        {batch?.batch_number}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {getStoreLabel(inv.store_id)}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <StatusBadge status={inv.storage_location} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-700">
                      {batch?.expiry_date ?? "—"}
                      {batch?.expiry_date &&
                        batch.expiry_date < todayDate() && (
                          <span className="block text-red-700">已過期</span>
                        )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                      {formatNtd(batch?.unit_cost ?? 0)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-slate-900 tabular-nums">
                      {inv.quantity} {prod?.unit ?? ""}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-px-navy tabular-nums">
                      {formatNtd((batch?.unit_cost ?? 0) * inv.quantity)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
