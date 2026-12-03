const Joi = require("joi");

const signupSchema = Joi.object({
    name: Joi.string().trim().min(2).max(100).required().messages({
        "string.empty": "Name is required",
        "string.min": "Name must be at least 2 characters",
        "any.required": "Name is required"
    }),
    company: Joi.string().trim().min(2).max(64).optional().allow("").messages({
        "string.min": "Company name must be at least 2 characters",
        "string.max": "Company name cannot exceed 64 characters"
    }),
    email: Joi.string().trim().email().max(150).required().messages({
        "string.empty": "Email is required",
        "string.email": "Please provide a valid email address",
        "any.required": "Email is required"
    }),
    password: Joi.string().min(6).max(100).required().messages({
        "string.empty": "Password is required",
        "string.min": "Password must be at least 6 characters",
        "any.required": "Password is required"
    })
});

const loginSchema = Joi.object({
    email: Joi.string().trim().email().max(150).required().messages({
        "string.empty": "Email is required",
        "string.email": "Please provide a valid email address",
        "any.required": "Email is required"
    }),
    password: Joi.string().min(1).max(100).required().messages({
        "string.empty": "Password is required",
        "any.required": "Password is required"
    })
});

module.exports = {
    signupSchema,
    loginSchema
};
