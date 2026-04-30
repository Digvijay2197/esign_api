const express = require('express');
const activity = express.Router();
const logger = require('../common/logger.js');
const activityService = require('../services/activity.service.js');
const Sentry = require('@sentry/node');
const { apiResponse } = require('../services/common.service.js');
const { idSchema } = require('../validators/joi.validator.js');
const { STATUS_CODES, STATUS_MESSAGES } = require('../common/constants');

activity.get('/', async(req, res) => {
    try{
        try{
            await idSchema.validateAsync({ id: req.user?.userId });
        } catch (error) {
            logger.error(`[ERROR] IN FETCH ACTIVITY LOGS IN CONTROLLER---> ${JSON.stringify(error)}`);
            Sentry.captureException(error);
            const errorResponse = apiResponse('ERROR', error?.message);
            res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const data = await activityService.getActivityLogs(req.user?.userId);
        const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, data);
        res.status(STATUS_CODES.SUCCESS).send(successResponse);
    } catch (error) {
        logger.error(`[ERROR] IN FETCH ACTIVITY LOGS IN CONTROLLER---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

activity.post('/', async (req, res) => {
  try {
    const {
      contract_id,
      contract_name,
      action,
      message,
    } = req.body;

    if (!contract_id || !contract_name || !action || !message) {
      return res.status(STATUS_CODES.BAD_REQUEST).send(
        apiResponse('ERROR', 'Required fields are missing')
      );
    }

    const payload = {
      contract_id,
      contract_name,
      user_id: req.user?.userId,
      user_email: req.user?.email,
      action,
      message,
      ip_address: req.ip
    };

    const data = await activityService.createActivityLog(payload);

    const successResponse = apiResponse(
      'SUCCESS',
      STATUS_MESSAGES.ACTIVITY_LOGS_CLEARED_SUCCESSFULLY,
      data
    );

    res.status(STATUS_CODES.CREATED).send(successResponse);
  } catch (error) {
    logger.error(`[ERROR] IN CREATE ACTIVITY LOG ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);

    res.status(STATUS_CODES.ERROR).send(
      apiResponse('ERROR', STATUS_MESSAGES.CLEARING_ACTIVITY_LOGS_FAILED || error.message)
    );
  }
});

activity.get("/contract/:contractId", async (req, res) => {
  try {
    const { contractId } = req.params;
    const data = await activityService.getActivityLogsByContractId(contractId);
    const successResponse = apiResponse(
      "SUCCESS",
      STATUS_MESSAGES.FETCH_DATA_SUCCESS,
      data
    );
    return res.status(STATUS_CODES.SUCCESS).send(successResponse);
  } catch (error) {
    logger.error(
      `[ERROR] IN FETCH ACTIVITY LOGS BY CONTRACT ID ---> ${JSON.stringify(
        error
      )}`
    );
    Sentry.captureException(error);
    const errorResponse = apiResponse(
      "ERROR",
      error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED
    );
    return res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});


activity.post('/get-document-history', async (req, res) => {
  try {
    const { startIndex = 0, limit = 10, searchTerm = '', searchField = 'performedBy', period = 'Last 30 days' } = req.body;

    const userId = req.user?.userId;
    const data = await activityService.DocumentHistorys( userId, startIndex, limit, searchTerm, searchField, period );

    const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS || 'Data fetched successfully', data );

    res.status(STATUS_CODES.SUCCESS).send(successResponse);

  } catch (error) {
    logger.error(`[ERROR] IN GET ACTIVITY LOG ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);

    res.status(STATUS_CODES.ERROR).send(
      apiResponse('ERROR', STATUS_MESSAGES.FETCH_DATA_FAILED || error.message)
    );
  }
});

module.exports = activity;
