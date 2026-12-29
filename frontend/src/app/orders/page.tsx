"use client";
import { useState } from "react";
import { useStore } from "@/components/Workspace";
import { History } from "@/features/orders/History";
export default function Orders() {
  const { history, temporary } = useStore();
  const [status, setStatus] = useState("All statuses");
  return (
    <>
      <div className="heading">
        <div>
          <h1>Orders</h1>
          <p>
            {temporary
              ? "Storage unavailable. Showing this session only."
              : "Last 100 attempts saved in this browser."}
          </p>
        </div>
        <select
          aria-label="Order status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {["All statuses", "Confirmed", "Rejected", "Unconfirmed"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <History
        items={history.filter(
          (item) => status === "All statuses" || item.status === status,
        )}
        filtered={status !== "All statuses"}
      />
    </>
  );
}
