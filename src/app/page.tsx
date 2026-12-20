"use client";
import Link from "next/link";
import { useUser } from "@/components/Session";
import { useErpData } from "@/hooks/useErpData";
import { todayDate, getStoreLabel, formatNtd } from "@/lib/formatters";
import { access, pages } from "@/lib/policy";
export default function Home() {
  const u = useUser(),
    { snapshot, notice } = useErpData();
  if (!snapshot) return <p>{notice?.text || "載入工作清單…"}</p>;
  const d = snapshot.tables,
    t = todayDate(),
    p = "/production/procurement",
    o = "/production/operations",
    m = d.purchase_orders.filter((x) => x.order_status === "SUBMITTED"),
    r = d.purchase_orders.filter((x) =>
      ["APPROVED", "PARTIALLY_RECEIVED"].includes(x.order_status),
    ),
    c = d.stock_counts.filter((x) => x.count_status === "PENDING_APPROVAL"),
    sales = d.sales_orders.filter((x) => x.created_at.startsWith(t));
  const metrics: [string, string | number, string][] = [];
  const jobs: [string, string, string][] = [];
  if (u.can("sales.read"))
    metrics.push(
      [
        "今日銷售額",
        formatNtd(sales.reduce((n, x) => n + x.final_amount, 0)),
        "/marketing",
      ],
      ["今日交易", sales.length, "/marketing"],
    );
  if (u.can("procure.read")) {
    metrics.push(
      ["待審採購", m.length, p + "?status=SUBMITTED"],
      ["待到貨", r.length, p + "?status=open"],
    );
    for (const x of [
      ...m,
      ...r,
      ...d.purchase_orders.filter(
        (x) => x.order_status === "DRAFT" && x.employee_id === u.emp,
      ),
    ])
      jobs.push([
        x.order_status === "DRAFT"
          ? "採購草稿"
          : m.includes(x)
            ? "採購待審"
            : x.expected_delivery_date && x.expected_delivery_date < t
              ? "到貨逾期"
              : "待驗收",
        x.id + "　" + formatNtd(x.total_amount),
        p + "?q=" + x.id,
      ]);
  }
  if (u.can("count.read")) {
    metrics.push(["待審盤點", c.length, o]);
    for (const x of c) jobs.push(["盤點待審", x.id, o]);
  }
  if (u.can("inventory.read"))
    metrics.push([
      "在庫件數",
      snapshot.kpis.total_inventory_units,
      "/production",
    ]);
  if (u.can("finance.read")) {
    metrics.push([
      "應付餘額",
      formatNtd(snapshot.kpis.total_ap_outstanding),
      "/finance/payables",
    ]);
    for (const x of d.accounts_payable.filter(
      (x) => !["VOID", "PAID"].includes(x.payable_status),
    ))
      jobs.push([
        "應付帳款",
        x.invoice_number + "　" + x.due_date,
        "/finance/payables",
      ]);
  }
  if (u.can("hr.read"))
    metrics.push(["在職人員", snapshot.kpis.active_employees_count, "/hr"]);
  if (u.can("salary.read") || u.can("pay.read"))
    for (const x of d.salary_records.filter(
      (x) => x.payment_status === (u.can("pay.read") ? "CONFIRMED" : "DRAFT"),
    ))
      jobs.push([
        u.can("pay.read") ? "待撥款" : "薪資待確認",
        x.id,
        u.can("pay.read") ? "/finance/payroll" : "/hr",
      ]);
  const exp = d.product_batches
    .filter(
      (x) =>
        x.expiry_date &&
        Date.parse(x.expiry_date) - Date.parse(t) <= 3 * 86400000 &&
        d.inventory.some((y) => y.batch_id === x.id && y.quantity > 0),
    )
    .sort((x, y) => String(x.expiry_date).localeCompare(String(y.expiry_date)));
  return (
    <>
      <div className="tools">
        <h1 className="mr-auto">工作首頁</h1>
        <span className="sub">
          {getStoreLabel(u.store)}　{t.replaceAll("-", "/")}
        </span>
      </div>
      {!!metrics.length && (
        <div className="panel metrics">
          {metrics.map(([label, n, url]) => (
            <Link key={label} href={url}>
              {label}
              <b>{n}</b>
            </Link>
          ))}
        </div>
      )}
      <div className="split">
        <section className="panel">
          <h2>
            待處理事項　<span className="ink">{jobs.length}</span>
          </h2>
          {jobs.map(([n, v, l]) => (
            <Link className="rowline" href={l} key={v}>
              <strong>{n}</strong>
              <small>{v}</small>
              <span className="ink">查看 ›</span>
            </Link>
          ))}
          {!jobs.length && <p className="sub my-6">目前沒有待處理的單據</p>}
          {!jobs.length && sales.length === 0 && d.sales_orders.length > 0 && (
            <div className="mt-6">
              <h2>近期交易</h2>
              {d.sales_orders
                .slice()
                .sort((x, y) => y.created_at.localeCompare(x.created_at))
                .slice(0, 4)
                .map((x) => (
                  <div className="rowline" key={x.id}>
                    <small>{x.created_at}</small>
                    <span>{x.channel === "POS_STORE" ? "門市" : "小時達"}</span>
                    <b>{formatNtd(x.final_amount)}</b>
                  </div>
                ))}
            </div>
          )}
          <div className="tools mt-6">
            {Object.entries(pages)
              .filter(([l]) => l !== "/" && access(u, l))
              .map(([l, v]) => (
                <Link key={l} className="px-btn" href={l}>
                  {v[0]}
                </Link>
              ))}
          </div>
        </section>
        <section className="panel">
          <h2>{u.can("inventory.read") ? "效期提醒" : "我的帳號"}</h2>
          {u.can("inventory.read") ? (
            exp.length ? (
              exp.map((x) => (
                <Link
                  className="rowline"
                  href={"/production?q=" + encodeURIComponent(x.batch_number)}
                  key={x.id}
                >
                  <span>
                    {d.products.find((y) => y.id === x.product_id)?.name}
                    <small className="block">{x.expiry_date}</small>
                  </span>
                  <span className="text-red-700">
                    {x.expiry_date! < t ? "已過期" : "三日內到期"}
                  </span>
                </Link>
              ))
            ) : (
              <p className="my-5 sub">無逾期或三日內到期庫存</p>
            )
          ) : (
            <Link href="/profile" className="rowline">
              {u.name} · {u.title}
              <span className="ink">個人資料 ›</span>
            </Link>
          )}
        </section>
      </div>
    </>
  );
}
