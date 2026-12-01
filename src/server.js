const express = require("express");
const cors = require("cors");
const {
    connectDatabase,
    isDatabaseConnected,
    disconnectDatabase
} = require("../mssqlpool");
const { executeQuery } = require("../querywrapper");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).send("Publisher API Backend is Running!");
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Publisher API Backend is Working!",
        environment: process.env.NODE_ENV || "development",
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
            error: error.message
        });
    }
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

const PORT = Number(process.env.PORT) || 5000;

const server = app.listen(PORT, () => {
    console.log(`Publisher API running at http://localhost:${PORT}`);
    console.log(`Health Check: http://localhost:${PORT}/api/health`);
    console.log(`Database Test: http://localhost:${PORT}/api/db-test`);

    connectDatabase().catch((error) => {
        console.error("Database connection failed:", error.message);
        console.log("Backend is running; configure your .env database details to enable SQL queries.");
    });
});

async function shutdown() {
    console.log("Shutting down backend...");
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
