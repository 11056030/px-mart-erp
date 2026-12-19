"use client";

import { useMemo, useState } from "react";
import { useErpData } from "@/hooks/useErpData";
import { formatNtd, getStoreLabel, roundMoney, todayDate } from "@/lib/formatters";
import { NoticeBanner } from "@/components/layout/NoticeBanner";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ProductionSubNav } from "@/components/production/ProductionSubNav";

export default function ProductionProcurementPage() {
  const { snapshot, busy, notice, clearNotice, mutate } = useErpData();

  const products = snapshot?.tables.products ?? [];
  const suppliers = snapshot?.tables.suppliers ?? [];
  const purchaseOrders = snapshot?.tables.purchase_orders ?? [];
  const purchaseOrderItems = snapshot?.tables.purchase_order_items ?? [];
  const receivingRecords = snapshot?.tables.receiving_records ?? [];

  const [storeId, setStoreId] = useState("STORE-TPE-001");
  const [supplierId, setSupplierId] = useState("SUP-001");
  const [productId, setProductId] = useState("PROD-MK-002");
  const [orderedQty, setOrderedQty] = useState(50);
  const [acceptedQty, setAcceptedQty] = useState(48);
  const [unitCost, setUnitCost] = useState(55);
  const [expiryDate, setExpiryDate] = useState(todayDate());
  const [rejectionReason, setRejectionReason] = useState("外箱微損退回供應商");

  // PR #3 workflow: submit PO -> approve PO -> receive against approved PO
  const [purchaseId, setPurchaseId] = useState("");
  const [confirmSubmitPoOpen, setConfirmSubmitPoOpen] = useState(false);
  const [approvePoId, setApprovePoId] = useState<string | null>(null);
  const [confirmReceiveOpen, setConfirmReceiveOpen] = useState(false);

  const receivingOrders = useMemo(() => {
    return purchaseOrders.filter(
      (o) =>
        o.store_id === storeId &&
        (o.order_status === "APPROVED" || o.order_status === "PARTIALLY_RECEIVED") &&
        purchaseOrderItems.filter((i) => i.purchase_order_id === o.id).length === 1
    );
  }, [purchaseOrders, purchaseOrderItems, storeId]);

  const activePo = receivingOrders.find((o) => o.id === purchaseId) ?? receivingOrders[0];
  const rejectedQty = Math.max(0, orderedQty - acceptedQty);
  const acceptedTotal = roundMoney(acceptedQty * unitCost);
  const selectedSupplier = suppliers.find((s) => s.id === supplierId);
  const selectedProduct = products.find((p) => p.id === productId);
  const approvePoTarget = purchaseOrders.find((p) => p.id === approvePoId);

  async function submitNewPo() {
    const ok = await mutate("/api/production", {
      action: "submit_purchase",
      payload: {
        supplier_id: supplierId,
        store_id: storeId,
        employee_id: "EMP-002",
        product_id: productId,
        ordered_qty: Number(orderedQty),
        unit_cost: Number(unitCost),
      },
    });
    if (ok) setConfirmSubmitPoOpen(false);
  }

  async function confirmApprovePo() {
    if (!approvePoTarget) return;
    const ok = await mutate("/api/production", {
      action: "approve_purchase",
      payload: { id: approvePoTarget.id },
    });
    if (ok) {
      setPurchaseId(approvePoTarget.id);
      setApprovePoId(null);
    }
  }

  async function submitProcurement() {
    if (!activePo) return;
    const ok = await mutate("/api/production", {
      action: "purchase_receive",
      payload: {
        purchase_order_id: activePo.id,
        supplier_id: supplierId,
        store_id: storeId,
        employee_id: "EMP-002",
        product_id: productId,
        ordered_qty: Number(orderedQty),
        unit_cost: Number(unitCost),
        accepted_qty: Number(acceptedQty),
        rejected_qty: Number(rejectedQty),
        expiry_date: expiryDate || todayDate(),
        rejection_reason: rejectedQty > 0 ? rejectionReason : null,
      },
    });
    if (ok) setConfirmReceiveOpen(false);
  }

  return (
    <div>
      <NoticeBanner notice={notice} onClose={clearNotice} />
      <PageHeader
        title="採購與到貨驗收"
        description="依序執行「建立採購申請 → 主管核准採購 → 到貨品檢驗收入庫」，允收品項自動入庫並立應付貨款。"
      />
      <ProductionSubNav />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        {/* Procurement & Receiving Form */}
        <section className="px-card min-w-0 p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900">採購下單與到貨驗收作業</h2>
          <p className="mt-1 text-xs text-slate-500">
            可先送出採購單並由主管核准，再選擇已核准採購單執行到貨驗收；退貨數由「到貨數 − 允收數」自動計算。
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!activePo) return;
              setConfirmReceiveOpen(true);
            }}
            className="mt-4 space-y-4 text-sm"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">收貨門市 *</label>
                <select value={storeId} onChange={(e) => setStoreId(e.target.value)} className="px-input">
                  <option value="STORE-TPE-001">台北大安店</option>
                  <option value="STORE-TPE-002">台北信義店</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">供應商 *</label>
                <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className="px-input">
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">採購商品 *</label>
              <select value={productId} onChange={(e) => setProductId(e.target.value)} className="px-input">
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}（售價 {formatNtd(p.selling_price)}）
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">訂購／到貨數 *</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={orderedQty}
                  onChange={(e) => {
                    const next = Math.max(1, Number(e.target.value));
                    setOrderedQty(next);
                    if (acceptedQty > next) setAcceptedQty(next);
                  }}
                  className="px-input tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">允收數量 *</label>
                <input
                  type="number"
                  min={0}
                  max={orderedQty}
                  required
                  value={acceptedQty}
                  onChange={(e) => setAcceptedQty(Math.min(orderedQty, Math.max(0, Number(e.target.value))))}
                  className="px-input tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">退貨數量</label>
                <div className="px-input flex items-center bg-slate-50 font-semibold text-slate-700 tabular-nums">
                  {rejectedQty}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">進貨單價 *</label>
                <input
                  type="number"
                  min={1}
                  step="0.01"
                  required
                  value={unitCost}
                  onChange={(e) => setUnitCost(Number(e.target.value))}
                  className="px-input tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">批號有效期限 *</label>
                <input
                  type="date"
                  required
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="px-input"
                />
              </div>
            </div>

            {rejectedQty > 0 && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">退貨原因 *</label>
                <input
                  type="text"
                  required
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="px-input"
                />
              </div>
            )}

            {/* Step 1: Submit New PO */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <div className="mb-2 text-xs font-bold text-slate-800">步驟一：建立新採購申請單</div>
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmSubmitPoOpen(true)}
                className="px-btn w-full"
              >
                送出採購單（待主管核准）
              </button>
            </div>

            {/* Step 2: Select Approved PO & Receive */}
            <div className="space-y-3 rounded-lg border border-blue-200 bg-blue-50/50 p-3.5">
              <div className="text-xs font-bold text-px-navy">步驟二：選擇已核准採購單執行到貨驗收</div>
              <select
                value={activePo?.id ?? ""}
                onChange={(e) => setPurchaseId(e.target.value)}
                className="px-input"
              >
                <option value="">
                  {receivingOrders.length === 0 ? "目前無待驗收採購單，請先建立並核准" : "請選擇待驗收採購單"}
                </option>
                {receivingOrders.map((o) => {
                  const item = purchaseOrderItems.find((i) => i.purchase_order_id === o.id);
                  const arrived = item
                    ? receivingRecords
                        .filter((r) => r.purchase_order_item_id === item.id)
                        .reduce((sum, r) => sum + r.received_qty, 0)
                    : 0;
                  const prodName = item ? products.find((p) => p.id === item.product_id)?.name : "";
                  const remaining = item ? Math.max(0, item.ordered_qty - arrived) : 0;
                  return (
                    <option key={o.id} value={o.id}>
                      {prodName} · {o.id} · 尚欠 {remaining} 件
                    </option>
                  );
                })}
              </select>

              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm">
                <span className="text-slate-600">本次允收應付總額</span>
                <span className="text-base font-bold text-px-navy tabular-nums">{formatNtd(acceptedTotal)}</span>
              </div>

              <button type="submit" disabled={busy || !activePo} className="px-btn px-btn-navy w-full">
                完成驗收入庫並立應付貨款
              </button>
            </div>
          </form>
        </section>

        {/* Purchase & Receiving History */}
        <section className="px-card min-w-0 overflow-hidden">
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-900">採購單清單與核准作業</h2>
          </div>

          <div className="px-table-wrap">
            <table className="w-full min-w-[460px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="whitespace-nowrap px-3.5 py-2.5 font-semibold">採購單號 / 門市</th>
                  <th className="whitespace-nowrap px-3.5 py-2.5 font-semibold">供應商</th>
                  <th className="whitespace-nowrap px-3.5 py-2.5 text-right font-semibold">總金額</th>
                  <th className="whitespace-nowrap px-3.5 py-2.5 font-semibold">狀態與核准</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {purchaseOrders.map((po) => {
                  const sup = suppliers.find((s) => s.id === po.supplier_id);
                  return (
                    <tr key={po.id} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-3.5 py-3">
                        <div className="font-mono font-semibold text-px-navy">{po.id}</div>
                        <div className="text-[11px] text-slate-500">
                          {getStoreLabel(po.store_id)} · {po.order_date}
                        </div>
                      </td>
                      <td className="px-3.5 py-3 font-medium text-slate-800">{sup?.name ?? po.supplier_id}</td>
                      <td className="whitespace-nowrap px-3.5 py-3 text-right font-bold tabular-nums">
                        {formatNtd(po.total_amount)}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge status={po.order_status} />
                          {po.order_status === "SUBMITTED" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => setApprovePoId(po.id)}
                              className="px-btn px-btn-navy !px-2.5 !py-1 text-[11px]"
                            >
                              核准採購
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-200 px-5 py-4">
            <h3 className="mb-3 text-xs font-bold text-slate-700">驗收品檢明細</h3>
            <div className="space-y-2">
              {receivingRecords.map((rv) => (
                <div
                  key={rv.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-mono font-semibold text-slate-900">{rv.id}</div>
                    <div className="text-[11px] text-slate-500">
                      到貨 {rv.received_qty} · 允收 {rv.accepted_qty} · 退貨 {rv.rejected_qty}
                      {rv.rejection_reason ? `（${rv.rejection_reason}）` : ""}
                    </div>
                  </div>
                  <StatusBadge status={rv.inspection_status} />
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Confirm Submit PO */}
      <ConfirmDialog
        open={confirmSubmitPoOpen}
        title="確認送出採購申請單"
        description="送出後將建立待核准採購單，需經主管核准後方可執行到貨驗收。"
        details={[
          { label: "門市", value: getStoreLabel(storeId) },
          { label: "供應商", value: selectedSupplier?.name ?? supplierId },
          { label: "商品", value: selectedProduct?.name ?? productId },
          { label: "訂購數量", value: `${orderedQty} 件` },
          { label: "預估採購總額", value: formatNtd(roundMoney(orderedQty * unitCost)) },
        ]}
        confirmLabel="確認送出"
        busy={busy}
        onConfirm={() => void submitNewPo()}
        onCancel={() => setConfirmSubmitPoOpen(false)}
      />

      {/* Confirm Approve PO */}
      <ConfirmDialog
        open={Boolean(approvePoTarget)}
        title="確認核准採購單"
        description="核准後該採購單將開放門市人員進行到貨驗收與入庫作業。"
        details={
          approvePoTarget
            ? [
                { label: "採購單號", value: approvePoTarget.id },
                { label: "門市", value: getStoreLabel(approvePoTarget.store_id) },
                { label: "總金額", value: formatNtd(approvePoTarget.total_amount) },
              ]
            : undefined
        }
        confirmLabel="確認核准"
        busy={busy}
        onConfirm={() => void confirmApprovePo()}
        onCancel={() => setApprovePoId(null)}
      />

      {/* Confirm Receive */}
      <ConfirmDialog
        open={confirmReceiveOpen && Boolean(activePo)}
        title="確認提交採購到貨驗收"
        description="驗收完成後將自動新增批號入庫至門市倉庫，並於財務管理建立對應之應付帳款。"
        details={[
          { label: "採購單號", value: activePo?.id ?? "—" },
          { label: "收貨門市", value: getStoreLabel(storeId) },
          { label: "商品", value: selectedProduct?.name ?? productId },
          { label: "允收 / 退貨", value: `${acceptedQty} / ${rejectedQty}` },
          { label: "應付金額", value: formatNtd(acceptedTotal) },
        ]}
        confirmLabel="確認驗收入庫"
        busy={busy}
        onConfirm={() => void submitProcurement()}
        onCancel={() => setConfirmReceiveOpen(false)}
      />
    </div>
  );
}
