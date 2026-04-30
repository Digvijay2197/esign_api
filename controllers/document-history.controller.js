const express = require('express');
const documentHistoryController = express.Router();
const documentHistoryService = require('../services/document-history.service');
const { documentHistorySchema } = require('../validators/joi.validator');
const { apiResponse } = require('../services/common.service');
const { STATUS_CODES, STATUS_MESSAGES } = require('../common/constants');
const logger = require('../common/logger.js');
const Sentry = require('@sentry/node');
const locationService = require('../services/location.service.js');

function getIpAddress(req) {
  return req.headers['x-forwarded-for'] || req.socket.remoteAddress || req.ip || null;
}

function getDeviceAndOSFromUserAgent(userAgent) {
  const ua = userAgent || '';
  const isMobile = /Android|iPhone|iPad|iPod/i.test(ua);
  const device = isMobile ? 'Mobile' : 'Desktop';
  let browser = 'Unknown';
  let version = '';

  if (ua.includes('Chrome') && !ua.includes('Edg')) {
    browser = 'Chrome';
    version = ua.match(/Chrome\/(\d+)/)?.[1] || '';
  } else if (ua.includes('Firefox')) {
    browser = 'Firefox';
    version = ua.match(/Firefox\/(\d+)/)?.[1] || '';
  } else if (ua.includes('Edg')) {
    browser = 'Edge';
    version = ua.match(/Edg\/(\d+)/)?.[1] || '';
  } else if (ua.includes('Safari') && !ua.includes('Chrome')) {
    browser = 'Safari';
    version = ua.match(/Version\/(\d+)/)?.[1] || '';
  }

  return {
    device,
    os: `${browser} ${version}`.trim(),
  };
}

documentHistoryController.post('/insert', async (req, res) => {
  try {
    await documentHistorySchema.validateAsync(req.body);
    const ip_address = getIpAddress(req);
    const location = ((req.body.latitude && req.body.longitude) && (req.body.latitude!=='' && req.body.longitude!==''))
      ? await locationService.reverseGeocode({latitude: req.body.latitude, longitude: req.body.longitude})
      : null;
    const userAgent = req.headers['user-agent'] || '';

    const info = getDeviceAndOSFromUserAgent(userAgent);

    device = info.device;
    os = info.os;

    const data = { ...req.body, ip_address, device, os, location : location};

    const result = await documentHistoryService.insertDocumentHistory(data);
    const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS, result);
    res.status(STATUS_CODES.SUCCESS).send(successResponse);
  } catch (error) {
    logger.error(`[ERROR] IN INSERT DOCUMENT HISTORY CONTROLLER ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

documentHistoryController.get('/:contract_id', async (req, res) => {
  try {
    const { contract_id } = req.params;
    const result = await documentHistoryService.getDocumentHistoryByDocumentId(contract_id);
    const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, result);
    res.status(STATUS_CODES.SUCCESS).send(successResponse);
  } catch (error) {
    logger.error(`[ERROR] IN GET DOCUMENT HISTORY CONTROLLER ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

documentHistoryController.post('/get-contract-details', async (req, res) => {
  try {
    const result = await documentHistoryService.getDocumentDetails(req.body.contract_id);
    const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS, result);
    res.status(STATUS_CODES.SUCCESS).send(successResponse);
  } catch (error) {
    logger.error(`[ERROR] IN INSERT DOCUMENT HISTORY CONTROLLER ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

module.exports = documentHistoryController;
