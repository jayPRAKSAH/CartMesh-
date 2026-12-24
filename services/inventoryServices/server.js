
const express = require("express");
const { randomUUID } = require("crypto");

const app = express();
app.use(express.json());

// Simulated inventory data
const inventory = {
    laptop: {
        name: "Laptop",
        availableStock: 10
    },
    phone: {
        name: "Smartphone",
        availableStock: 20
    },
    headphones: {
        name: "Headphones",
        availableStock: 5
    }
};

// Health API
app.get("/health", (req, res) => {
    res.json({
        service: "Inventory Service",
        status: "UP",
        port: 4002
    });
});

// Get all inventory
app.get("/inventory", (req, res) => {
    const products = Object.entries(inventory).map(
        ([productId, data]) => ({
            productId,
            ...data
        })
    );

    res.json({ products });
});

// Reserve stock API
app.post("/inventory/reserve", (req, res) => {
    console.log("Inventory Service received:", req.body);

    const { orderId, productId, quantity } = req.body;

    // Validate request
    if (
        !orderId ||
        typeof productId !== "string" ||
        !productId.trim() ||
        !Number.isInteger(quantity) ||
        quantity <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid reservation request"
        });
    }

    // Check product existence
    const product = inventory[productId];

    if (!product) {
        return res.status(404).json({
            success: false,
            message: "Product not found"
        });
    }

    // Check stock availability
    if (product.availableStock < quantity) {
        return res.status(409).json({
            success: false,
            message: "Insufficient stock",
            availableStock: product.availableStock,
            requestedQuantity: quantity
        });
    }

    // Reserve stock
    product.availableStock -= quantity;

    const reservationId = randomUUID();

    console.log("Stock reserved:", reservationId);

    return res.status(200).json({
        success: true,
        message: "Stock reserved successfully",
        reservation: {
            reservationId,
            orderId,
            productId,
            reservedQuantity: quantity,
            remainingStock: product.availableStock
        }
    });
});

app.listen(4002, () => {
    console.log("Inventory Service running on port 4002");
});
