const CryptoJS = require("crypto-js");

const secretKey = "Algo_&^%$#_algo";

function encryptPassword(plainText) {
    if (!plainText || typeof plainText !== "string") {
        throw new Error("A valid password string is required for encryption");
    }
    return CryptoJS.AES.encrypt(plainText, secretKey).toString();
}

function decryptPassword(cipherText) {
    if (!cipherText || typeof cipherText !== "string") {
        return "";
    }
    const bytes = CryptoJS.AES.decrypt(cipherText, secretKey);
    return bytes.toString(CryptoJS.enc.Utf8);
}

module.exports = {
    encryptPassword,
    decryptPassword
};
