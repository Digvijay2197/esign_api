const jwt = require('jsonwebtoken');

const userConfigEncryption = (userConfig) => {
    let key = process.env.JWT_SECRET_KEY;
    return jwt.sign(userConfig, key);
}

module.exports = { userConfigEncryption }