import { useState } from "react";
import { ReceiptText, ChevronRight } from "lucide-react";
import type { Attempt } from "./api";
import { Details, Dialog } from "./Checkout";
import { Photo } from "../inventory/Controls";
export function History({
  items,
  filtered = false,
}: {
  items: Attempt[];
  filtered?: boolean;
}) {
  const [selected, setSelected] = useState<Attempt>();
  if (!items.length)
    return (
      <div className="panel empty">
        <div className="receipt">
          <ReceiptText size={23} />
        </div>
        <div>
          <h3>{filtered ? "No matching orders" : "No orders yet"}</h3>
          <p>
            {filtered
              ? "Try a different status."
              : "Orders placed in this browser will appear here."}
          </p>
        </div>
      </div>
    );
  return (
    <div className="panel history">
      {items.map((item) => (
        <button
          key={item.id}
          className="entry"
          onClick={() => setSelected(item)}
        >
          <Photo id={item.productId} />
          <div className="grow">
            <strong>
              {item.name} × {item.quantity}
            </strong>
            <small>{item.customerId}</small>
          </div>
          <time>
            {new Date(item.time).toLocaleString("en-IN", {
              day: "numeric",
              month: "short",
              hour: "numeric",
              minute: "2-digit",
            })}
          </time>
          <small className="code">
            {item.code ? "HTTP " + item.code : "Offline"} · {item.ms} ms
          </small>
          <span
            className={
              "pill " +
              (item.status === "Confirmed"
                ? "green"
                : item.status === "Rejected"
                  ? "red"
                  : "amber")
            }
          >
            <i />
            {item.status}
          </span>
          <ChevronRight size={17} />
        </button>
      ))}
      {selected && (
        <Dialog title="Order details" close={() => setSelected(undefined)}>
          <Details item={selected} />
        </Dialog>
      )}
    </div>
  );
}
