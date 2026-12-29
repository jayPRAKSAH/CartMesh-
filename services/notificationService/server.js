
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const { randomUUID } = require("crypto");

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

// Socket.IO server
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Temporary notification storage
const notifications = [];

// Notification templates
const templates = {
    ORDER_CONFIRMED: (data) => ({
        title: "Order Confirmed!",
        message: `Your order ${data.orderId} has been confirmed.`
    }),

    ORDER_REJECTED: (data) => ({
        title: "Order Rejected",
        message: `Your order ${data.orderId} could not be processed. Reason: ${data.reason}`
    }),

    LOW_STOCK: (data) => ({
        title: "Low Stock Alert!",
        message: `${data.productId} has only ${data.remainingStock} units remaining.`
    }),

    OUT_OF_STOCK: (data) => ({
        title: "Out of Stock!",
        message: `${data.productId} is now out of stock.`
    })
};

// Health check
app.get("/health", (req, res) => {
    res.json({
        service: "Notification Service",
        status: "UP",
        port: 4003
    });
});

// Internal API: Receive notification requests
app.post("/internal/notifications", (req, res) => {

    const { eventType, recipientId, data } = req.body;

    console.log("Notification request received:", eventType);

    // Validate request
    if (
        typeof recipientId !== "string" ||
        !recipientId.trim() ||
        !eventType ||
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid notification request"
        });
    }

    // Check whether template exists
    const template = templates[eventType];

    if (!template) {
        return res.status(400).json({
            success: false,
            message: "Unsupported notification event"
        });
    }

    // Generate notification message
    const content = template(data);

    const notification = {
        notificationId: randomUUID(),
        recipientId,
        eventType,
        title: content.title,
        message: content.message,
        data,
        read: false,
        createdAt: new Date().toISOString()
    };

    // Store notification
    notifications.unshift(notification);

    // Keep only the latest 500 notifications
    if (notifications.length > 500) {
        notifications.pop();
    }

    // Send to the appropriate connected browser
    io.to(recipientId).emit("notification:new", notification);

    console.log("Notification created:", notification);

    return res.status(201).json({
        success: true,
        message: "Notification created successfully",
        notification
    });
});

// API: Get notifications for a particular user
app.get("/notifications", (req, res) => {

    const { userId } = req.query;

    if (!userId) {
        return res.status(400).json({
            message: "userId is required"
        });
    }

    const userNotifications = notifications.filter(
        notification => notification.recipientId === userId
    );

    res.json({
        success: true,
        total: userNotifications.length,
        notifications: userNotifications
    });
});

// API: Mark a notification as read
app.patch("/notifications/:id/read", (req, res) => {

    const notification = notifications.find(
        item => item.notificationId === req.params.id
    );

    if (!notification) {
        return res.status(404).json({
            message: "Notification not found"
        });
    }

    notification.read = true;

    res.json({
        success: true,
        message: "Notification marked as read",
        notification
    });
});

// Socket.IO browser connections
io.on("connection", (socket) => {

    console.log("Browser connected:", socket.id);

    // Browser registers its user ID
    socket.on("register", (userId) => {

        if (typeof userId !== "string" || !userId.trim()) {
            return;
        }

        socket.join(userId);

        console.log(
            `Browser ${socket.id} joined room: ${userId}`
        );
    });

    socket.on("disconnect", () => {
        console.log("Browser disconnected:", socket.id);
    });
});

// Start service
server.listen(4003, () => {
    console.log("Notification Service running on port 4003");
});
