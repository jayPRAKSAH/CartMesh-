"use client";
import { Search, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Refresh, useStore } from "@/components/Workspace";
import { Card } from "@/features/inventory/Product";
import { History } from "@/features/orders/History";
export default function Products() {
  const { products, loading, error, history } = useStore();
  const [query, setQuery] = useState("");
  const filtered = products.filter((p) =>
    (p.name + " " + p.productId)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const units = products.reduce((sum, p) => sum + p.availableStock, 0);
  return (
    <>
      <div className="heading">
        <div>
          <h1>Product catalog</h1>
          <p>
            {error ? (
              "Stock could not be updated"
            ) : !products.length && loading ? (
              "Loading inventory…"
            ) : (
              <>
                {products.length} products <b>·</b> {units} units available
              </>
            )}
          </p>
        </div>
        <div className="filters">
          <label className="search">
            <Search size={18} />
            <input
              type="search"
              aria-label="Search products"
              placeholder="Search products..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <Refresh />
        </div>
      </div>
      {error && (
        <div className="notice" role="alert">
          {error} {products.length > 0 ? "Showing the last known stock." : ""}
        </div>
      )}
      <div className="grid">
        {filtered.map((p) => (
          <Card key={p.productId} product={p} disabled={!!error} />
        ))}
      </div>
      {!filtered.length && !error && (
        <div className="panel empty">
          {loading ? (
            "Loading products…"
          ) : !products.length ? (
            "Inventory is empty."
          ) : (
            <>
              No matching products.
              <button className="link" onClick={() => setQuery("")}>
                Clear search
              </button>
            </>
          )}
        </div>
      )}
      <section>
        <div className="row sectionTitle">
          <h2>Recent orders</h2>
          <Link href="/orders" className="link">
            View all orders <ArrowRight size={16} />
          </Link>
        </div>
        <History items={history.slice(0, 3)} />
      </section>
    </>
  );
}
