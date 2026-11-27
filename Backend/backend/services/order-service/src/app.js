const express = require("express");
const cors = require("cors");

const orderRoutes = require("./routes/orderRoutes");
const adminOrderRoutes = require("./routes/adminOrderRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        service: "Order Service",
        message: "Order Management API is running!"
    });
});

app.get("/health", (req, res) => {
    res.status(200).json({
        service: "Order Service",
        status: "OK"
    });
});

// New admin routes
app.use("/api/orders/admin", adminOrderRoutes);

// Existing customer routes
app.use("/api/orders", orderRoutes);

app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
});

app.use((error, req, res, next) => {
    console.error(error);

    res.status(error.status || 500).json({
        success: false,
        message: error.message || "Internal server error."
    });
});

module.exports = app;