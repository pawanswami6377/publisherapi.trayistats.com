const sql = require("mssql");

const dbConfig = {
    server: "68.178.207.198",
    user: "tsstagingplatform",
    password: "@TSStaging$123106",
    database: "staging_tsplatform",
    connectionTimeout: 60000,
    requestTimeout: 60000,
    options: {
        trustedConnection: true,
        encrypt: true,
        enableArithAbort: true,
        trustServerCertificate: true
    },
    port: 1433,
    pool: {
        min: 1,
        max: 100
    }
};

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
        const newPool = new sql.ConnectionPool(dbConfig);
        newPool.on("error", (error) => {
            console.error("MSSQL Pool Error:", error.message);
            if (pool === newPool) {
                pool = null;
            }
        });

        try {
            await newPool.connect();
            pool = newPool;
            console.log("Connected to MSSQL database");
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
