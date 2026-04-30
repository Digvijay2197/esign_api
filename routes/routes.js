
const express = require('express');
const routes = express.Router();
const fileController = require('../controllers/file.controller');
const userController = require('../controllers/user.controller');
const authController = require('../controllers/auth.controller');
const iframeController = require('../controllers/iframe.controller');
const googleController = require('../controllers/google.controller');
const locationController = require('../controllers/location.controller');
const contractAuditController = require('../controllers/contractAudit.contoller');
const organizationEmailController = require('../controllers/organization-email.controller');
const organizationDetailsController = require('../controllers/organization-details.controller');
const activityController = require('../controllers/activity.controller');
const { authUser } = require('../middlewares/verify-token.middleware');
const documentHistoryController = require('../controllers/document-history.controller');
const completedDocumentController = require('../controllers/completed-document.controller');
const reportController = require('../controllers/report.controller');
const userNotificationSettingsController = require('../controllers/user-notification-settings.controller');
const recipientListController = require('../controllers/recipient-list.controller');

routes.use('/file', authUser, fileController);
routes.use('/user', authUser,  userController);
routes.use('/auth', authController);
routes.use('/iframe', authUser, iframeController);
routes.use('/google', authUser, googleController);
routes.use('/loc', authUser, locationController);
routes.use('/audit', authUser, contractAuditController);
routes.use('/organization', authUser, organizationEmailController);
routes.use('/organization-details', authUser, organizationDetailsController);
routes.use('/activity', authUser, activityController);
routes.use('/history', authUser, documentHistoryController);
routes.use('/completed-document', authUser, completedDocumentController);
routes.use('/report', authUser, reportController);
routes.use('/user-notification-settings', authUser, userNotificationSettingsController);
routes.use('/recipient-list', authUser, recipientListController);

module.exports = routes;