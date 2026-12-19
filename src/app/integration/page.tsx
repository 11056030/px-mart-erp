"use client";

import Link from "next/link";
import { useState } from "react";
import { useErpData } from "@/hooks/useErpData";
import { formatNtd } from "@/lib/formatters";
import { NoticeBanner } from "@/components/layout/NoticeBanner";
import { PageHeader } from "@/components/ui/PageHeader";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

const FLOWS = [
  {
    code: "流程一",
    title: "門市 POS 與小時達結帳作業",
    from: "銷售與行銷",
    to: "生產庫存、財務管理、人力資源",
    summary: "收銀完成後自動扣減賣場陳列庫存，建立銷售收款明細與銷貨傳票，並提供尖峰單量作為排班依據。",
    href: "/marketing",
  },
  {
    code: "流程二",
    title: "生鮮與即期品報廢損失認列",
    from: "銷售與行銷",
    to: "生產庫存、財務管理",
    summary: "門市登記報廢數量後，依商品批號進貨單價計算成本損失，同步扣減庫存並產生報廢損失傳票。",
    href: "/marketing",
  },
  {
    code: "流程三",
    title: "採購到貨驗收與應付帳款立帳",
    from: "生產與庫存",
    to: "財務管理",
    summary: "供應商到貨驗收合格入庫後，自動依允收數量與進價建立應付帳款發票，供財務沖銷付款。",
    href: "/production/procurement",
  },
  {
    code: "流程四",
    title: "門市庫存盤點與盤盈虧調帳",
    from: "生產與庫存",
    to: "財務管理",
    summary: "主管核准門市盤點差異後，自動調整帳面庫存並依進價成本認列盤盈收入或盤損費用傳票。",
    href: "/production/operations",
  },
  {
    code: "流程五",
    title: "排班出勤核算與薪資撥款",
    from: "人力資源",
    to: "財務管理",
    summary: "人資試算正職與計時薪資並確認清冊後，拋轉財務中心執行銀行轉帳撥款並入帳薪資費用。",
    href: "/hr",
  },
  {
    code: "流程六",
    title: "門市日結對帳與會計期間關帳",
    from: "財務管理",
    to: "全公司帳務控管",
    summary: "彙總門市每日現金、信用卡與電子支付收款，覆核現金短溢後自動立帳，並支援月結期間鎖帳。",
    href: "/finance/ledger",
  },
  {
    code: "流程七",
    title: "營業費用報銷與審核撥款",
    from: "財務管理",
    to: "總帳總表",
    summary: "門市與總公司提報冷鏈維修、耗材等費用申請，經主管核准撥款後自動立帳營業費用傳票。",
    href: "/finance/payables",
  },
];

export default function IntegrationPage() {
  const { snapshot, busy, notice, clearNotice, mutate } = useErpData();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  return (
    <div>
      <NoticeBanner notice={notice} onClose={clearNotice} />

      <PageHeader
        title="跨部門作業流程與系統設定"
        description="檢視銷售行銷、生產庫存、人力資源與財務管理四大部門之間的資料串接與總帳拋轉流程。"
        actions={
          <>
            <Link href="/finance/ledger" className="px-btn px-btn-navy">
              檢視已過帳傳票（{snapshot?.kpis.posted_vouchers_count ?? 0} 張）
            </Link>
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmResetOpen(true)}
              className="px-btn px-btn-danger"
            >
              恢復預設營運資料
            </button>
          </>
        }
      />

      {/* Department Summary Cards */}
      <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="px-card p-5">
          <div className="text-xs font-semibold text-slate-500">銷售與行銷</div>
          <div className="mt-1.5 text-2xl font-bold text-px-navy tabular-nums">
            {formatNtd(snapshot?.kpis.total_sales_revenue ?? 0)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            門市結帳、小時達外送、惜食光優惠與報廢處理
          </div>
        </div>
        <div className="px-card p-5">
          <div className="text-xs font-semibold text-slate-500">生產與庫存</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
            {snapshot?.kpis.total_inventory_units ?? 0} 件庫存
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            商品供應商、批號效期追蹤、採購驗收、補貨與盤點
          </div>
        </div>
        <div className="px-card p-5">
          <div className="text-xs font-semibold text-slate-500">人力資源</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
            {snapshot?.kpis.active_employees_count ?? 0} 位在職
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            員工名冊、早晚班排班、出勤加班、跨店支援與計薪
          </div>
        </div>
        <div className="px-card p-5">
          <div className="text-xs font-semibold text-slate-500">財務管理</div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700 tabular-nums">
            {snapshot?.kpis.posted_vouchers_count ?? 0} 張傳票
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            門市日結對帳、總帳傳票過帳、應付貨款、費用與薪資撥款
          </div>
        </div>
      </section>

      {/* 7 Cross-Module Flows */}
      <section className="px-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">七大跨部門自動串接流程</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              各部門作業單據完成核准後，系統將依規則自動同步庫存與財務總帳分錄。
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {FLOWS.map((flow) => (
            <div
              key={flow.code}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 transition-colors hover:border-slate-300 hover:bg-white"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-px-navy/10 px-2 py-0.5 text-xs font-semibold text-px-navy">
                    {flow.code}
                  </span>
                  <Link
                    href={flow.href}
                    className="whitespace-nowrap text-xs font-semibold text-px-navy hover:underline"
                  >
                    前往作業頁面 →
                  </Link>
                </div>
                <h3 className="mt-2.5 text-sm font-bold text-slate-900">{flow.title}</h3>
                <div className="mt-1.5 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">串接部門：</span>
                  {flow.from} → {flow.to}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{flow.summary}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={confirmResetOpen}
        title="確認恢復預設營運資料"
        description="此操作將清空目前所有已新增或修改的訂單、庫存、排班、日結與傳票紀錄，並重置為系統初始預設資料，執行後無法復原。"
        variant="danger"
        confirmLabel="確認重置資料"
        busy={busy}
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          setConfirmResetOpen(false);
          void mutate("/api/erp", { action: "reset" });
        }}
      />
    </div>
  );
}
