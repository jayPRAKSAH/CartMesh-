"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  ReceiptText,
  Activity,
  Moon,
  Sun,
  RefreshCw,
} from "lucide-react";
import { request } from "@/lib/api";
import { getInventory, type Product } from "@/features/inventory/api";
import type { Attempt } from "@/features/orders/api";

type Service = { name: string; up: boolean; code: number; ms: number };
type State = {
  products: Product[];
  services: Service[];
  updated: number;
  loading: boolean;
  error: string;
  history: Attempt[];
  temporary: boolean;
  record: (item: Attempt) => void;
  refresh: () => void;
};
const Store = createContext<State | null>(null);
export const useStore = () => useContext(Store)!;
const key = "cartmesh.orders.v1";
const links = [
  ["/", "Products", LayoutGrid],
  ["/orders", "Orders", ReceiptText],
  ["/dashboard", "Dashboard", Activity],
] as const;

export function Workspace({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [products, setProducts] = useState<Product[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [history, setHistory] = useState<Attempt[]>([]);
  const [temporary, setTemporary] = useState(false);
  const [dark, setDark] = useState(false);
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState(0);
  const [loading, setLoading] = useState(true);
  const latest = useRef(0);
  const refresh = useCallback(async () => {
    const token = ++latest.current;
    setLoading(true);
    const inventory = getInventory().then(({ data, ok }) => {
      if (latest.current !== token) return;
      if (ok && Array.isArray(data?.products)) {
        setProducts(data.products);
        setError("");
      } else
        setError(
          "Inventory unavailable. Check the inventory service on port 4002.",
        );
    });
    const health = Promise.all(
      ["orders", "inventory"].map(async (endpoint) => {
        const { data, ok, code, ms } = await request<{ status: string }>(
          "health/" + endpoint,
        );
        return {
          name: endpoint === "orders" ? "Order service" : "Inventory service",
          up: ok && data?.status === "UP",
          code,
          ms,
        };
      }),
    );
    const [checks] = await Promise.all([health, inventory]);
    if (latest.current !== token) return;
    setServices(checks);
    setUpdated(Date.now());
    setLoading(false);
  }, []);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (Array.isArray(saved)) setHistory(saved);
      setDark(localStorage.getItem("cartmesh.theme") === "dark");
    } catch {
      setTemporary(true);
    }
    refresh();
    const timer = setInterval(() => {
      if (!document.hidden) refresh();
    }, 15000);
    return () => {
      clearInterval(timer);
      latest.current++;
    };
  }, [refresh]);
  function record(item: Attempt) {
    const next = [item, ...history].slice(0, 100);
    setHistory(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      setTemporary(true);
    }
    refresh();
  }
  const healthy = services.every((s) => s.up);
  return (
    <Store.Provider
      value={{
        products,
        services,
        updated,
        loading,
        error,
        history,
        temporary,
        record,
        refresh,
      }}
    >
      <div className={"workspace" + (dark ? " dark" : "")}>
        <header>
          <div className="wrap bar">
            <Link className="brand" href="/">
              <svg
                width="35"
                height="35"
                viewBox="0 0 40 40"
                aria-hidden="true"
              >
                <path d="M20 1 37 10 20 19 3 10Z" fill="#7256f9" />
                <path d="m3 13 15.5 8.2V39L3 30.6Z" fill="#9986ff" />
                <path
                  d="M37 13 21.5 21.2V39L37 30.6V24l-9.6 5.1v-5L37 19Z"
                  fill="#5035da"
                />
              </svg>
              CartMesh
            </Link>
            <nav>
              {links.map(([url, title, Icon]) => (
                <Link
                  key={url}
                  href={url}
                  aria-current={pathname === url ? "page" : undefined}
                >
                  <Icon size={18} />
                  {title}
                </Link>
              ))}
            </nav>
            <div className="tools">
              <Link
                href="/dashboard"
                className={
                  "health " + (!updated ? "waiting" : healthy ? "" : "bad")
                }
              >
                <i />
                {!updated
                  ? "Checking services"
                  : healthy
                    ? "Services online"
                    : "Service issue"}
              </Link>
              <button
                aria-label={dark ? "Light mode" : "Dark mode"}
                className="theme"
                onClick={() => {
                  setDark(!dark);
                  try {
                    localStorage.setItem(
                      "cartmesh.theme",
                      dark ? "light" : "dark",
                    );
                  } catch {}
                }}
              >
                {dark ? <Sun /> : <Moon />}
              </button>
            </div>
          </div>
        </header>
        <main className="wrap">{children}</main>
      </div>
    </Store.Provider>
  );
}
export function Refresh() {
  const { loading, refresh } = useStore();
  return (
    <button
      className="square"
      onClick={refresh}
      disabled={loading}
      aria-label="Refresh data"
      title="Refresh data"
    >
      <RefreshCw size={17} className={loading ? "spin" : ""} />
    </button>
  );
}
