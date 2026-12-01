const sql = require("mssql");
const { getDatabaseConfig } = require("../config/env");

let pool = null;
let connectingPromise = null;

async function connectDatabase() {
    if (pool && pool.connected) {
        return pool;
    }

    if (connectingPromise) {
        return connectingPromise;
    }

    connectingPromise = (async () => {
        const newPool = new sql.ConnectionPool(getDatabaseConfig());
        newPool.on("error", (error) => {
            console.error("MSSQL Pool Error:", error.message);
            if (pool === newPool) {
                pool = null;
            }
        });

        try {
            await newPool.connect();
            pool = newPool;
            console.log("MSSQL Database Connected Successfully");
            return pool;
        } catch (error) {
            try {
                await newPool.close();
            } catch (_) {
                // Ignore close error on failed pool initialization
            }
            pool = null;
            throw error;
        } finally {
            connectingPromise = null;
        }
    })();

    return connectingPromise;
}

function getDatabasePool() {
    if (!pool || !pool.connected) {
        throw new Error("Database is not connected");
    }
    return pool;
}

function isDatabaseConnected() {
    return Boolean(pool && pool.connected);
}

async function disconnectDatabase() {
    if (pool) {
        await pool.close();
        pool = null;
        console.log("MSSQL Database Disconnected");
    }
}

module.exports = {
    sql,
    connectDatabase,
    getDatabasePool,
    isDatabaseConnected,
    disconnectDatabase
};
