import { useEffect, useRef, useState } from "react";
import { CheckCircle2, AlertCircle, X, ArrowRight } from "lucide-react";
import { useStore } from "@/components/Workspace";
import { Photo, Stepper, Stock } from "../inventory/Controls";
import type { Product } from "../inventory/api";
import { placeOrder, type Attempt } from "./api";

export function Dialog({
  title,
  close,
  children,
  busy = false,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
  busy?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = ref.current!;
    element.showModal();
    element.querySelector("input")?.focus();
    return () => element.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="row">
        <h2>{title}</h2>
        <button
          className="close"
          aria-label="Close"
          disabled={busy}
          onClick={close}
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Details({ item }: { item: Attempt }) {
  const ok = item.status === "Confirmed";
  return (
    <>
      <div className={"notice " + (ok ? "success" : "")} role="status">
        {ok ? <CheckCircle2 /> : <AlertCircle />}
        <div>
          <strong>Order {item.status.toLowerCase()}</strong>
          <p>
            {item.message}{" "}
            {item.status === "Unconfirmed"
              ? "Check stock before placing another order."
              : ""}
          </p>
        </div>
      </div>
      <dl>
        {Object.entries({
          Product: item.name,
          Quantity: item.quantity,
          "Customer ID": item.customerId,
          "Order ID": item.orderId,
          "Reservation ID": item.reservationId,
          "Stock at response": item.remaining,
          Response:
            (item.code ? "HTTP " + item.code : "No response") +
            " · " +
            item.ms +
            " ms",
        }).map(
          ([key, val]) =>
            val !== undefined && (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{val}</dd>
              </div>
            ),
        )}
      </dl>
    </>
  );
}
export function Checkout({
  product,
  initial,
  close,
}: {
  product: Product;
  initial: number;
  close: (reset: boolean) => void;
}) {
  const { record, error } = useStore();
  const [customer, setCustomer] = useState("");
  const [qty, setQty] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Attempt>();
  const finish = () => close(result?.status === "Confirmed");
  const valid =
    customer.trim() && qty <= product.availableStock && qty > 0 && !error;
  return (
    <Dialog
      title={result ? "Order details" : "Checkout"}
      close={finish}
      busy={busy}
    >
      {result ? (
        <>
          <Details item={result} />
          <button className="primary full" onClick={finish}>
            Done
          </button>
        </>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!valid || busy) return;
            setBusy(true);
            const outcome = await placeOrder(
              {
                productId: product.productId,
                customerId: customer.trim(),
                quantity: qty,
              },
              product.name,
            );
            setResult(outcome);
            record(outcome);
            setBusy(false);
          }}
        >
          <div className="summary">
            <Photo id={product.productId} />
            <div>
              <h3>{product.name}</h3>
              <Stock count={product.availableStock} />
            </div>
          </div>
          <fieldset disabled={busy}>
            <label>
              Customer ID
              <input
                required
                value={customer}
                placeholder="e.g. CUST-101"
                onChange={(e) => setCustomer(e.target.value)}
              />
            </label>
            <div className="row qty">
              Quantity
              <Stepper
                name={product.name}
                value={qty}
                max={product.availableStock}
                change={setQty}
              />
            </div>
          </fieldset>
          {error ? (
            <p role="alert">{error}</p>
          ) : (
            qty > product.availableStock && (
              <p role="alert">
                Stock changed. Reduce your quantity or close checkout.
              </p>
            )
          )}
          <button
            type="submit"
            disabled={!valid || busy}
            className="primary full"
          >
            {busy ? "Placing order…" : "Place order"} <ArrowRight size={17} />
          </button>
        </form>
      )}
    </Dialog>
  );
}
