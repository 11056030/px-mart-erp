import fs from "fs";
import path from "path";
import mysql, { type Pool } from "mysql2/promise";
import type { ErpDatabase } from "@/lib/db";
import type { ErpTableName } from "@/types/erp";

const CATALOG_PATH = path.join(
  process.cwd(),
  ".agents",
  "skills",
  "px-mart-erp-copilot",
  "references",
  "schema-catalog.json",
);

let pool: Pool | null = null;
let cachedOrder: ErpTableName[] | null = null;
let cachedBooleans: Map<string, Set<string>> | null = null;
let cachedDateTypes: Map<string, Map<string, string>> | null = null;

function loadCatalogMeta() {
  if (cachedOrder && cachedBooleans && cachedDateTypes) {
    return {
      order: cachedOrder,
      booleans: cachedBooleans,
      dateTypes: cachedDateTypes,
    };
  }
  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, "utf-8")) as {
    ddl_creation_order: ErpTableName[];
    modules: Record<
      string,
      {
        tables: Record<
          string,
          { columns: Array<{ name: string; sql_type: string }> }
        >;
      }
    >;
  };
  cachedOrder = catalog.ddl_creation_order;
  cachedBooleans = new Map();
  cachedDateTypes = new Map();
  for (const mod of Object.values(catalog.modules)) {
    for (const [tname, tdata] of Object.entries(mod.tables)) {
      const boolSet = new Set<string>();
      const dtMap = new Map<string, string>();
      for (const col of tdata.columns) {
        if (col.sql_type === "BOOLEAN") boolSet.add(col.name);
        if (
          col.sql_type === "DATE" ||
          col.sql_type === "TIMESTAMP" ||
          col.sql_type === "TIME"
        ) {
          dtMap.set(col.name, col.sql_type);
        }
      }
      cachedBooleans.set(tname, boolSet);
      cachedDateTypes.set(tname, dtMap);
    }
  }
  return {
    order: cachedOrder,
    booleans: cachedBooleans,
    dateTypes: cachedDateTypes,
  };
}

export function isMysqlEnabled(): boolean {
  return process.env.DB_DRIVER === "mysql" || Boolean(process.env.MYSQL_HOST);
}

export function getPool(): Pool {
  if (!pool) {
    pool = mysql.createPool({
      serverPublicKey: process.env.MYSQL_SERVER_PUBLIC_KEY
        ? fs.readFileSync(process.env.MYSQL_SERVER_PUBLIC_KEY, "utf8")
        : undefined,
      host: process.env.MYSQL_HOST || "127.0.0.1",
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER || "pxmart",
      password: process.env.MYSQL_PASSWORD || "pxmart_password",
      database: process.env.MYSQL_DATABASE || "px_mart_erp",
      charset: "utf8mb4",
      decimalNumbers: true,
      dateStrings: true,
      waitForConnections: true,
      connectionLimit: 10,
    });
  }
  return pool;
}

export async function readAllFromMysql(
  connection?: mysql.PoolConnection,
): Promise<ErpDatabase> {
  const { order, booleans } = loadCatalogMeta();
  const dbPool = connection ?? getPool();
  const result = {} as Record<string, unknown[]>;

  for (const tname of order) {
    const [rows] = await dbPool.query(`SELECT * FROM \`${tname}\``);
    const boolSet = booleans.get(tname) ?? new Set<string>();
    const list = (rows as Record<string, unknown>[]).map((row) => {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(row)) {
        out[k] = boolSet.has(k) ? Boolean(v) : v;
      }
      return out;
    });
    result[tname] = list;
  }

  return result as unknown as ErpDatabase;
}

export async function writeChanges(data: ErpDatabase, prior: ErpDatabase) {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    for (const table of loadCatalogMeta().order) {
      const rows = new Map<string, any>(
        prior[table].map((r) => [r.id, r] as [string, any]),
      );
      for (const row of data[table] as any[]) {
        const before = rows.get(row.id);
        if (JSON.stringify(before) === JSON.stringify(row)) continue;
        if (!Object.keys(row).every((k) => /^[a-z_]+$/.test(k)))
          throw Error("欄位格式錯誤");
        if (!before) {
          await conn.query("INSERT INTO ?? SET ?", [table, row]);
          continue;
        }
        const [result] = await conn.query<mysql.ResultSetHeader>(
          "UPDATE ?? SET ? WHERE " +
            Object.keys(before)
              .map(() => "?? <=> ?")
              .join(" AND "),
          [table, row, ...Object.entries(before).flat()],
        );
        if (result.affectedRows !== 1) throw Error("資料已變更，請重新整理");
      }
    }
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}
