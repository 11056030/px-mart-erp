"use client";
import Image from "next/image";
import { useEffect, useState, ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { pages, Identity, access } from "@/lib/policy";
import { Session, auth } from "@/components/Session";
import { getStoreLabel } from "@/lib/formatters";
const icons = [
  "M3 10L12 3l9 7v11H3zM10 21v-7h4v7",
  "M2 3h3l3 13h11l3-10H6M9 20h1m8 0h1",
  "M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M8 4l9 5",
  "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a8 6 0 0 1 16 0v2",
  "M2 9l10-6 10 6H2m3 3v6m7-6v6m7-6v6M2 21h20",
  "M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6",
  "M3 6h18M3 12h18M3 18h18",
];
function Icon({ i }: { i: number }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[i]} />
    </svg>
  );
}
export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname(),
    [u, set] = useState<Identity>(),
    [mini, toggle] = useState(false),
    [open, drawer] = useState(false),
    [fold, collapse] = useState<string[]>([]),
    [msg, say] = useState("");
  useEffect(() => {
    if (path === "/login") return;
    let active = true;
    fetch("/api/auth", { cache: "no-store" })
      .then(async (r) => {
        if (r.status === 401) return location.replace("/login");
        const data = await r.json();
        if (active) r.ok ? set(data) : say(data.error);
      })
      .catch(() => say("連線中斷，請重新整理"));
    let timer: ReturnType<typeof setTimeout>;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        void auth("logout").finally(() => location.replace("/login"));
      }, 1800000);
    };
    reset();
    window.addEventListener("pointerdown", reset);
    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener("pointerdown", reset);
    };
  }, [path]);
  if (path === "/login") return <>{children}</>;
  if (!u) return <p className="p-8">{msg || "載入中…"}</p>;
  const groups = Array.from(
    new Set(Object.values(pages).map((p) => p[2])),
  ).slice(0, -1);
  return (
    <Session.Provider value={u}>
      <div className={"frame " + (mini ? "mini " : "") + (open ? "shown" : "")}>
        {open && (
          <button
            className="fixed inset-0 bg-black/40 z-30 lg:hidden"
            aria-label="關閉選單"
            onClick={() => drawer(false)}
          />
        )}
        <aside>
          <Link href="/" className="brand">
            <Image priority width={168} height={30}
              src={
                mini && !open
                  ? "/images/px-emblem.png"
                  : "/images/pxmart-logo-white.svg"
              }
              alt="全聯福利中心"
            />
          </Link>
          <nav>
            {groups.map((g, i) => {
              const links = Object.entries(pages).filter(
                ([p, v]) => g === v[2] && access(u, p),
              );
              if (!links.length) return null;
              return (
                <div key={g}>
                  <button
                    title={g}
                    className={pages[path]?.[2] === g ? "current" : ""}
                    onClick={() => {
                      if (mini) toggle(false);
                      if (!i) {
                        location.assign("/");
                        return;
                      }
                      collapse(
                        fold.includes(g)
                          ? fold.filter((x) => x !== g)
                          : [...fold, g],
                      );
                    }}
                  >
                    <Icon i={i} />
                    <span>{i ? g : "工作首頁"}</span>
                    {!!i && <small>{fold.includes(g) ? "＋" : "−"}</small>}
                  </button>
                  {!!i &&
                    !fold.includes(g) &&
                    links.map(([p, v]) => (
                      <Link
                        key={p}
                        onClick={() => drawer(false)}
                        href={p}
                        aria-current={path === p ? "page" : undefined}
                      >
                        {v[0]}
                      </Link>
                    ))}
                </div>
              );
            })}
          </nav>
          <div className="sideline">企業資源管理系統</div>
        </aside>
        <header>
          <button
            aria-label="切換選單"
            onClick={() => (innerWidth < 1024 ? drawer(!open) : toggle(!mini))}
          >
            <Icon i={6} />
          </button>
          <span className="hidden md:block">
            {pages[path]?.[2]}　/　<strong>{pages[path]?.[0]}</strong>
          </span>
          <select
            aria-label="目前門市"
            className="ml-auto"
            value={u.store}
            disabled={u.stores.length === 1}
            onChange={async (e) => {
              await auth("store", { store: e.target.value });
              location.reload();
            }}
          >
            {u.stores.map((x) => (
              <option key={x} value={x}>
                {getStoreLabel(x)}
              </option>
            ))}
          </select>
          <Link href="/profile">
            <b>{u.name}</b>
            <small className="hidden sm:block">{u.title}</small>
          </Link>
          <button
            onClick={async () => {
              await auth("logout");
              location.replace("/login");
            }}
          >
            登出
          </button>
        </header>
        <main>
          {access(u, path) ? (
            children
          ) : (
            <div className="panel">
              您沒有此頁權限。<Link href="/">返回工作首頁</Link>
            </div>
          )}
        </main>
      </div>
    </Session.Provider>
  );
}
