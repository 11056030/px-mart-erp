"use client";

import { useState } from "react";
import { HrWorkspace } from "@/components/hr/HrWorkspace";
import PxMartHrWorkspace from "@/components/hr/PxMartHrWorkspace";

export default function HrPage() {
  const [mode, setMode] = useState<"dashboard" | "db">("dashboard");

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-[4.2%]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[1.5px] border-px-ink bg-white px-4 py-3 shadow-brutal-sm">
        <div className="text-xs font-bold text-px-navy">
          人力資源作業模式切換
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode("dashboard")}
            className={`rounded-full border-[1.5px] border-px-ink px-4 py-1.5 text-xs font-bold transition-colors ${
              mode === "dashboard"
                ? "bg-px-navy text-white"
                : "bg-px-paper text-px-ink hover:bg-px-ice"
            }`}
          >
            門市排班與支援看板
          </button>
          <button
            type="button"
            onClick={() => setMode("db")}
            className={`rounded-full border-[1.5px] border-px-ink px-4 py-1.5 text-xs font-bold transition-colors ${
              mode === "db"
                ? "bg-px-navy text-white"
                : "bg-px-paper text-px-ink hover:bg-px-ice"
            }`}
          >
            資料庫計薪與財務拋轉作業
          </button>
        </div>
      </div>

      {mode === "dashboard" ? <PxMartHrWorkspace /> : <HrWorkspace />}
    </div>
  );
}
