const express = require('express');
const organization = express.Router();
const logger = require('../common/logger.js');
const Sentry = require('@sentry/node');
const { STATUS_CODES, STATUS_MESSAGES } = require('../common/constants');
const { apiResponse, storeTemplateLogs } = require('../services/common.service.js');
const organizationDetailsService = require('../services/organization-details.service.js');
const { getOrganizationDetailsSchema, createOrUpdateOrganizationDetailsSchema } = require('../validators/joi.validator.js');



organization.get("/get-country", async (req, res) => {
  try {
    const {data} = await organizationDetailsService.getAllCountries();
    const sucessResponse = apiResponse("SUCCESS", STATUS_MESSAGES.GET_COUNTRY_DETAILS_SUCCESSFULLY, data);
    res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
  } catch (error) {
    logger.error(`[ERROR] IN GET COUNTRY DETAILS IN CONTROLLER---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse("ERROR", error?.message ?? STATUS_MESSAGES.GET_COUNTRY_DETAILS_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

organization.post("/get-state", async (req, res) => {
  try {
    const { data } = await organizationDetailsService.getState(req.body);
    const sucessResponse = apiResponse("SUCCESS", STATUS_MESSAGES.GET_STATE_DETAILS_SUCCESSFULLY, data);
    res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
  } catch (error) {
    logger.error(`[ERROR] IN GET STATE DETAILS IN CONTROLLER---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse("ERROR", error?.message ?? STATUS_MESSAGES.GET_STATE_DETAILS_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

organization.post("/get-timezone", async (req, res) => {
  try {
    const { data } = await organizationDetailsService.getTimeZone(req.body);
    const sucessResponse = apiResponse("SUCCESS", STATUS_MESSAGES.FETCH_DATA_SUCCESS, data);
    res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
  } catch (error) {
    logger.error(`[ERROR] IN GET TIMEZONE DETAILS IN CONTROLLER---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse("ERROR", error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

organization.post("/create", async (req, res) => {
  try {
    try {
        await createOrUpdateOrganizationDetailsSchema.validateAsync(req.body);
    } catch (error) {
        await storeTemplateLogs({response: error, status: 'error'});
        const errorResponse = apiResponse('ERROR', error?.message);
        return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
    const data  = await organizationDetailsService.addDetails(req.body);
    const sucessResponse = apiResponse("SUCCESS", STATUS_MESSAGES.ORGANIZATION_CREATED_SUCCESSFULLY, data);
    res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
  } catch (error) {
    logger.error(`[ERROR] IN ADDING ORGANIZATION DETAILS IN CONTROLLER---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse("ERROR", error?.message ?? STATUS_MESSAGES.ORGANIZATION_CREATED_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

organization.get("/get-details", async (req, res) => {
  try {
      try {
          await getOrganizationDetailsSchema.validateAsync(req.query);
      } catch (error) {
          await storeTemplateLogs({response: error, status: 'error'});
          const errorResponse = apiResponse('ERROR', error?.message);
          return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
      }
    const data  = await organizationDetailsService.getDetailsByEmail(req.query);
    const sucessResponse = apiResponse("SUCCESS", STATUS_MESSAGES.FETCH_DATA_SUCCESS, data);
    res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
  } catch (error) {
    logger.error(`[ERROR] WHILE FETCHING ORGANIZATION DETAILS IN CONTROLLER---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse("ERROR", error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

organization.put("/update-details", async (req, res) => {
  try {
    try {
          await createOrUpdateOrganizationDetailsSchema.validateAsync(req.body);
    } catch (error) {
          await storeTemplateLogs({response: error, status: 'error'});
          const errorResponse = apiResponse('ERROR', error?.message);
          return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
    const data  = await organizationDetailsService.updateDetailsByEmail(req.body);
    const sucessResponse = apiResponse("SUCCESS", STATUS_MESSAGES.UPDATE_DATA_SUCCESS, data);
    res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
  } catch (error) {
    logger.error(`[ERROR] WHILE UPDATE ORGANIZATION DETAILS IN CONTROLLER---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse("ERROR", error?.message ?? STATUS_MESSAGES.UPDATE_DATA_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

module.exports = organization;