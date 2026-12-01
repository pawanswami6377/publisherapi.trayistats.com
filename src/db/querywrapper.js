const { getDatabasePool } = require("./mssqlpool");

function bindParameters(query, parameters = []) {
    const pool = getDatabasePool();
    const request = pool.request();

    if (Array.isArray(parameters)) {
        let index = 0;
        const parameterizedQuery = query.replace(/\?/g, () => {
            if (index >= parameters.length) {
                throw new Error("Missing SQL parameter for placeholder");
            }
            const value = parameters[index];
            if (value === undefined) {
                throw new Error(`SQL parameter at index ${index} cannot be undefined`);
            }
            const paramName = `p${index}`;
            request.input(paramName, value);
            index += 1;
            return `@${paramName}`;
        });

        return { query: parameterizedQuery, request };
    }

    for (const [key, value] of Object.entries(parameters)) {
        if (value === undefined) {
            throw new Error(`SQL parameter ${key} cannot be undefined`);
        }
        request.input(key, value);
    }

    return { query, request };
}

async function executeQuery(query, parameters = []) {
    if (!query || typeof query !== "string") {
        throw new Error("A valid SQL query is required");
    }

    const { query: finalQuery, request } = bindParameters(query, parameters);
    const result = await request.query(finalQuery);
    return result.recordset || [];
}

async function executeInsert(query, parameters = []) {
    if (!query || typeof query !== "string") {
        throw new Error("A valid SQL query is required");
    }

    const { query: finalQuery, request } = bindParameters(query, parameters);
    const result = await request.query(`${finalQuery}; SELECT CAST(SCOPE_IDENTITY() AS INT) AS insertId;`);
    return result.recordset?.[0]?.insertId || null;
}

async function executeUpdate(query, parameters = []) {
    if (!query || typeof query !== "string") {
        throw new Error("A valid SQL query is required");
    }

    const { query: finalQuery, request } = bindParameters(query, parameters);
    const result = await request.query(finalQuery);
    return result.rowsAffected?.[0] || 0;
}

module.exports = {
    executeQuery,
    executeInsert,
    executeUpdate
};
