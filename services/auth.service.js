const axios = require('axios');
const logger = require('../common/logger.js');

const getInternalToken = async (publicUUID) => {
    try {
        const config = {
            method: 'POST',
            url: `${process.env.WAYMORE_URL}getToken`,
            data: { publicUUID: publicUUID }
        }
        return await axios(config);
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING INTERNAL TOKEN ---> ${JSON.stringify(error)}`);
        throw error;
    }
}
const integration = async (reqBody) => {
    try {
        const config = {
            method: 'POST',
            url: `${process.env.INTERGRATION_URL}/api/public/testIntegration`,
            data: reqBody
        }
        const response = await axios(config);
        return response.data;
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING INTEGRATION ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const getConfig = async (internalUUID) => {
    try {
        const config = {
            method: 'GET',
            url: `${process.env.WAYMORE_URL}config/${internalUUID}`,
        }
        return await axios(config);
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING USER CONFIG ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

module.exports = { getInternalToken, getConfig, integration };