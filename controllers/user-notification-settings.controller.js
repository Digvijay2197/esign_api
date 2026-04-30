const express = require('express');
const userNotificationSettingsController = express.Router();
const userNotificationSettingsService = require('../services/user-notification-settings.service');
const { apiResponse } = require('../services/common.service');
const { STATUS_CODES, STATUS_MESSAGES } = require('../common/constants');
const logger = require('../common/logger.js');
const Sentry = require('@sentry/node');

userNotificationSettingsController.post('/store', async (req, res) => {
    try {
        const user_id = req.user?.userId;

        if (!user_id) {
            const errorResponse = apiResponse('ERROR', 'user_id is required');
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }

        const settingsData = {
            user_id,
            viewed: true,
            signed: true,
            skipped: true,
            recalled: true,
            forwarded: true,
            new_document: true,
            undelivered: true,
            viewed_by_me: true,
            signed_by_me: true,
            skipped_by_me: true,
        };

        const { alreadyExists, data } = await userNotificationSettingsService.storeUserNotificationSettings(settingsData);
        if (alreadyExists) {
            const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, data);
            return res.status(STATUS_CODES.SUCCESS).send(successResponse);
        }
        const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS, data);
        return res.status(STATUS_CODES.SUCCESS).send(successResponse);
    } catch (error) {
        logger.error(`[ERROR] IN STORE USER NOTIFICATION SETTINGS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
        return res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

userNotificationSettingsController.get('/', async (req, res) => {
    try {
        const user_id = req.user?.userId;

        if (!user_id) {
            const errorResponse = apiResponse('ERROR', 'user_id is required');
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }

        const data = await userNotificationSettingsService.getUserNotificationSettings(user_id);
        if (!data) {
            const errorResponse = apiResponse('ERROR', STATUS_MESSAGES.FETCH_DATA_FAILED);
            return res.status(STATUS_CODES.NOT_FOUND).send(errorResponse);
        }

        const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, data);
        return res.status(STATUS_CODES.SUCCESS).send(successResponse);
    } catch (error) {
        logger.error(`[ERROR] IN FETCH USER NOTIFICATION SETTINGS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        return res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

userNotificationSettingsController.put('/', async (req, res) => {
    try {
        const user_id = req.user?.userId;

        if (!user_id) {
            const errorResponse = apiResponse('ERROR', 'user_id is required');
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }

        const updatedCount = await userNotificationSettingsService.updateUserNotificationSettings(user_id, req.body);
        if (!updatedCount) {
            const errorResponse = apiResponse('ERROR', STATUS_MESSAGES.UPDATE_DATA_FAILED);
            return res.status(STATUS_CODES.NOT_FOUND).send(errorResponse);
        }

        const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.UPDATE_DATA_SUCCESS);
        return res.status(STATUS_CODES.SUCCESS).send(successResponse);
    } catch (error) {
        logger.error(`[ERROR] IN UPDATE USER NOTIFICATION SETTINGS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.UPDATE_DATA_FAILED);
        return res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

module.exports = userNotificationSettingsController;
