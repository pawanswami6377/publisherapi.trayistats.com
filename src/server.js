const express = require("express");
const cors = require("cors");
const {
    connectDatabase,
    isDatabaseConnected,
    disconnectDatabase
} = require("./db/mssqlpool");
const { executeQuery } = require("./db/querywrapper");
const apiRoutes = require("./routes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.status(200).send("Publisher API Backend is Running!");
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Publisher API Backend is Working!",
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

app.use("/api", apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const server = app.listen(PORT, () => {
    console.log(`Publisher API running at http://localhost:${PORT}`);
    console.log(`Health Check: http://localhost:${PORT}/api/health`);
    console.log(`Database Test: http://localhost:${PORT}/api/db-test`);

    connectDatabase().catch((error) => {
        console.error("Database connection failed:", error.message);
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
