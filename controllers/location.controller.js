const express = require('express');
const locationController = express.Router();
const logger = require('../common/logger.js');
const Sentry = require('@sentry/node');
const { STATUS_CODES, STATUS_MESSAGES } = require('../common/constants');
const locationService = require('../services/location.service.js');
const { apiResponse } = require('../services/common.service.js');

locationController.put('/get-locaiton', async(req,res) => {
    const { recipient_id, contract_id, latitude, longitude } = req.body;

    if (!recipient_id || !latitude || !longitude) {
      return res.status(400).json({ error: 'id, latitude, and longitude are required fields.' });
    }
    try{
        const data = { recipient_id, contract_id, latitude, longitude };
        const coor = {latitude:String(latitude),longitude:String(longitude)}
        const locationDeatils = await locationService.getLocationDetails(coor);
        data['location_details'] =JSON.stringify(locationDeatils)
        const loc = await locationService.createLocation(data);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS, loc);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    }catch(error){
        logger.error(`[ERROR] IN STORE USER LOCATION DETAILS ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

locationController.post("/get-location-details", async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    if (!latitude || !longitude) {
      return res.status(400).json({ error: "latitude, and longitude are required fields." });
    }
    const locationDetails = await locationService.getLocationDetails(req.body);
    const sucessResponse = apiResponse("SUCCESS", STATUS_MESSAGES.STORE_DATA_SUCCESS, locationDetails.data);
    res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
  } catch (error) {
    logger.error(`[ERROR] IN GET USER LOCATION DETAILS ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse("ERROR", error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

module.exports = locationController;