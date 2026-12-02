function notFoundHandler(req, res) {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
}

function errorHandler(err, req, res, _next) {
    const status = err.status || 500;
    const response = {
        success: false,
        message: err.message || "Internal server error"
    };

    if (err.code) {
        response.code = err.code;
    }

    res.status(status).json(response);
}

module.exports = {
    notFoundHandler,
    errorHandler
};
