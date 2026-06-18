const CryptoJS = require('crypto-js');

// Encrypt the phone number using AES (reversible) so it can be decrypted later if needed.
const encryptPhone = (phone) => {
    return CryptoJS.AES.encrypt(phone, process.env.ENCRYPTION_KEY).toString();
};

// Decrypt the phone number back to its original value.
const decryptPhone = (cipherText) => {
    const bytes = CryptoJS.AES.decrypt(cipherText, process.env.ENCRYPTION_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
};

module.exports = { encryptPhone, decryptPhone };