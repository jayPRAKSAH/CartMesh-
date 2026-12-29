import { Photo, Stepper, Stock } from "./Controls";
import { useState } from "react";
import type { Product } from "./api";
import { Checkout } from "@/features/orders/Checkout";

export function Card({
  product,
  disabled,
}: {
  product: Product;
  disabled: boolean;
}) {
  const [quantity, setQuantity] = useState(1);
  const [open, setOpen] = useState(false);
  const { name, productId, availableStock } = product;
  const value = Math.min(quantity, availableStock);
  return (
    <article className="panel product">
      <Photo id={productId} />
      <div className="info">
        <div className="row">
          <h2>{name}</h2>
          <Stock count={availableStock} />
        </div>
        <div className="actions">
          <Stepper
            name={name}
            max={availableStock}
            value={value}
            change={setQuantity}
          />
          <button
            className="primary"
            onClick={() => setOpen(true)}
            disabled={!value || disabled}
          >
            Order now <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
      {open && (
        <Checkout
          product={product}
          initial={value}
          close={(reset) => {
            setOpen(false);
            if (reset) setQuantity(1);
          }}
        />
      )}
    </article>
  );
}
