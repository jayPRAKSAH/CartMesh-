# CartMesh frontend

A Next.js App Router storefront for the existing Express Order and Inventory services. The UI uses React, strict TypeScript, plain CSS, Lucide icons and Inter. One app shares inventory, health and recent order attempts across three routes. Product illustrations are bundled locally.

## Start on Windows

Place this directory at `D:\CartMesh\frontend`. Check that `D:\CartMesh\services\orderServices\server.js` and `D:\CartMesh\services\inventoryServices\server.js` exist. Use Node.js 22 or newer with npm. From PowerShell run

```powershell
Set-Location D:\CartMesh\frontend
npm ci
npm run dev:all
```

Open [CartMesh](http://127.0.0.1:3000). On first use, Next.js compiles the pages and API handlers. Allow time for the initial requests. Use Ctrl+C to stop the processes.

- If both APIs are already running, use `npm run dev` instead of `npm run dev:all`.
- The combined launcher starts the existing servers and Next.js. It installs missing service dependencies if Express is absent. It checks ports 3000, 4001 and 4002 before starting. Stop old instances if a port is busy.
- For independent testing, run `npm start` inside each service directory in separate terminals and `npm run dev` inside frontend. This lets you stop just one service.
- The defaults need no environment file. Copy `.env.example` to `.env.local` only for custom service addresses. The existing Order service separately uses localhost on port 4002 for reservations.
- To verify the running stack from a second terminal, run `npm run check` in frontend. This checks both health endpoints, inventory data and invalid order handling without reserving stock.
- Run `npm run typecheck` and `npm run build` to validate. Run `npm start` after a build with both services running.

## Test a reservation

1. A fresh Inventory process has 10 laptops, 20 phones and 5 headphones. Choose two laptops and click **Order now**.
2. Enter `CUST-101` and click **Place order** once. A successful response contains a generated order ID, a reservation ID and 8 remaining laptops.
3. Check **Orders** for the attempt. Open it to inspect the HTTP status and response time. **Dashboard** shows both health checks and stock, refreshed every 15 seconds while the tab is visible.
4. Test a race by opening two tabs, preparing both orders for the last unit and submitting them close together. If the second tab has refreshed, the UI prevents overselling. Otherwise the backend can reject the stale request with HTTP 409. A timeout can leave the outcome uncertain. Check the service logs before retrying.
5. Stop Inventory in independent mode and refresh Dashboard. The inventory check should fail. Ordering is disabled when refreshed inventory is unavailable.

## Where to change the code

| Path under src | Responsibility |
| --- | --- |
| app/page.tsx | Catalog and search |
| app/orders/page.tsx | Local history and filters |
| app/dashboard/page.tsx | Health, latency, stock and recent requests |
| components/Workspace.tsx | Shared navigation, polling, theme and browser storage |
| features/inventory | Product model, inventory client, cards and quantity controls |
| features/orders | Request types, checkout and result details |
| app/api | Server-side handlers for the four public operations |
| lib/services.ts | Server-only URLs, upstream timeouts and response forwarding |
| lib/api.ts | Browser JSON requests to the same origin |

## Request flow

| Browser request | Next.js forwards to |
| --- | --- |
| GET /api/inventory | GET http://127.0.0.1:4002/inventory |
| POST /api/orders | POST http://127.0.0.1:4001/orders |
| GET /api/health/orders | GET http://127.0.0.1:4001/health |
| GET /api/health/inventory | GET http://127.0.0.1:4002/health |

The browser submits `customerId`, `productId` and an integer `quantity`. Order calls Inventory directly at `POST /inventory/reserve`. Only Order should trigger this reservation. The UI waits for the result and then refreshes inventory. A service time measures the Next.js server's upstream request when available. A failed connection may show the browser's elapsed time instead.

## Local prototype limits

- Inventory lives in memory and resets on service restart. The backend has no order list endpoint. The browser retains up to 100 attempts in localStorage, including entered test IDs. Use fictional customer IDs. Clearing site data removes this local history. Different browsers or origins have separate histories.
- The backend currently supports one product per order. No prices, payments, login or multi-product cart are assumed. Keep these unauthenticated demo services on a trusted development machine.
- An API gateway can later replace direct service URLs in the server layer. For asynchronous checkout, add a durable order lookup and a pending state for accepted requests. The UI can poll for updates or receive them over server-sent events. Broker connections belong in the backend.
