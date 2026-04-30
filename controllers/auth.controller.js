const express = require('express');
const authController = express.Router();
const { getInternalToken, getConfig, integration } = require('../services/auth.service');
const { apiResponse } = require('../services/common.service');
const { STATUS_CODES, STATUS_MESSAGES } = require('../common/constants');
const { configSchema } = require('../validators/joi.validator');
const { userConfigEncryption } = require('../helper/encrypt');
const logger = require('../common/logger.js');
const { createOrUpdateUser } = require('../services/user.service');
const Sentry = require('@sentry/node');


authController.get("/internal-token", async (req, res) => {
    try {
        try {
            await configSchema.validateAsync(req.query);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const tokenDetails = await getInternalToken(req.query.id);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.AUTHENTICATION_SUCCESS, tokenDetails);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GET INTERNAL TOKEN CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('UNAUTHORIZED', error?.message ?? STATUS_MESSAGES.AUTHENTICATION_FAILED);
        res.status(STATUS_CODES.UNAUTHORIZED).send(errorResponse);
    }
});
authController.post("/integration", async (req, res) => {
    try {
        const result = await integration(req.body);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.INTEGRATION_SUCCESS, result);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN POST INTEGRATION CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('UNAUTHORIZED', error?.message ?? STATUS_MESSAGES.INTEGRATION_FAILED);
        res.status(STATUS_CODES.UNAUTHORIZED).send(errorResponse);
    }
});

authController.get("/config", async (req, res) => {
    try {
        try {
            await configSchema.validateAsync(req.query);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const tokenDetails = await getInternalToken(req.query.id);
        const configData = await getConfig(tokenDetails?.data?.internalUUID);
        if(configData?.data?.config) {
            await createOrUpdateUser({id: configData.data.config?.userId, config: configData.data.config});
            configData.data.token = userConfigEncryption(configData.data.config);
            delete configData.data.config;
        }
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.AUTHENTICATION_SUCCESS, configData.data);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GET USER CONFIG CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('UNAUTHORIZED', error?.message ?? STATUS_MESSAGES.AUTHENTICATION_FAILED);
        res.status(STATUS_CODES.UNAUTHORIZED).send(errorResponse);
    }
});

module.exports = authController;