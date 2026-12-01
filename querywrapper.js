const { getDatabasePool } = require("./mssqlpool");

async function executeQuery(query, parameters = {}) {
    if (!query || typeof query !== "string") {
        throw new Error("A valid SQL query is required");
    }

    const pool = getDatabasePool();
    const request = pool.request();

    for (const [key, value] of Object.entries(parameters)) {
        if (value === undefined) {
            throw new Error(`SQL parameter ${key} cannot be undefined`);
        }

        request.input(key, value);
    }

    const result = await request.query(query);
    return result.recordset || [];
}

module.exports = { executeQuery };
