const express = require('express');
const completedDocumentController = express.Router();
const completedDocumentService = require('../services/completed-document.service');
const { apiResponse } = require('../services/common.service');
const { STATUS_CODES, STATUS_MESSAGES } = require('../common/constants');
const logger = require('../common/logger.js');
const Sentry = require('@sentry/node');

completedDocumentController.post('/insert', async (req, res) => {
  try {
    const {
      contract_id,
      recipient_id,
      user_id,
      contract_name,
      recipient_name,
      recipient_email,
      completed_document_url,
      widget_details,
      signing_order,
      completed_at,
      status,
    } = req.body;

    if (!contract_id || !recipient_id || !user_id) {
      return res.status(STATUS_CODES.BAD_REQUEST).send(
        apiResponse('ERROR', 'contract_id, recipient_id and user_id are required')
      );
    }

    const result = await completedDocumentService.insertCompletedDocument({
      contract_id,
      recipient_id,
      user_id,
      contract_name,
      recipient_name,
      recipient_email,
      completed_document_url,
      widget_details,
      signing_order,
      completed_at,
      status,
    });

    res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS, result));
  } catch (error) {
    logger.error(`[ERROR] IN INSERT COMPLETED DOCUMENT CONTROLLER ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    res.status(STATUS_CODES.ERROR).send(apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED));
  }
});

completedDocumentController.get('/contract/:contract_id', async (req, res) => {
  try {
    const { contract_id } = req.params;
    const result = await completedDocumentService.getCompletedDocumentsByContractId(contract_id);
    res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, result));
  } catch (error) {
    logger.error(`[ERROR] IN GET COMPLETED DOCUMENTS BY CONTRACT ID CONTROLLER ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    res.status(STATUS_CODES.ERROR).send(apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED));
  }
});

completedDocumentController.get('/recipient/:recipient_id', async (req, res) => {
  try {
    const { recipient_id } = req.params;
    const result = await completedDocumentService.getCompletedDocumentsByRecipientId(recipient_id);
    res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, result));
  } catch (error) {
    logger.error(`[ERROR] IN GET COMPLETED DOCUMENTS BY RECIPIENT ID CONTROLLER ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    res.status(STATUS_CODES.ERROR).send(apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED));
  }
});

module.exports = completedDocumentController;
