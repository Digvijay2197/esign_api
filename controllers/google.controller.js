const express = require('express');
const { STATUS_MESSAGES, STATUS_CODES } = require('../common/constants');
const logger = require('../common/logger');
const googleController = express.Router();
const Sentry = require('@sentry/node');
const { apiResponse } = require('../services/common.service');
const { getLoginUrl, getLogggedUserDetails, getDriveFiles, downloadDriveFile } = require('../services/google.service');
const { createOrUpdateUser } = require('../services/user.service');
const { verifyGoogleToken } = require('../middlewares/verify-token.middleware');
const { uploadFile } = require('../services/file.service');

googleController.get('/login-url', async (req, res) => {
    try {
        const url = `${process.env.ESIGNATURE_URL}information-page`;
        const { data } = await getLoginUrl({url});
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, data?.data ?? null);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] WHEN GETTING GOOGLE LOGIN URL CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

googleController.get('/user-details', async (req, res) => {
    try {
        const url = `${process.env.ESIGNATURE_URL}information-page`;
        const { data } = await getLogggedUserDetails(req.headers, {...req.query, url});
        if (req?.user?.userId && data?.data) await createOrUpdateUser({id: req?.user?.userId, google_config: data?.data});
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, data?.data ?? null);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] WHEN GETTING LOGGED USED DETAILS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

googleController.get('/drive-files', verifyGoogleToken, async (req, res) => {
    try {
        const { data } = await getDriveFiles(req.query, req.headers?.['google-access-token']);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, data ?? null);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] WHEN FETCHING THE DRIVE FILES CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

googleController.get('/drive-file', verifyGoogleToken, async (req, res) => {
    try {
        const buffer = await downloadDriveFile(req.query, req.headers?.['google-access-token']);
        const { url } = await uploadFile({folderName: 'esignature-drive-template', userId: req.user?.userId}, {buffer, originalname: req.query?.name});
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, url ?? null);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] WHEN DOWNLOAD THE DRIVE FILE CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

module.exports = googleController;