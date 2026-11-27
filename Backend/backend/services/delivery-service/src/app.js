const express = require("express");
const cors = require("cors");

const assignmentRoutes = require("./routes/assignment.routes");
const adminAssignmentRoutes =
    require("./routes/adminAssignmentRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        service: "Delivery Service",
        message: "Delivery Management API is running!"
    });
});

app.get("/health", (req, res) => {
    res.status(200).json({
        service: "Delivery Service",
        status: "OK"
    });
});

// Existing courier routes
app.use("/api/assignments", assignmentRoutes);

// New admin routes
app.use("/api/assignments/admin", adminAssignmentRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found."
    });
});

app.use((error, req, res, next) => {
    console.error(error);

    res.status(error.status || 500).json({
        success: false,
        message: error.message || "Internal server error."
    });
});

module.exports = app;