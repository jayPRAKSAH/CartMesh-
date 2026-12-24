
const express = require("express");
const { randomUUID } = require("crypto");

const app = express();
app.use(express.json());

// Address of independent Inventory Service
const INVENTORY_URL = "http://localhost:4002";

// Health API
app.get("/health", (req, res) => {
    res.json({
        service: "Order Service",
        status: "UP",
        port: 4001
    });
});

// Create Order API
app.post("/orders", async (req, res) => {
    try {
        const { customerId, productId, quantity } = req.body;

        console.log("New order request:", req.body);

        // Step 1: Validate customer request
        if (
            typeof customerId !== "string" ||
            !customerId.trim() ||
            typeof productId !== "string" ||
            !productId.trim() ||
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid order request"
            });
        }

        // Step 2: Generate order ID
        const orderId = randomUUID();

        console.log("Generated Order ID:", orderId);

        // Step 3: Call Inventory Service
        console.log("Calling Inventory Service...");

        const response = await fetch(
            `${INVENTORY_URL}/inventory/reserve`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    orderId,
                    productId,
                    quantity
                }),

                signal: AbortSignal.timeout(5000)
            }
        );

        // Step 4: Receive Inventory response
        const inventoryResult = await response.json();

        console.log("Inventory response:", inventoryResult);

        // Step 5: Handle failed reservation
        if (!response.ok) {
            return res.status(response.status).json({
                success: false,
                message: "Order rejected",
                reason: inventoryResult.message,
                availableStock: inventoryResult.availableStock,
                requestedQuantity: inventoryResult.requestedQuantity
            });
        }

        // Step 6: Confirm order
        return res.status(201).json({
            success: true,
            message: "Order created successfully",

            order: {
                orderId,
                customerId,
                productId,
                quantity,
                status: "CONFIRMED"
            },

            reservation: inventoryResult.reservation
        });

    } catch (error) {
        console.error("Service communication error:", error.message);

        return res.status(502).json({
            success: false,
            message: "Unable to communicate with Inventory Service",
            orderStatus: "NOT_CONFIRMED"
        });
    }
});

app.listen(4001, () => {
    console.log("Order Service running on port 4001");
});
