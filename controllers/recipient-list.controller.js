const express = require('express');
const recipientListController = express.Router();
const recipientListService = require('../services/recipient-list.service');
const { apiResponse } = require('../services/common.service');
const { STATUS_CODES, STATUS_MESSAGES } = require('../common/constants');
const logger = require('../common/logger.js');
const Sentry = require('@sentry/node');
const { recipientListStoreSchema, recipientListUpdateSchema, recipientListAddSchema } = require('../validators/joi.validator');

recipientListController.post('/store', async (req, res) => {
    try {
        const user_id = req.user?.userId;

        try {
            await recipientListStoreSchema.validateAsync(req.body, { abortEarly: true });
        } catch (error) {
            logger.error(`[ERROR] IN STORE RECIPIENT LIST VALIDATION ---> ${JSON.stringify(error)}`);
            Sentry.captureException(error);
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }

        const recipients = req.body.map((recipient) => ({ user_id, ...recipient }));

        const results = await recipientListService.storeRecipientList(recipients);

        const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS, results);
        return res.status(STATUS_CODES.SUCCESS).send(successResponse);
    } catch (error) {
        logger.error(`[ERROR] IN STORE RECIPIENT LIST CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
        return res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

recipientListController.post('/add', async (req, res) => {
    try {
        const user_id = req.user?.userId;

        if (!user_id) {
            const errorResponse = apiResponse('ERROR', 'Unauthorized: user not found');
            return res.status(STATUS_CODES.UNAUTHORIZED).send(errorResponse);
        }

        try {
            await recipientListAddSchema.validateAsync(req.body, { abortEarly: true });
        } catch (error) {
            logger.error(`[ERROR] IN ADD RECIPIENT VALIDATION ---> ${JSON.stringify(error)}`);
            Sentry.captureException(error);
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }

        const result = await recipientListService.addRecipient({ user_id, ...req.body });

        const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS, result);
        return res.status(STATUS_CODES.SUCCESS).send(successResponse);
    } catch (error) {
        if (error.statusCode === 409) {
            const errorResponse = apiResponse('ERROR', error.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        logger.error(`[ERROR] IN ADD RECIPIENT CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
        return res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

recipientListController.get('/', async (req, res) => {
    try {
        const user_id = req.user?.userId;
        const { search: searchText = '' } = req.query;

        const data = await recipientListService.getAllRecipientList(user_id, searchText);

        const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, data);
        return res.status(STATUS_CODES.SUCCESS).send(successResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GET ALL RECIPIENT LIST CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        return res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

recipientListController.get('/basic', async (req, res) => {
    try {
        const user_id = req.user?.userId;
        const { first_name, last_name, email, phone } = req.query;

        const data = await recipientListService.getBasicRecipientList(user_id, { first_name, last_name, email, phone });

        const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, data);
        return res.status(STATUS_CODES.SUCCESS).send(successResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GET BASIC RECIPIENT LIST CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        return res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

recipientListController.put('/update/:id', async (req, res) => {
    try {
        const user_id = req.user?.userId;
        const { id } = req.params;

        try {
            await recipientListUpdateSchema.validateAsync(req.body, { abortEarly: true });
        } catch (error) {
            logger.error(`[ERROR] IN UPDATE RECIPIENT LIST VALIDATION ---> ${JSON.stringify(error)}`);
            Sentry.captureException(error);
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }

        const updatedCount = await recipientListService.updateRecipientList(id, user_id, req.body);
        if (!updatedCount) {
            const errorResponse = apiResponse('ERROR', STATUS_MESSAGES.UPDATE_DATA_FAILED);
            return res.status(STATUS_CODES.NOT_FOUND).send(errorResponse);
        }

        const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.UPDATE_DATA_SUCCESS);
        return res.status(STATUS_CODES.SUCCESS).send(successResponse);
    } catch (error) {
        logger.error(`[ERROR] IN UPDATE RECIPIENT LIST CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.UPDATE_DATA_FAILED);
        return res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

recipientListController.get('/history', async (req, res) => {
    try {
        const user_id = req.user?.userId;
        const { email, page = 1, limit = 10 } = req.query;

        if (!email) {
            const errorResponse = apiResponse('ERROR', 'Email is required');
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }

        const data = await recipientListService.getContactHistory(user_id, email, parseInt(page), parseInt(limit));

        const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, data);
        return res.status(STATUS_CODES.SUCCESS).send(successResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GET CONTACT HISTORY CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        return res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

recipientListController.delete('/delete/:id', async (req, res) => {
    try {
        const user_id = req.user?.userId;
        const { id } = req.params;

        const deletedCount = await recipientListService.deleteRecipientList(id, user_id);
        if (!deletedCount) {
            const errorResponse = apiResponse('ERROR', STATUS_MESSAGES.DELETE_DATA_FAILED);
            return res.status(STATUS_CODES.NOT_FOUND).send(errorResponse);
        }

        const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.DELETE_DATA_SUCCESS);
        return res.status(STATUS_CODES.SUCCESS).send(successResponse);
    } catch (error) {
        logger.error(`[ERROR] IN DELETE RECIPIENT LIST CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.DELETE_DATA_FAILED);
        return res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

module.exports = recipientListController;
