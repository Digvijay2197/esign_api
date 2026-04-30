const express = require('express');
const { miniChatbotAccessLink } = require('../services/iframe.service');
const { STATUS_MESSAGES, STATUS_CODES } = require('../common/constants');
const logger = require('../common/logger');
const iframeController = express.Router();
const Sentry = require('@sentry/node');
const { apiResponse } = require('../services/common.service');

iframeController.get('/mini-chatbot', async (req, res) => {
    try {
        const { data } = await miniChatbotAccessLink(req.user);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, data?.data ?? null);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GETTING MINI CHATBOT ACCESSLINK CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

module.exports = iframeController;