const jwt = require("jsonwebtoken");

const jwtKey = "abcdefgdjkjhgjhjh3234343@4345ghgh";
const jwtExpiresIn = "12h";

function signToken(payload) {
    return jwt.sign(payload, jwtKey, {
        algorithm: "HS256",
        expiresIn: jwtExpiresIn
    });
}

function verifyToken(token) {
    return jwt.verify(token, jwtKey, {
        algorithms: ["HS256"]
    });
}

module.exports = {
    signToken,
    verifyToken
};
