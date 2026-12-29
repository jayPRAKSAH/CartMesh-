const express = require("express");
const { randomUUID } = require("crypto");

const app = express();
app.use(express.json());

app.get("/health", (req, res) => {
    res.json({
        service: "Notification Service",
        status: "UP",
        port: 4003
    });
});

app.post("/notifications", (req, res) => {
    const { recipient, message, type = "INFO" } = req.body;

    if (
        typeof recipient !== "string" ||
        !recipient.trim() ||
        typeof message !== "string" ||
        !message.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid notification request"
        });
    }

    const notification = {
        notificationId: randomUUID(),
        recipient,
        message,
        type,
        status: "SENT"
    };

    console.log("Notification sent:", notification);

    return res.status(201).json({
        success: true,
        message: "Notification sent successfully",
        notification
    });
});

app.listen(4003, () => {
    console.log("Notification Service running on port 4003");
});
