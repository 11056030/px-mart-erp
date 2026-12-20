export const labels: Record<string, string> = {
  inventory: "庫存查詢",
  procure: "採購管理",
  receive: "到貨驗收",
  move: "補貨調撥",
  count: "庫存盤點",
  master: "商品與供應商",
  sales: "門市銷售",
  promo: "促銷管理",
  hr: "人事出勤",
  salary: "薪資核算",
  finance: "財務帳務",
  pay: "薪資付款",
  admin: "系統管理",
};
export const ops: Record<string, string> = {
  read: "查詢",
  create: "新增",
  edit: "修改",
  submit: "送出",
  approve: "核准",
  reject: "駁回",
  void: "作廢",
  export: "匯出",
};
export const roles: Record<string, string> = {
  admin: "系統管理員",
  director: "營運主管",
  manager: "門市店長",
  staff: "門市員工",
  buyer: "採購人員",
  warehouse: "倉管驗收",
  marketing: "行銷人員",
  hr: "人資人員",
  finance: "財務人員",
};
export const defaults: Record<string, string> = {
  admin: "admin.*",
  director:
    "inventory.read inventory.export procure.read count.read sales.read finance.read master.read move.read receive.read",
  manager:
    "sales.edit inventory.read inventory.export procure.read procure.approve procure.reject count.read count.approve count.reject receive.read move.read sales.read master.read",
  staff: "inventory.read sales.read sales.create",
  buyer:
    "inventory.read inventory.export procure.read procure.create procure.submit procure.void receive.read master.*",
  warehouse:
    "sales.read sales.edit inventory.read procure.read receive.* count.read count.submit move.*",
  marketing: "sales.read promo.* inventory.read",
  hr: "hr.* salary.*",
  finance: "finance.* pay.*",
};
export function expand(s: string) {
  return s
    .split(" ")
    .flatMap((k) =>
      k.endsWith(".*") ? Object.keys(ops).map((o) => k.slice(0, -1) + o) : [k],
    );
}
export type Identity = {
  login: string;
  name: string;
  emp: string;
  title: string;
  permissions: string[];
  stores: string[];
  store: string;
};
export function allowed(u: Identity, k: string) {
  return (
    u.permissions.includes(k) &&
    u.permissions.includes(k.split(".")[0] + ".read")
  );
}
export const pages: Record<string, [string, string, string]> = {
  "/": ["工作首頁", "", "首頁"],
  "/marketing": ["門市銷售與促銷", "sales promo", "銷售與行銷"],
  "/production": ["庫存查詢", "inventory", "生產與庫存"],
  "/production/procurement": [
    "採購與到貨驗收",
    "procure receive",
    "生產與庫存",
  ],
  "/production/operations": ["補貨調撥與盤點", "move count", "生產與庫存"],
  "/production/history": ["庫存異動", "inventory", "生產與庫存"],
  "/production/master": ["商品與供應商", "master", "生產與庫存"],
  "/hr": ["人事出勤與薪資", "hr", "人力資源"],
  "/finance": ["門市日結與收款", "finance", "財務管理"],
  "/finance/ledger": ["總帳傳票與關帳", "finance", "財務管理"],
  "/finance/payables": ["應付帳款與費用", "finance", "財務管理"],
  "/finance/payroll": ["薪資撥款", "pay", "財務管理"],
  "/integration": ["跨部門作業流程", "finance", "財務管理"],
  "/admin": ["帳號與權限", "admin", "系統管理"],
  "/profile": ["個人資料", "", "個人中心"],
};
export function access(u: Identity, path: string) {
  const page = pages[path];
  return (
    !!page &&
    (!page[1] || page[1].split(" ").some((k) => allowed(u, k + ".read")))
  );
}
