function validateBody(schema) {
    return (req, res, next) => {
        const payload = { ...(req.body || {}) };
        if (!payload.email && payload.UserName) {
            payload.email = payload.UserName;
            delete payload.UserName;
        }

        const { error, value } = schema.validate(payload, {
            abortEarly: true,
            stripUnknown: true
        });

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        req.body = value;
        return next();
    };
}

module.exports = {
    validateBody
};
