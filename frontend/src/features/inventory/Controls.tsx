import { Package, Minus, Plus } from "lucide-react";
export function Photo({ id }: { id: string }) {
  return ["laptop", "phone", "headphones"].includes(id) ? (
    <div className={"photo " + id} aria-hidden="true" />
  ) : (
    <div className="photo">
      <Package size={60} />
    </div>
  );
}
export function Stock({ count }: { count: number }) {
  return (
    <span
      className={
        "pill " + (count === 0 ? "red" : count <= 5 ? "amber" : "green")
      }
    >
      <i />
      {count === 0
        ? "Out of stock"
        : count <= 5
          ? "Only " + count + " left"
          : count + " in stock"}
    </span>
  );
}
export function Stepper({
  value,
  max,
  change,
  name,
}: {
  value: number;
  max: number;
  change: (n: number) => void;
  name: string;
}) {
  return (
    <div className="stepper">
      <button
        aria-label={"Decrease " + name + " quantity"}
        disabled={value <= 1}
        onClick={() => change(value - 1)}
        type="button"
      >
        <Minus size={16} />
      </button>
      <span aria-live="polite">{value}</span>
      <button
        aria-label={"Increase " + name + " quantity"}
        disabled={value >= max}
        onClick={() => change(value + 1)}
        type="button"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
