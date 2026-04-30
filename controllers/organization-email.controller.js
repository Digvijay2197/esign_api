const express = require("express");
const { apiResponse, storeTemplateLogs } = require("../services/common.service");
const { STATUS_MESSAGES, STATUS_CODES } = require("../common/constants");
const logger = require("../common/logger");
const organization = express.Router();
const Sentry = require('@sentry/node');
const organizationEmailService = require('../services/organization-email.service.js');
const { addOrganizationEmailSchema, configSchema, verifyOrganizationEmailSchema, activeOrganizationEmailSchema, OrganizationEmailSchema, emailReplyToSchema, updateEmailReplyToSchema, deleteEmailReplyToSchema } = require("../validators/joi.validator.js");


organization.post("/add-email", async(req, res) => {
  try {
     try {
       await addOrganizationEmailSchema.validateAsync(req.body);
     } catch (error) {
       await storeTemplateLogs({ response: error, status: "error" });
       const errorResponse = apiResponse("ERROR", error?.message);
       return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
     }
    const  data  = await organizationEmailService.addService(req.body);
    const successResponse = apiResponse( "SUCCESS", STATUS_MESSAGES.STORE_DATA_SUCCESS, {email: data.email, verificationCode: data.verification_code} );
    res.status(STATUS_CODES.SUCCESS).send(successResponse);
  } catch(error) {
    logger.error( `[ERROR] In save organization details ---> ${JSON.stringify(error)}` );
    Sentry.captureException(error);
    const errorResponse = apiResponse( "ERROR", error.message ?? STATUS_MESSAGES.STORE_DATA_FAILED );
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

organization.get("/get-emails", async(req, res) => {
  try {
    try {
      await configSchema.validateAsync(req.query);
    } catch (error) {
      await storeTemplateLogs({ response: error, status: "error" });
      const errorResponse = apiResponse("ERROR", error?.message);
      return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
    const userId = req.query.id;
    const data = await organizationEmailService.getAllServices(userId);
    res.status(STATUS_CODES.SUCCESS).send(apiResponse("SUCCESS", STATUS_MESSAGES.FETCH_DATA_SUCCESS, data));
  } catch(error) {
    logger.error(`[ERROR] In fetch organization emails ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    res.status(STATUS_CODES.ERROR).send(apiResponse("ERROR", error.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED));
  }
});

organization.post("/verify-email", async (req, res) => {
  try {
    try {
      await verifyOrganizationEmailSchema.validateAsync(req.body);
    } catch (error) {
      await storeTemplateLogs({ response: error, status: "error" });
      const errorResponse = apiResponse("ERROR", error?.message);
      return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
    const data = await organizationEmailService.verifyOrgEmail(req.body);
    res.status(STATUS_CODES.SUCCESS).send(apiResponse("SUCCESS", STATUS_MESSAGES.VERIFICATION_SUCCESS, data));
  } catch (error) {
    logger.error( `[ERROR] In verify organization emails ---> ${JSON.stringify(error)}` );
    Sentry.captureException(error);
    res.status(STATUS_CODES.ERROR).send(apiResponse( "ERROR", error.message ?? STATUS_MESSAGES.VERIFICATION_FAILED));
  }
});

organization.delete("/delete-email/:userId", async (req, res) => {
  try {
    try {
      await OrganizationEmailSchema.validateAsync(req.body);
    } catch (error) {
      await storeTemplateLogs({ response: error, status: "error" });
      const errorResponse = apiResponse("ERROR", error?.message);
      return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
      const { email } = req.body;
      const { userId } = req.params;
    const data = await organizationEmailService.deleteOrgEmail(userId, email);
    res.status(STATUS_CODES.SUCCESS).send(apiResponse("SUCCESS", STATUS_MESSAGES.EMAIL_DELETED_SUCCESSFULLY, data));
  } catch (error) {
    logger.error( `[ERROR] In verify organization emails ---> ${JSON.stringify(error)}` );
    Sentry.captureException(error);
    res.status(STATUS_CODES.ERROR).send(apiResponse( "ERROR", error.message ?? STATUS_MESSAGES.EMAIL_DELETED_FAILED));
  }
});

organization.put("/update-verification-code/:userId", async (req, res) => {
  try {
    try {
      await OrganizationEmailSchema.validateAsync(req.body);
    } catch (error) {
      await storeTemplateLogs({ response: error, status: "error" });
      const errorResponse = apiResponse("ERROR", error?.message);
      return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
    const { email } = req.body;
    const { userId } = req.params;
    
    const data = await organizationEmailService.updateVerificationCode(userId, email);
    
    res.status(STATUS_CODES.SUCCESS).send(apiResponse("SUCCESS", STATUS_MESSAGES.VERIFICATION_CODE_UPDATED, data));
  } catch (error) {
    logger.error(`[ERROR] In updating verification code ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    res.status(STATUS_CODES.ERROR).send(
      apiResponse("ERROR", error.message ?? STATUS_MESSAGES.VERIFICATION_CODE_UPDATE_FAILED)
    );
  }
});

organization.post("/activate", async (req, res) => {
  try {
    try {
      await activeOrganizationEmailSchema.validateAsync(req.body);
    } catch (error) {
      await storeTemplateLogs({ response: error, status: "error" });
      const errorResponse = apiResponse("ERROR", error?.message);
      return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
    const {data} = await organizationEmailService.activateOrgEmail(req.body);
    res.status(STATUS_CODES.SUCCESS).send(apiResponse("SUCCESS", STATUS_MESSAGES.EMAIL_ACTIVATED_SUCCESSFULLY, data));
  } catch (error) {
    logger.error(`[ERROR] In Activate the account ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    res.status(STATUS_CODES.ERROR).send(apiResponse("ERROR", error.message ?? STATUS_MESSAGES.EMAIL_ACTIVATED_FAILED));
  }
});

organization.put("/reply-to", async(req, res) => {
  try {
    try {
      await emailReplyToSchema.validateAsync(req.body);
    } catch (error) {
      await storeTemplateLogs({ response: error, status: "error" });
      const errorResponse = apiResponse("ERROR", error?.message);
      return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
    const {data} = await organizationEmailService.configEmailReplyToToggle(req.body);
    res.status(STATUS_CODES.SUCCESS).send(apiResponse("SUCCESS", STATUS_MESSAGES.EMAIL_REPLY_TO_CONFIGURE_SUCCESS, data));
  } catch (error) {
    logger.error(`[ERROR] In configure reply-to mail in controller ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    res.status(STATUS_CODES.ERROR).send(apiResponse("ERROR", error.message ?? STATUS_MESSAGES.EMAIL_REPLY_TO_CONFIGURE_FAILED));
  }
});

organization.patch("/update-reply-to", async(req, res) => {
  try {
    try {
      await updateEmailReplyToSchema.validateAsync(req.body);
    } catch (error) {
      await storeTemplateLogs({ response: error, status: "error" });
      const errorResponse = apiResponse("ERROR", error?.message);
      return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
    const {data} = await organizationEmailService.updateReplyTo(req.body);
    res.status(STATUS_CODES.SUCCESS).send(apiResponse("SUCCESS", STATUS_MESSAGES.EMAIL_REPLY_TO_CONFIGURE_SUCCESS, data));
  } catch (error) {
    logger.error(`[ERROR] In update reply-to mail in controller ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    res.status(STATUS_CODES.ERROR).send(apiResponse("ERROR", error.message ?? STATUS_MESSAGES.EMAIL_REPLY_TO_CONFIGURE_FAILED));
  }
});

organization.delete("/delete-reply-to", async(req, res) => {
  try {
    try {
      await deleteEmailReplyToSchema.validateAsync(req.body);
    } catch (error) {
      await storeTemplateLogs({ response: error, status: "error" });
      const errorResponse = apiResponse("ERROR", error?.message);
      return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
    const {data} = await organizationEmailService.deleteReplyTo(req.body);
    res.status(STATUS_CODES.SUCCESS).send(apiResponse("SUCCESS", STATUS_MESSAGES.EMAIL_REPLY_TO_CONFIGURE_SUCCESS, data));
  } catch (error) {
    logger.error(`[ERROR] In delete reply-to mail in controller ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    res.status(STATUS_CODES.ERROR).send(apiResponse("ERROR", error.message ?? STATUS_MESSAGES.EMAIL_REPLY_TO_CONFIGURE_FAILED));
  }
});

module.exports = organization;
