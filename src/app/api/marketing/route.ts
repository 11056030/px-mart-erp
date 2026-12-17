import { NextResponse } from "next/server";
import { getFullErpSnapshot } from "@/services/erp.service";
import {
  applyXsgNearExpiryTags,
  checkoutSalesOrder,
  createPromotion,
  createScrapRecord,
  requestFefoReplenishment,
  togglePromotionActive,
} from "@/services/marketing.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    switch (body.action) {
      case "fefo_replenish": {
        const records = await requestFefoReplenishment(body.payload);
        return NextResponse.json({
          message: `已完成 FEFO 先到期先出調撥上架！共產生 ${records.length} 筆補貨紀錄並更新賣場庫存。`,
          data: records,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "apply_xsg_tags": {
        const promo = await applyXsgNearExpiryTags(body.payload);
        return NextResponse.json({
          message: `已套用「${promo.name}」惜食光電子標籤（${body.payload.batch_ids.length} 批），POS 收銀台即時生效！`,
          data: promo,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "checkout": {
        const res = await checkoutSalesOrder(body.payload);
        return NextResponse.json({
          message: `結帳成功 (${res.order.id})！實收 NT$${res.order.final_amount}（折讓 NT$${res.order.discount_amount}、贈點 ${res.order.earned_points} 點），已扣減賣場庫存並拋轉財務入帳。`,
          data: res,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "scrap": {
        const scrap = await createScrapRecord(body.payload);
        return NextResponse.json({
          message: `報廢單 ${scrap.id} 已立帳（進價成本損失 NT$${scrap.cost_loss}），已扣庫存並拋轉財務 SCRAP 傳票。`,
          data: scrap,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "create_promo": {
        const promo = await createPromotion(body.payload);
        return NextResponse.json({
          message: `促銷活動「${promo.name}」已建立並立即啟用。`,
          data: promo,
          snapshot: await getFullErpSnapshot(),
        });
      }
      case "toggle_promo": {
        const promo = await togglePromotionActive(body.id);
        return NextResponse.json({
          message: `促銷活動 ${promo.name} 已${promo.is_active ? "啟用" : "停用"}。`,
          data: promo,
          snapshot: await getFullErpSnapshot(),
        });
      }
      default:
        return NextResponse.json({ error: "未知的行銷模組操作" }, { status: 400 });
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "行銷模組處理失敗" },
      { status: 400 }
    );
  }
}
