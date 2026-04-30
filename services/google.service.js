const axios = require('axios');
const logger = require('../common/logger.js');
const { getGoogleAccessTokenPayload } = require('./common.service.js');

const getLoginUrl = async (params) => {
    try {
      const config = {
        method: 'GET',
        url: `${process.env.GOOGLE_LOGIN_API_URL}authentication/getUrl`,
        params
      }
      return await axios(config);
    } catch (error) {
        logger.error(`[ERROR] WHEN GETTING GOOGLE LOGIN URL ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const getLogggedUserDetails = async (headers, params) => {
    try {
      const config = {
        method: 'GET',
        url: `${process.env.GOOGLE_LOGIN_API_URL}authentication/getGoogleToken`,
        params,
        headers: {
            authorization: headers['token']
        }
      }
      return await axios(config);
    } catch (error) {
        logger.error(`[ERROR] WHEN GETTING LOGGED USED DETAILS ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const getAccessToken = async ({ refresh_token }) => {
    try {
      const data = getGoogleAccessTokenPayload(refresh_token);
      const config = {
        method: 'POST',
        url: `${process.env.GOOGLE_API_URL}oauth2/v4/token`,
        data
      }
      return await axios(config);
    } catch (error) {
        logger.error(`[ERROR] WHEN GETTING NEW ACCESS TOKEN ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const verifyAccessToken = async (access_token) => {
    try {
      const config = {
        method: 'GET',
        url: `${process.env.GOOGLE_OATH_API_URL}tokeninfo`,
        params: { access_token }
      }
      const { data } = await axios(config);
      return data;
    } catch (error) {
        logger.error(`[ERROR] WHEN VERIFYING THE ACCESS TOKEN ---> ${JSON.stringify(error)}`);
        return null;
    }
}

const getDriveFiles = async (params, access_token) => {
    try {
      const config = {
        method: 'GET',
        url: `${process.env.GOOGLE_API_URL}drive/v3/files`,
        params: {...params, pageSize: 1000},
        headers: {
            authorization: access_token
        }
      }
      return await axios(config);
    } catch (error) {
        logger.error(`[ERROR] WHEN FETCHING THE DRIVE FILES ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const downloadDriveFile = async ({fileId}, access_token) => {
    try {
      const config = {
        method: 'GET',
        url: `${process.env.GOOGLE_API_URL}drive/v3/files/${fileId}`,
        params: { alt: 'media' },
        headers: {
            authorization: access_token
        },
        responseType: "arraybuffer"
      }
      const { data } = await axios(config);
      return data;
    } catch (error) {
        logger.error(`[ERROR] WHEN DOWNLOAD THE DRIVE FILE ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

module.exports = { getLoginUrl, getLogggedUserDetails, verifyAccessToken, getAccessToken, getDriveFiles, downloadDriveFile }

