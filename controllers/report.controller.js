const express = require('express');
const reportController = express.Router();
const reportService = require('../services/report.service');
const { apiResponse } = require('../services/common.service');
const { STATUS_CODES, STATUS_MESSAGES } = require('../common/constants');
const logger = require('../common/logger.js');
const Sentry = require('@sentry/node');

reportController.post('/', async (req, res) => {
  try {
    const user_id = req.user?.userId;
    if (!user_id) {
      return res.status(STATUS_CODES.UNAUTHORIZED).send(apiResponse('ERROR', 'Unauthorized'));
    }
    const { filterDuration, startDate, endDate, status, page, limit } = req.body;
    const result = await reportService.getReportByUserId(user_id, filterDuration, startDate, endDate, status, page, limit);
    res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, result));
  } catch (error) {
    logger.error(`[ERROR] IN GET REPORT CONTROLLER ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    res.status(STATUS_CODES.ERROR).send(apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED));
  }
});

reportController.post('/all', async (req, res) => {
  try {
    const user_id = req.user?.userId;
    if (!user_id) {
      return res.status(STATUS_CODES.UNAUTHORIZED).send(apiResponse('ERROR', 'Unauthorized'));
    }
    const { filterDuration, startDate, endDate, status } = req.body;
    const result = await reportService.getReportByUserIdAll(user_id, filterDuration, startDate, endDate, status);
    res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, result));
  } catch (error) {
    logger.error(`[ERROR] IN GET REPORT ALL CONTROLLER ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    res.status(STATUS_CODES.ERROR).send(apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED));
  }
});

reportController.get('/:contract_id', async (req, res) => {
  try {
    const user_id = req.user?.userId;
    if (!user_id) {
      return res.status(STATUS_CODES.UNAUTHORIZED).send(apiResponse('ERROR', 'Unauthorized'));
    }
    const { contract_id } = req.params;
    const result = await reportService.getReportDetails(contract_id);
    res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, result));
  } catch (error) {
    logger.error(`[ERROR] IN GET REPORT DETAILS CONTROLLER ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    res.status(STATUS_CODES.ERROR).send(apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED));
  }
});

reportController.post('/expiry-status', async (req, res) => {
  try {
    const user_id = req.user?.userId;
    if (!user_id) {
      return res.status(STATUS_CODES.UNAUTHORIZED).send(apiResponse('ERROR', 'Unauthorized'));
    }
    const { contract_id } = req.body;
    const canExtend = await reportService.checkExpiryExtensionStatus(contract_id);
    res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, { can_extend: canExtend }));
  } catch (error) {
    logger.error(`[ERROR] IN EXPIRY EXTENSION STATUS CONTROLLER ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    res.status(STATUS_CODES.ERROR).send(apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED));
  }
});

module.exports = reportController;
