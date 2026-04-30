
const express = require('express');
const userController = express.Router();
const userService = require('../services/user.service');
const emailService = require('../services/email.service');
const recipientService = require('../services/recipient.service');
const contractService = require('../services/contract.service');
const {Contract} = require('../db/index.js')
const { apiResponse } = require('../services/common.service');
const { STATUS_CODES, STATUS_MESSAGES, ESIGN_STATUS } = require('../common/constants');
const logger = require('../common/logger.js');
const {
  idSchema,
  recipientSchema,
  recipientsListSchema,
  deleteRecipientsSchema,
  updateRecipientSchema,
  sendMailSchema,
  customFieldSchema,
  getCustomerSchema,
  updateRecipientsAndContractSchema,
  conversationalFormStatusSchema,
  conversationalFormResponseSchema,
  dispatchViaEmailSchema,
  deleteIdsSchema,
  addTagSchema,
  addLogSchema,
  skipSignSchema,
  delegateSchema,
  delegateUpdateSchema,
  expiryExtendSchema,
  expiryExtendUpdateSchema,
  signingOrderContractsSchema,
  getContractSchema,
  recipientsSchema,
} = require("../validators/joi.validator");
const Sentry = require('@sentry/node');
const { User } = require('../db/index.js');
const contract = require('../db/models/contract.js');
const jws = require('jws');
const axios = require('axios');

userController.get("/", async (req, res) => {
    try {
        const user = await userService.getUser(req?.user?.userId);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, user);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GET USER DETAILS ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

const createOrUpdateUser = async (userData) => {
    try {
        await User.upsert(userData);
    } catch (error) {
        logger.error(`[ERROR] WHILE UPSERTING USER DETAILS ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

userController.post('/save', async (req, res) => {
    try{
        const user = await userService.getUserDetails(req?.headers?.authorization);
        await createOrUpdateUser({id: user?.userId, config: user});
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS, null);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    }catch(error){
        logger.error(`[ERROR] IN STORE USER DETAILS ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.post('/recipients', async (req, res) => {
    try {
        try {
            await recipientSchema.validateAsync(req.body);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const saveResponse = await recipientService.createRecipient(req.body, req.ip);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS, saveResponse);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN CREATE RECIPIENTS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.get('/recipient', async (req, res) => {
    try {
        try {
            await idSchema.validateAsync(req.query);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const responseData = {};
        responseData.recipient = await recipientService.getRecipient(req.query?.id);
        if (responseData?.recipient) {
            if(responseData.recipient?.user_id) responseData['token'] = await userService.getUserConfigToken(responseData.recipient.user_id);
            responseData.contractDetails = await Contract.findOne({ where: { id: responseData.recipient?.contract_id } });
        } else {
            const errorResponse = apiResponse('ERROR', STATUS_MESSAGES.RECIPIENT_NOT_FOUND);
            return res.status(STATUS_CODES.NOT_FOUND).send(errorResponse);
        }
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, responseData);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GET RECIPIENT BY ID CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.get('/actions', async (req, res) => {
    try {
        try {
            await idSchema.validateAsync(req.query);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const responseData = {};
        responseData.actions = await recipientService.getRecipientActions(req.query?.id);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, responseData);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GET ACTIONS BY ID CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.post('/skip-sign', async (req, res) => {
    try {
        try {
            await skipSignSchema.validateAsync(req.body);
        } catch (error){
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const responseData = await recipientService.createSkipSign(req.body, req.ip);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS, responseData);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    }
    catch (error) {
        logger.error(`[ERROR] IN INSERT SKIP-SIGNING BY ID CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

userController.post('/skip-sign-status', async (req, res) => {
    try {
        const responseData = await recipientService.changeSignerStatus(req.body);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS, responseData);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    }
    catch (error) {
        logger.error(`[ERROR] IN INSERT SKIP-SIGNING BY ID CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});


userController.get('/get-skip-sign', async (req, res) => {
    try {
        try {
            await idSchema.validateAsync(req.query);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const responseData = {};
        responseData.skipSign = await recipientService.getSkipSigning(req.query?.id);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, responseData);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GET SKIP SIGNING BY ID CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

userController.post('/recipients-list', async (req, res) => {
    try {
        try {
            await recipientsListSchema.validateAsync(req.body);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const recipients = await recipientService.getRecipients(req.body);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, recipients);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GET RECIPIENTS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.post('/recipients-details', async (req, res) => {
    try {
        try {
            await recipientsSchema.validateAsync(req.body);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const recipients = await recipientService.getTheRecipients(req.body.contract_id);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, recipients);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GET RECIPIENTS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.put('/recipient', async (req, res) => {
    try {
        try {
            await updateRecipientSchema.validateAsync({ ...req.query, ...req.body });
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const status = await recipientService.updateRecipient(req.query.id, req.body);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.UPDATE_DATA_SUCCESS, status);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN UPDATE RECIPIENT CONTROLLER CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.UPDATE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.put('/recipient-contract', async (req, res) => {
    try {
        try {
            await updateRecipientsAndContractSchema.validateAsync(req.body);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        if (req.body?.recipients?.length) await recipientService.updateRecipients(req.body?.recipients);
        if (req.body?.contract) await contractService.updateContract(req.body.contract?.id, req.body.contract, req?.body?.recipients?.[0]);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.UPDATE_DATA_SUCCESS, null);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN UPDATE RECIPIENT AND CONTRACT STATUS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.UPDATE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.post('/send-email', async (req, res) => {
    try {
        try {
            await sendMailSchema.validateAsync(req.body);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const emailResponse = await contractService.sendEmailToRecipient(req.body);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.SEND_MAIL_SUCCESS, emailResponse?.data);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN SEND MAIL TO RECIPIENTS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.SEND_MAIL_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.post('/custom-field', async (req, res) => {
    try {
        try {
            await customFieldSchema.validateAsync({ ...req.body, user_id: req.user?.userId });
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const createdField = await userService.createCustomField({...req.body, user_id: req.user?.userId});
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS, createdField);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN CREATE CUSTOM FIELD CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.put('/custom-field', async (req, res) => {
    try {
        req.body['user_id'] = req.user?.userId;
        try {
            await customFieldSchema.validateAsync(req.body);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const updatedField = await userService.updateCustomField(req.query.id, req.body);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.UPDATE_DATA_SUCCESS, updatedField);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN UPDATE CUSTOM FIELD CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.UPDATE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.get('/custom-fields', async (req, res) => {
    try {
        try {
            await idSchema.validateAsync({ id: req.user?.userId });
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const customFields = await userService.getCustomFields(req.user?.userId);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, customFields);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN FETCHING CUSTOM FIELDS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.delete('/recipients', async (req, res) => {
    try {
        const recipientsIds = req?.query?.recipientsIds ? JSON.parse(req.query.recipientsIds) : [];
        try {
            await deleteRecipientsSchema.validateAsync(recipientsIds);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        await Promise.all([recipientService.deleteRecipients(recipientsIds), recipientService.deleteRecipientsFields(recipientsIds)]);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.DELETE_DATA_SUCCESS, null);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN DELETE RECIPIENTS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.DELETE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.get("/customer", async (req, res) => {
    try {
        await getCustomerSchema.validateAsync(req.query);
        const { data } = await userService.getCustomerByEmail(req.query);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, data ?? null);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GET CUSTOMER BY EMAIL CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

userController.post('/dispatch-via-email', async (req, res) => {
    try {
        try {
            await dispatchViaEmailSchema.validateAsync(req.body);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const { data } = await emailService.sendMail(req.body);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.SEND_MAIL_SUCCESS, data);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch(error) {
        logger.error(`[ERROR] IN SEND MAIL CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.SEND_MAIL_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.post('/conversational-forms', async (req, res) => {
    try {
        const { data } = await recipientService.getConversationalForms(req.body);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, data);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch(error) {
        logger.error(`[ERROR] IN GET CONVERSATIONAL FORMS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.post('/conversational-form-response', async (req, res) => {
    try {
        try {
            await conversationalFormResponseSchema.validateAsync(req.body);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        await contractService.saveFormResponse(req.body);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch(error) {
        logger.error(`[ERROR] IN SAVE CONVERSATIONAL FORM RESPONSE CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})
 
userController.get("/check-user", async (req, res) => {
    try {
        // Check user api
        const authToken = req?.headers?.authorization;
        if (!authToken || !authToken.startsWith("Bearer ")) {
            return res.status(STATUS_CODES.UNAUTHORIZED).send(apiResponse('ERROR', 'Unauthorized'));
        }
        const { data } = await axios.get(
            `${process.env.WAYMORE_API_URL}authenticated-user`,
            { headers: { authorization: authToken } }
        );
        const userId = `mt_${data?.data}`;
        const result = await userService.checkUserExists(userId);
        const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, result);
        res.status(STATUS_CODES.SUCCESS).send(successResponse);
    } catch (error) {
        logger.error(`[ERROR] IN CHECK USER EXISTS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

userController.get('/conversational-form-status', async (req, res) => {
    try {
        try {
            await conversationalFormStatusSchema.validateAsync(req?.query);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const recipient = await recipientService.getRecipient(req?.query?.recipientId);
        const email = recipient?.fields?.find((data) => data?.field_name === 'email')?.field_value || '';
        const submission_status = [ESIGN_STATUS.SUBMITTED, ESIGN_STATUS.HOLD, ESIGN_STATUS.UNDER_REVIEW].includes(recipient?.status) ? true : false;
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, {submission_status, email});
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch(error) {
        logger.error(`[ERROR] IN GET CONVERSATIONAL FORM STATUS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.delete('/custom-field/:id', async (req, res) => {
    try {
        try {
            await idSchema.validateAsync(req.params);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        await userService.deleteCustomField(req.params);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.DELETE_DATA_SUCCESS, null);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN DELETE CUSTOM FIELD CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.DELETE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.delete('/delete-custom-field', async (req, res) => {
    try {
        const { ids } = req.body;
        try {
            await deleteIdsSchema.validateAsync(req.body);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        await userService.deleteAllCustomField(ids);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.DELETE_DATA_SUCCESS, null);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN DELETE MULTIPLE CUSTOM FIELDS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.DELETE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

userController.put('/contracts-timestamp-track', async (req, res) => {
  try {
    const { recipientId, field } = req.body;

    const contractResponse = await recipientService.contractTrackingTimestamp(recipientId, field);

    if (!contractResponse.success) {
      const errorResponse = apiResponse('ERROR', contractResponse.message);
      return res.status(STATUS_CODES.NOT_FOUND).send(errorResponse);
    }

    const successResponse = apiResponse('SUCCESS', contractResponse.message);
    return res.status(STATUS_CODES.SUCCESS).send(successResponse);

  } catch (error) {
    logger.error(`[ERROR] IN TIMESTAMP TRACKING CONTRACTS ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);

    const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
    return res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

userController.post("/addTag", async (req, res) => {
  try {
    try {
      await addTagSchema.validateAsync(req.body);
    } catch (error) {
      const errorResponse = apiResponse("ERROR", error?.message);
      return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
    const tagResponse = await userService.addNewTag(
      req.body,
      req?.user?.userId
    );
    const sucessResponse = apiResponse(
      "SUCCESS",
      STATUS_MESSAGES.CREATE_TAG_SUCCESS,
      tagResponse
    );
    res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
  } catch (error) {
    logger.error(`[ERROR] IN ADDING TAGS ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);

    const errorResponse = apiResponse(
      "ERROR",
      error?.message ?? STATUS_MESSAGES.CREATE_TAG_FAILED
    );
    return res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

userController.post("/addTags", async (req, res) => {
  try {
    const { tags } = req.body;
    if (!tags) {
      return res.status(STATUS_CODES.BAD_REQUEST).send(apiResponse("ERROR", "'tags' is required"));
    }
    const result = await userService.createTagsWithDuplicateCheck(tags, req?.user?.userId);
    res.status(STATUS_CODES.SUCCESS).send(apiResponse("SUCCESS", STATUS_MESSAGES.CREATE_TAG_SUCCESS, result));
  } catch (error) {
    logger.error(`[ERROR] IN ADDING TAGS V2 ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    return res.status(STATUS_CODES.ERROR).send(apiResponse("ERROR", error?.message ?? STATUS_MESSAGES.CREATE_TAG_FAILED));
  }
});

userController.get("/getTags", async (req, res) => {
  try {
    const { userId } = req.user;
    const tags = await userService.getAllTags(userId);
    const sucessResponse = apiResponse(
      "SUCCESS",
      STATUS_MESSAGES.FETCH_TAG_SUCCESS,
      tags
    );
    res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
  } catch (error) {
    logger.error(`[ERROR] IN FETCHING TAGS ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse(
      "ERROR",
      error?.message ?? STATUS_MESSAGES.FETCH_TAG_FAILED
    );
    return res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

userController.post("/addLog", async (req, res) => {
  try {
    try {
      await addLogSchema.validateAsync(req?.body);
    } catch (error) {
      const errorResponse = apiResponse("ERROR", error?.message);
      return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
    const tags = await userService.addNewLog(req?.body);
    const sucessResponse = apiResponse(
      "SUCCESS",
      STATUS_MESSAGES.CREATE_LOG_SUCCESS,
      tags
    );
    res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
  } catch (error) {
    logger.error(`[ERROR] IN ADDING LOGS ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse(
      "ERROR",
      error?.message ?? STATUS_MESSAGES.CREATE_LOG_FAILED
    );
    return res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});


userController.post('/delegate', async (req, res) => {
    try {
        try {
            await delegateSchema.validateAsync(req.body);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const status = await recipientService.createDelegate(req.body, req.ip);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS, status);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN INSERT DELEGATE CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

userController.get('/delegate', async (req, res) => {
    try {
        try {
            await idSchema.validateAsync(req.query);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const status = await recipientService.getDelegate(req.query?.id);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, status);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GET DELEGATE CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

userController.put('/delegate', async (req, res) => {           // does not write logic for update the delegate signing
    try {
        try {
            await delegateUpdateSchema.validateAsync(req.body);       // change the validation after updating UI
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const status = await recipientService.updateDelegate(req.body);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.UPDATE_DATA_SUCCESS, status);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN UPDATE DELEGATE CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.UPDATE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

userController.post('/expiry-extend', async (req, res) => {
    try {
        try {
            await expiryExtendSchema.validateAsync(req.body);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const status = await recipientService.createExpiryExtensionRequest(req.body, req.ip);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS, status);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN INSERT EXPIRY EXTENSION CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

userController.get('/expiry-extend', async (req, res) => {
    try {
        try {
            await idSchema.validateAsync(req.query);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const status = await recipientService.getExtendExpiry(req.query?.id);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, status);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GET EXPIRY EXTENSION CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

userController.put('/expiry-extend', async (req, res) => {
    try {
        try {
            await expiryExtendUpdateSchema.validateAsync(req.body);       // change the validation after updating UI
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const status = await recipientService.updateExpiryExtend(req.body);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.UPDATE_DATA_SUCCESS, status);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN UPDATE DELEGATE CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.UPDATE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

userController.get('/signing-contracts', async (req, res) => {
    try {
        try {
            await signingOrderContractsSchema.validateAsync(req.body);       // change the validation after updating UI
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const status = await contractService.fetchSigningOrderContracts(req.body);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, status);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN FETCH SIGNING ORDER CONTRACTS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});
userController.get("/get-recipient-mail", async (req, res) => {
    try {
        await getContractSchema.validateAsync(req?.query);
        const data  = await recipientService.getRecipientMail(req?.query);
        const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, data ?? null);
        res.status(STATUS_CODES.SUCCESS).send(successResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GET EMAIL BY CONTRACT CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

module.exports = userController;