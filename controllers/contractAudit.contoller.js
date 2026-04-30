const express = require("express");
const contractAudit = express.Router();
const logger = require("../common/logger.js");
const Sentry = require("@sentry/node");
const { STATUS_CODES, STATUS_MESSAGES } = require("../common/constants");
const { apiResponse } = require("../services/common.service.js");
const contractAuditService = require('../services/contractAudit.service.js')

contractAudit.post("/save-status", async (req, res) => {
  try {
    const { data } = await contractAuditService.saveDocumentDetails(req.body);
    const successResponse = apiResponse(
      "SUCCESS",
      STATUS_MESSAGES.STORE_DATA_SUCCESS,
      data
    );
    res.status(STATUS_CODES.SUCCESS).send(successResponse);
  } catch (error) {
    logger.error(
      `[ERROR] In save document details ---> ${JSON.stringify(error)}`
    );
    Sentry.captureException(error);
    const errorResponse = apiResponse(
      "ERROR",
      error.message ?? STATUS_MESSAGES.STORE_DATA_FAILED
    );
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

module.exports = contractAudit;
