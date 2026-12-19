"use client";

import { useState } from "react";
import { HrWorkspace } from "@/components/hr/HrWorkspace";
import PxMartHrWorkspace from "@/components/hr/PxMartHrWorkspace";
import { PageHeader } from "@/components/ui/PageHeader";

export default function HrPage() {
  const [mode, setMode] = useState<"dashboard" | "db">("dashboard");

  return (
    <div>
      <PageHeader
        title="人力資源管理"
        description="管理門市員工技能認證、早晚班排班、收銀支援調度、出勤打卡與月結薪資核算。"
      />

      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setMode("dashboard")}
          className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
            mode === "dashboard"
              ? "bg-px-navy text-white shadow-sm"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
        >
          門市排班與支援看板
        </button>
        <button
          type="button"
          onClick={() => setMode("db")}
          className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
            mode === "db"
              ? "bg-px-navy text-white shadow-sm"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
        >
          出勤打卡與薪資核算
        </button>
      </div>

      {mode === "dashboard" ? <PxMartHrWorkspace /> : <HrWorkspace />}
    </div>
  );
}
