// Run against an already running local stack. This test never reserves stock.
import assert from "node:assert/strict";
const base = "http://127.0.0.1:3000/api/";
for (const name of ["orders", "inventory"]) {
  const response = await fetch(base + "health/" + name);
  assert.equal(response.status, 200, name + " health check failed");
  assert.equal((await response.json()).status, "UP");
  console.log(name, "UP");
}
const inventory = await fetch(base + "inventory");
assert.equal(inventory.status, 200);
const { products } = await inventory.json();
assert.ok(Array.isArray(products));
for (const product of products) {
  assert.ok(product.productId && product.name);
  assert.ok(
    Number.isInteger(product.availableStock) && product.availableStock >= 0,
  );
}
console.log("Valid inventory for", products.length, "products");
const invalid = await fetch(base + "orders", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    customerId: "TEST",
    productId: "laptop",
    quantity: 0,
  }),
});
assert.equal(invalid.status, 400);
console.log("Zero quantity correctly rejected.");
