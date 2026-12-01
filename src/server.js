const express = require("express");
const cors = require("cors");
const { config } = require("./config/env");
const {
    connectDatabase,
    isDatabaseConnected,
    disconnectDatabase
} = require("./db/mssqlpool");
const { executeQuery } = require("./db/querywrapper");
const apiRoutes = require("./routes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();

const corsOptions = config.corsOrigin === "*"
    ? {}
    : { origin: config.corsOrigin.split(",").map((origin) => origin.trim()) };

app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
    res.status(200).send("Publisher API Backend is Running!");
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Publisher API Backend is Working!",
        environment: config.nodeEnv,
        database: isDatabaseConnected() ? "connected" : "disconnected"
    });
});

app.get("/api/db-test", async (req, res) => {
    try {
        const result = await executeQuery("SELECT 1 AS connected");
        res.status(200).json({
            success: true,
            message: "Database connection is working",
            data: result
        });
    } catch (error) {
        res.status(503).json({
            success: false,
            message: "Database connection is not available",
            ...(config.nodeEnv === "development" ? { error: error.message } : {})
        });
    }
});

app.use("/api", apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const server = app.listen(config.port, () => {
    console.log(`Publisher API running at http://localhost:${config.port}`);
    console.log(`Health Check: http://localhost:${config.port}/api/health`);
    console.log(`Database Test: http://localhost:${config.port}/api/db-test`);

    connectDatabase().catch((error) => {
        console.error("Database connection failed:", error.message);
        console.log("Backend is running; configure your .env database details to enable SQL queries.");
    });
});

async function shutdown() {
    console.log("Shutting down backend...");
    const forceExitTimer = setTimeout(() => {
        process.exit(1);
    }, 5000);
    forceExitTimer.unref();

    server.close(async () => {
        try {
            await disconnectDatabase();
        } catch (error) {
            console.error(error.message);
        }
        process.exit(0);
    });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

module.exports = app;
