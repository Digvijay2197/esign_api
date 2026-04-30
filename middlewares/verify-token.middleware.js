const { STATUS_CODES, STATUS_MESSAGES } = require('../common/constants.js');
const jwt = require('jsonwebtoken');
const logger = require('../common/logger.js');
const { verifyAccessToken, getAccessToken } = require('../services/google.service.js');
const { getUser, createOrUpdateUser } = require('../services/user.service.js');

const authUser = async (req, res, next) => {
    try {
        const bearerToken = req.headers['token'];
        if (bearerToken) {
        const token = bearerToken.split(' ').pop();
        const response = jwt.verify(token, process.env.JWT_SECRET_KEY);
        if(response){
            req['user'] = response;
        }
      }
       next();
    } catch (error) {
        logger.error('[ERROR] IN INSIDE TOKEN MIDDLEWARE --->', error);
        return res.status(401).send({ statusCode: STATUS_CODES.UNAUTHORIZED, message: error?.message || STATUS_MESSAGES.AUTHENTICATION_FAILED});
    }
}

const verifyGoogleToken = async (req, res, next) => {
    try {
        const accessToken = req.headers['google-access-token'];
        if (accessToken) {
        const token = accessToken.split(' ').pop();
        const tokenDetails = await verifyAccessToken(token);
        if(!tokenDetails || tokenDetails?.expires_in < 20) {
            const user = await getUser(req?.user?.userId);
            if (user?.google_config) {
                const { data } = await getAccessToken(user?.google_config?.tokens);
                if (data?.access_token) {
                    user.google_config['tokens']['access_token'] = data?.access_token;
                    await createOrUpdateUser({id: req?.user?.userId, google_config: user?.google_config});
                    req.headers['google-access-token'] = `Bearer ${data?.access_token}`;
                    res.setHeader('Google-Access-Token', data?.access_token);
                } else {
                    throw new Error('Error occured, when getting the new access token');
                }
            }
        }
       next();
      } else {
        throw new Error('Google access token is missing in the header');
      }
    } catch (error) {
        logger.error('[ERROR] IN INSIDE GOOGLE TOKEN MIDDLEWARE --->', error);
        return res.status(401).send({ statusCode: STATUS_CODES.NOT_ACCEPTABLE, message: error?.message || STATUS_MESSAGES.AUTHENTICATION_FAILED});
    }
}

module.exports = { authUser, verifyGoogleToken }