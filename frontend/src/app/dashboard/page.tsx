"use client";
import { Server, Boxes } from "lucide-react";
import { Refresh, useStore } from "@/components/Workspace";
import { History } from "@/features/orders/History";
import { Stock } from "@/features/inventory/Controls";
export default function Dashboard() {
  const { services, updated, products, error, history } = useStore();
  return (
    <>
      <div className="heading">
        <div>
          <h1>Dashboard</h1>
          <p>
            Refreshes every 15 seconds{" "}
            {updated > 0 && (
              <> · Last check {new Date(updated).toLocaleTimeString()}</>
            )}
          </p>
        </div>
        <Refresh />
      </div>
      <div className="services">
        {!updated && "Checking services…"}
        {services.map((s, index) => (
          <div key={s.name} className="panel service">
            <div className="row">
              <h3>
                {index ? <Boxes size={20} /> : <Server size={20} />}
                {s.name}
              </h3>
              <span className={"pill " + (s.up ? "green" : "red")}>
                <i />
                {s.up ? "Online" : "Offline"}
              </span>
            </div>
            <p>
              GET /health <b>·</b> {s.code ? "HTTP " + s.code : "No response"}{" "}
              <b>·</b> {s.ms} ms
            </p>
          </div>
        ))}
      </div>
      <section>
        <h2 className="sectionTitle">Inventory</h2>
        {error ? (
          <div className="notice">{error}</div>
        ) : (
          <div className="panel inventory">
            {products.map((p) => (
              <div className="row" key={p.productId}>
                <strong>{p.name}</strong>
                <Stock count={p.availableStock} />
              </div>
            ))}
            {updated > 0 && !products.length && <p>Inventory is empty.</p>}
          </div>
        )}
      </section>
      <section>
        <h2 className="sectionTitle">Recent order requests</h2>
        <History items={history.slice(0, 5)} />
      </section>
    </>
  );
}
