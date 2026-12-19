import { NextResponse } from "next/server";
import { getFullErpSnapshot } from "@/services/erp.service";
import {
  createAndApproveStockCount,
  submitPurchase,
  approvePurchase,
  approveStockCount,
  createProduct,
  createPurchaseAndReceive,
  createSupplier,
  replenishToSalesFloor,
} from "@/services/production.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    switch (body.action) {
      case "create_product": {
        const prod = await createProduct(body.payload);
        return NextResponse.json({
          message: `商品主檔「${prod.name}」(${prod.id}) 已建立。`,
          data: prod,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "create_supplier": {
        const sup = await createSupplier(body.payload);
        return NextResponse.json({
          message: `供應商「${sup.name}」(${sup.id}) 已建立。`,
          data: sup,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "submit_purchase":
      case "approve_purchase":
      case "approve_count": {
        const data = body.action === "submit_purchase" ? await submitPurchase(body.payload)
          : body.action === "approve_purchase" ? await approvePurchase(body.payload.id)
          : await approveStockCount(body.payload.id, body.payload.approved_by);
        return NextResponse.json({ message: `單據 ${data.id} 已更新`, data, snapshot: await getFullErpSnapshot() });
      }
      case "purchase_receive": {
        const res = await createPurchaseAndReceive(body.payload);
        return NextResponse.json({
          message: `採購驗收 ${res.receiving.id} 完成（允收 ${res.receiving.accepted_qty}），合格品已入庫。`,
          data: res,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "replenish": {
        const rec = await replenishToSalesFloor(body.payload);
        return NextResponse.json({
          message: `補貨單 ${rec.id} 完成：倉庫調撥 ${rec.replenishment_qty} 件至賣場陳列。`,
          data: rec,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "stock_count": {
        const sc = await createAndApproveStockCount(body.payload);
        return NextResponse.json({
          message: sc.count_status === "PENDING_APPROVAL" ? `盤點單 ${sc.id} 已送審` : `盤點單 ${sc.id} 已覆核`,
          data: sc,
          snapshot: await getFullErpSnapshot(),
        });
      }
      default:
        return NextResponse.json({ error: "未知的生產模組操作" }, { status: 400 });
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "生產模組處理失敗" },
      { status: 400 }
    );
  }
}
