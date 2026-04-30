
const express = require('express');
const { uploadFile, convertToPDF, convertUrlToBuffer, createJiraTicket } = require('../services/file.service')
const fileController = express.Router();
const multer = require('multer');
const fileHandler = multer();
const contractService = require('../services/contract.service');
const recipientService = require('../services/recipient.service.js')
const { apiResponse, storeTemplateLogs, apiResponseforContract } = require('../services/common.service');
const { STATUS_CODES, STATUS_MESSAGES, DEFAULT_THUMBNAIL } = require('../common/constants');
const {
  contractSchema,
  uploadFileSchema,
  idSchema,
  contractListSchema,
  widgetDetailsUpdate,
  updateAutomationContract,
  saveTemplateSchema,
  addSignatureSchema,
  getSignatureSchema,
  autoSaveTemplateSchema,
  extendExpirySchema,
  contractFilterList,
  signedContractSchema,
  VoidDetails,
  GerContract,
  documentSharedViewSchema,
} = require("../validators/joi.validator");
const logger = require('../common/logger.js');
const Sentry = require('@sentry/node');
const { Contract, Recipient } = require('../db/index.js');
const { saveSignature, getAllSignatures, deleteSignatureById } = require('../services/signature.service.js');
const axios = require('axios');
const user = require('../db/models/user.js');


fileController.post('/upload', fileHandler.single('file'), async (req, res) => {
    try {
        if (!(req?.file || req.body?.imageUrl)) {
            const errorResponse = apiResponse('ERROR', STATUS_MESSAGES.FILE_NOT_FOUND);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        try {
            await uploadFileSchema.validateAsync({ ...req.body, userId: req.user?.userId });
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        if (req.body?.imageUrl) {
            req.file = {};
            req.file.buffer = await convertUrlToBuffer(req.body.imageUrl);
            req.file.originalname = `${Math.floor(Math.random() * Date.now()).toString(36)}.png`;
        }
        const { url } = await uploadFile({...req.body, userId: req.user?.userId}, req.file);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.UPLOAD_FILE_SUCCESS, {url});
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN FILE UPLOAD CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.UPLOAD_FILE_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

fileController.post('/store', async (req, res) => {
    try {
        try {
            await contractSchema.validateAsync(req.body);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const [contractResponse] = await contractService.upsertContract(req.body);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS, contractResponse);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN STORE CONTRACT CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

fileController.post('/contracts', async (req, res) => {
    try {
        try {
            await contractListSchema.validateAsync({ userId: req.user?.userId, ...req.body });
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const contractResponse = await contractService.fetchAllContracts(req.user?.userId, req.body);
        const contractResponselimit = contractResponse.slice(req.body.startIndex, req.body.startIndex +req.body.limit)
        const sucessResponse = apiResponseforContract('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, contractResponselimit,contractResponse.length);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN FETCH ALL CONTRACTS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

fileController.get('/contract', async (req, res) => {
    try {
        try {
            await idSchema.validateAsync(req.query);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const contractResponse = await contractService.getContract(req.query.id);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, contractResponse);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN FETCH CONTRACT CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

fileController.get('/status-counts', async (req, res) => {
    try {
        try {
            await idSchema.validateAsync({ id: req.user?.userId });
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const contractResponse = await contractService.getStatusCounts(req.user?.userId);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, contractResponse);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN FETCH STATUS COUNTS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

fileController.post('/generate-pdf', fileHandler.single('file'), async (req, res) => {
    try {
        if (!req?.file) {
            const errorResponse = apiResponse('ERROR', STATUS_MESSAGES.FILE_NOT_FOUND);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        try {
            await uploadFileSchema.validateAsync({...req.body, ...req.query});
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const { url } = await convertToPDF({...req.body, ...req.query}, req.file);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.UPLOAD_FILE_SUCCESS, {url});
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN GENERATE PDF CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.UPLOAD_FILE_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

fileController.delete('/contract', async (req, res) => {
    try {
        try {
            await idSchema.validateAsync(req.query);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const contractResponse = await contractService.updateContract(req.query.id, { is_deleted: true });
        const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress  || req.ip || null;
        const DeletedResponse = await contractService.addDeletedContracts(req.query.id, ipAddress);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.DELETE_DATA_SUCCESS, contractResponse);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN DELETE DRAFT CONTRACT CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.DELETE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

fileController.put('/automation-contracts', async (req, res) => {
    try {
        try {
            await updateAutomationContract.validateAsync(req.body);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const contractResponse = await contractService.updateAutomationContracts(req.body);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.UPDATE_DATA_SUCCESS, contractResponse);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN UPDATE AUTOMATION CONTRACTS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.UPDATE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

fileController.post('/save-template', async (req, res) => {
    try {
        try {
            await saveTemplateSchema.validateAsync(req.body);
        } catch (error) {
            await storeTemplateLogs({response: error, status: 'error'});
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const contractData = Object.assign(new Contract(), {...req.body, document_type: 'template', file_name: `Template_${Math.floor(Math.random() * Date.now()).toString(36)}`, 
                             thumbnail_url: DEFAULT_THUMBNAIL, widget_details: []});
        const template = await contractService.upsertContract(JSON.parse(JSON.stringify(contractData ?? {})));
        await storeTemplateLogs({response: template, status: 'success'});
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS, template);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        await storeTemplateLogs({response: error, status: 'error'});
        logger.error(`[ERROR] IN STORING TEMPLATES ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.UPDATE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

fileController.put('/widgets', async (req, res) => {
    try {
        const contractResponse = await contractService.updateWidgets();
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.UPDATE_DATA_SUCCESS, contractResponse);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] IN UPDATE WIDGETS CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.UPDATE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

fileController.post('/jira', fileHandler.array("file"), async (req, res) => {
    try{
        let description = {};
        const type = req.body.type;
        if(req?.files){
            description = JSON.parse(req.body.description);
            description.filesUpload = req?.files;
        } else {
            description = req.body.description;
        }
         const data = await createJiraTicket({description, type});
         const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.CREATED_SUCCESS, data);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    }catch(error){
        logger.error(`[ERROR] IN CREATING JIRA TICKET---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.CREATED_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

// to store the data or update the data every 20sec
fileController.post('/auto-save', async (req, res) => {
    try {
        const data = req.body;
        try {
            await autoSaveTemplateSchema.validateAsync(req.body);
        } catch (error) {
            await storeTemplateLogs({response: error, status: 'error'});
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const contractResponse = await contractService.autoSaveContract(data);
        return res.status(STATUS_CODES.SUCCESS).json(apiResponse('SUCCESS', STATUS_MESSAGES.AUTO_SAVE_SUCCESS, contractResponse));
    } catch (error) {
        logger.error(`[ERROR] IN AUTO-SAVE CONTRACT CONTROLLER---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.AUTO_SAVE_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

// fetch last saved data
fileController.get('/auto-save/:user_id', async (req, res) => {
    try {
       const lastAutoSave =  await contractService.getAutoSavedContract(req.user.userId);
       if(lastAutoSave) {
           return res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.AUTO_SAVE_DATA_FETCH_SUCCESS, lastAutoSave));
        }else {
           return res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.AUTO_SAVE_NOT_FOUND, lastAutoSave));
       }
    } catch (error) {
        logger.error(`[ERROR] IN FETCH AUTO-SAVE DATA CONTROLLER---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.AUTO_SAVE_DATA_FETCH_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

fileController.post('/get-recipient-details', async (req, res) => {
  try {
    const recipient = await contractService.getRecipientsDetails(req.body);
    if(recipient) {
       return res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.AUTO_SAVE_DATA_FETCH_SUCCESS, recipient));
    }else {
       return res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.AUTO_SAVE_NOT_FOUND, recipient));
   }
  }
  catch(error){
    logger.error(`[ERROR] IN FETCH RECIPIENT DETAILS ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.AUTO_SAVE_DATA_FETCH_RECIPIENT);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

fileController.post('/get-signed-recipient-details', async (req, res) => {
  try {
    const recipient = await contractService.getlastSignedRecipientDetail(req.body);
    if(recipient) {
       return res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, recipient));
    }else {
       return res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_FAILED, recipient));
   }
  }
  catch(error){
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.AUTO_SAVE_DATA_FETCH_RECIPIENT);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

// delete the autosaved contract
fileController.delete('/auto-save/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const deleteResponse = await contractService.deleteAutoSavedContract(id);
        return res.status(STATUS_CODES.SUCCESS).json(apiResponse('SUCCESS',STATUS_MESSAGES.AUTO_SAVE_DELETE_SUCCESS, deleteResponse));
    } catch (error) {
        logger.error(`[ERROR] IN REMOVE THE DATA CONTROLLER---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.AUTO_SAVE_DELETE_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

fileController.post('/update-auto-save', async (req, res) => {
  try {
    const recipient = await contractService.UpdateAutoSvaeDetails(req.body);
    if(recipient) {
       return res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.AUTO_SAVE_DATA_UPDATE_SUCCESS, recipient));
    }else {
       return res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.AUTO_SAVE_DATA_UPDATE_FAILED, recipient));
   }
  }
  catch{
    logger.error(`[ERROR] IN UPDATING CONTRACT DETAILS ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.AUTO_SAVE_DATA_UPDATE_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

fileController.post('/add-sign', async(req, res) => {
    try{
        try {
            await addSignatureSchema.validateAsync(req.body);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        await saveSignature(req.body);
        const sucessResponse = apiResponse('SUCCESS', STATUS_MESSAGES.STORE_DATA_SUCCESS);
        res.status(STATUS_CODES.SUCCESS).send(sucessResponse);
    } catch (error) {
        logger.error(`[ERROR] ON WHILE ADDING THE SIGNATURE CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
})

fileController.get('/get-all-sign', async (req, res) => {
    try {
        try {
        await getSignatureSchema.validateAsync(req.query);
        } catch (error) {
            const errorResponse = apiResponse('ERROR', error?.message);
            return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
        }
        const signatures = await getAllSignatures(req.query);
        const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, signatures);
        return res.status(STATUS_CODES.SUCCESS).send(successResponse);
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING SIGNATURES ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', STATUS_MESSAGES.FETCH_DATA_FAILED);
        return res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

fileController.delete('/remove-sign/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await deleteSignatureById(id);

        if (!deleted) {
            return res.status(STATUS_CODES.NOT_FOUND).send(apiResponse('ERROR', STATUS_MESSAGES.DELETE_FAILED));
        }

        const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.DELETE_DATA_SUCCESS);
        return res.status(STATUS_CODES.SUCCESS).send(successResponse);
    } catch (error) {
        logger.error(`[ERROR] WHILE DELETING SIGNATURE ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', STATUS_MESSAGES.DELETE_DATA_FAILED);
        return res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

fileController.post("/extend-expiry", async (req, res) => {
  try {
    try {
      await extendExpirySchema.validateAsync(req.body);
    } catch (error) {
      const errorResponse = apiResponse("ERROR", error?.message);
      return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
    const { contractId, expiryIn } = req.body;
    await contractService.contractExtendExpiry(contractId, expiryIn);

    const successResponse = apiResponse(
      "SUCCESS",
      STATUS_MESSAGES.EXTEND_EXPIRY_DATE_SUCCESS
    );
    return res.status(STATUS_CODES.SUCCESS).send(successResponse);
  } catch (error) {
    logger.error(
      `[ERROR] WHILE Extending Expiry  ---> ${JSON.stringify(error)}`
    );
    Sentry.captureException(error);
    const errorResponse = apiResponse(
      "ERROR",
      STATUS_MESSAGES.EXTEND_EXPIRY_DATE_FAILED
    );
    return res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

fileController.post('/contracts-list', async (req, res) => {
  try {
    await contractListSchema.validateAsync({ userId: req.user?.userId, ...req.body });
    const contractResponse = await contractService.fetchAllContracts(req.user?.userId, req.body);
    const contractResponselimit = contractResponse.slice(req.body.startIndex, req.body.startIndex + req.body.limit)
    const contractsWithRecipients = await Promise.all(
      contractResponselimit.map(async (contract) => {
        const recipient_details = await recipientService.getRecipientsWithFields(contract.id);
        contract.setDataValue('recipientDetails', recipient_details);
        return contract;
      })
    );
    const successResponse = apiResponseforContract('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, contractsWithRecipients, contractResponse.length);
    const sendResponse = {...successResponse};
    res.status(STATUS_CODES.SUCCESS).send(sendResponse);

  } catch (error) {
    logger.error(`[ERROR] IN FETCH ALL CONTRACTS CONTROLLER ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

fileController.post('/deleted-contracts-list', async (req, res) => {
  try {
    await contractListSchema.validateAsync({ userId: req.user?.userId, ...req.body });

    const responseData = await contractService.fetchAllDeletedContracts(req.user?.userId,req.body);
    const totalCount = responseData.length;
    const paginatedData = (req.body.startIndex != null && req.body.limit != null)
      ? responseData.slice(req.body.startIndex, req.body.startIndex + req.body.limit)
      : responseData;

    return res
      .status(STATUS_CODES.SUCCESS)
      .send(apiResponseforContract('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, paginatedData, totalCount));

  } catch (error) {
    logger.error(`[ERROR] IN FETCH DELETED CONTRACTS ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    return res
      .status(STATUS_CODES.ERROR)
      .send(apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED));
  }
});

fileController.post('/delete-contracts', async (req, res) => {
    try {
        const { ids } = req.body;
        if (!Array.isArray(ids) || ids.length === 0) {
            return res.status(STATUS_CODES.BAD_REQUEST).send(apiResponse('ERROR', 'Invalid contract IDs'));
        }
        const contractResponse = await contractService.DeletePermanently(ids);
        return res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.DELETE_DATA_SUCCESS, contractResponse));
    } catch (error) {
        logger.error(`[ERROR] IN DELETE CONTRACT CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        return res.status(STATUS_CODES.ERROR).send(apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.DELETE_DATA_FAILED));
    }
});

fileController.post('/restore-contracts', async (req, res) => {
    try {
        const { ids } = req.body;
        if (!Array.isArray(ids) || ids.length === 0) {
            return res.status(STATUS_CODES.BAD_REQUEST).send(apiResponse('ERROR', 'Invalid contract IDs'));
        }
        const contractResponse = await contractService.restoreContract(ids);
        return res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.DATA_RESTORED_SUCCESSFULLY, contractResponse));
    } catch (error) {
        logger.error(`[ERROR] IN DELETE CONTRACT CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        return res.status(STATUS_CODES.ERROR).send(apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.RESTORING_DATA_FAILED));
    }
});

fileController.post('/contracts-chart-data', async (req, res) => {
  try {
    await contractListSchema.validateAsync({ userId: req.user?.userId, ...req.body });

    const contractResponse = await contractService.fetchAllContracts(req.user?.userId, req.body);

    const chartData = await recipientService.getReportChartData(contractResponse);

    const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, chartData);
    res.status(STATUS_CODES.SUCCESS).send(successResponse);

  } catch (error) {
    logger.error(`[ERROR] IN FETCH CONTRACTS CHART DATA ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

fileController.post('/contracts-data', async (req, res) => {
  try {
    await contractFilterList.validateAsync({ userId: req.user?.userId, ...req.body });
    const contractResponse = await contractService.filterContractList(req.user?.userId, req.body);
    const contractsWithRecipients = await Promise.all(
    contractResponse.map(async (contract) => {
        const recipient_details = await recipientService.getRecipientsList(contract.id,req.body );
        contract.setDataValue('recipientDetails', recipient_details);
        return contract;
      })
    );
    const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, contractsWithRecipients);
    const sendResponse = {...successResponse};
    res.status(STATUS_CODES.SUCCESS).send(sendResponse);

  } catch (error) {
    logger.error(`[ERROR] IN FETCH ALL CONTRACTS CONTROLLER ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

fileController.post('/signed-contracts', async (req, res) => {
  try {
    try {
        await signedContractSchema.validateAsync(req.body);
    } catch (error) {
      const errorResponse = apiResponse("ERROR", error?.message);
      return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
    const contractResponse = await contractService.fetchSignedContracts(req.body);
    const contractsWithRecipients = await Promise.all(
      contractResponse.map(async (contract) => {
        const recipient_details = await recipientService.getSignedRecipientsWithFields(contract.id, contract.signing_order);
        contract.setDataValue('recipientDetails', recipient_details);
        return contract;
      })
    );
    const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, contractsWithRecipients);
    const sendResponse = {...successResponse};
    res.status(STATUS_CODES.SUCCESS).send(sendResponse);

  } catch (error) {
    logger.error(`[ERROR] IN FETCH ALL SIGNED CONTRACTS CONTROLLER ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

fileController.post("/add-voided-details", async (req, res) => {
  try{
    try{
      await VoidDetails.validateAsync(req.body); 
    }catch(error)    {
      const errorResponse = apiResponse("ERROR", error?.message);
      return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
    const updateResponse = contractService.addVoidContract(req.body,req.user?.userId,req.user?.email);
    const successResponse = apiResponse("SUCCESS",STATUS_MESSAGES.VOID_DOCUMENT_UPLOADED,updateResponse);
    res.status(STATUS_CODES.SUCCESS).send(successResponse);
    
  }catch(error){
    logger.error(
      `[ERROR] IN UPLODE VOIDED DETAILS ---> ${JSON.stringify(error)}`
    );
    Sentry.captureException(error);
    const errorResponse = apiResponse(
      "ERROR",
      error?.message ?? STATUS_MESSAGES.VOID_DOCUMENT_UPLOADE_FAILED
    );
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
})

fileController.post("/get-specific-contract", async (req, res) => {
  try{
    try{
      await GerContract.validateAsync(req.body); 
    }catch(error)    {
      const errorResponse = apiResponse("ERROR", error?.message);
      return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }

    const contract = await contractService.GetContractDetails(req.body.contractId);
    const successResponse = apiResponse("SUCCESS",STATUS_MESSAGES.FETCH_DATA_SUCCESS,contract);
    res.status(STATUS_CODES.SUCCESS).send(successResponse);
    
  }catch(error){
    logger.error(
      `[ERROR] IN GET CONTRACT DETAILS  ---> ${JSON.stringify(error)}`
    );
    Sentry.captureException(error);
    const errorResponse = apiResponse(
      "ERROR",
      error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED
    );
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
})

fileController.put("/recipient-widget", async (req, res) => {
  try {
    try {
      await widgetDetailsUpdate.validateAsync(req.body);
    } catch (error) {
      const errorResponse = apiResponse("ERROR", error?.message);
      return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
    const { id, widget_details } = req.body;

    const updateResponse = await contractService.setRecipientWidgetDetails({
      id,
      widget_details,
    });

    const successResponse = apiResponse(
      "SUCCESS",
      STATUS_MESSAGES.UPDATE_DATA_SUCCESS,
      updateResponse
    );
    res.status(STATUS_CODES.SUCCESS).send(successResponse);
  } catch (error) {
    logger.error(
      `[ERROR] IN UPDATE WIDGETS CONTROLLER ---> ${JSON.stringify(error)}`
    );
    Sentry.captureException(error);
    const errorResponse = apiResponse(
      "ERROR",
      error?.message ?? STATUS_MESSAGES.UPDATE_DATA_FAILED
    );
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

fileController.post('/insert-viewer-details', async (req, res) => {
  try {
    try {
      await documentSharedViewSchema.validateAsync(req.body.data);
    } catch (error) {
      const errorResponse = apiResponse("ERROR", error?.message);
      return res.status(STATUS_CODES.BAD_REQUEST).send(errorResponse);
    }
    const { data } = req.body;
    const user = req.user?.userId;
    const result = await recipientService.insertViewerDetails(data,user);

    const successResponse = apiResponse(
      "SUCCESS",
      STATUS_MESSAGES.STORE_DATA_SUCCESS,
      result
    );
    res.status(STATUS_CODES.SUCCESS).send(successResponse);
  } catch (error) {
    logger.error(
      `[ERROR] IN UPDATE WIDGETS CONTROLLER ---> ${JSON.stringify(error)}`
    );
    Sentry.captureException(error);
    const errorResponse = apiResponse(
      "ERROR",
      error?.message ?? STATUS_MESSAGES.STORE_DATA_FAILED
    );
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

fileController.post('/generate-pdf-with-widgets',fileHandler.single('pdfFile'),async (req, res) => {

    try {
      const { recipientId } = req.body;
      const userId = req.user?.userId;

      
      if (!recipientId) {
        return res.status(400).json({ error: 'recipientId is required' });
      }

      
      const recipient = await Recipient.findOne({
        where: { id: recipientId },
        attributes: ['contract_id', 'widget_details'],
      });

      if (!recipient) {
        return res.status(404).json({ error: 'Recipient not found' });
      }

      const { contract_id, widget_details } = recipient;

      if (!contract_id) {
        return res.status(400).json({ error: 'Contract ID not found for recipient' });
      }

      
      const contract = await Contract.findOne({
        where: { id: contract_id },
        attributes: ['url'], 
      });

      if (!contract || !contract.url) {
        return res.status(404).json({ error: 'Contract PDF URL not found' });
      }

      const pdfUrl = contract.url;

      
      const response = await axios.get(pdfUrl, { responseType: 'arraybuffer' });
      const pdfBytes = response.data;

      
      const widgetDetails =
        typeof widget_details === 'string'
          ? JSON.parse(widget_details)
          : widget_details;

      
      const result = await contractService.addWidgetsToPdf(
        pdfBytes,
        widgetDetails || [],
        userId, 
        contract_id,
        recipientId
      );

      
      const successResponse = apiResponse(
        'SUCCESS',
        STATUS_MESSAGES.UPDATE_DATA_SUCCESS,
        result
      );
      res.status(STATUS_CODES.SUCCESS).send(successResponse);
    } catch (error) {
      console.error('Error generating PDF:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

fileController.post('/get-viewer-details', async (req, res) => {
  try {
    const { data } = req.body;
    const result = await recipientService.getViewerDetails(data);
    const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, result);
    res.status(STATUS_CODES.SUCCESS).send(successResponse);
  } catch (error) {
    logger.error(`[ERROR] IN GET VIEWER DETAILS CONTROLLER ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

fileController.get('/document-details/:documentId', async (req, res) => {
  try {
    const { documentId } = req.params;
    const result = await contractService.getDocumentDetails(documentId);
    const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, result);
    res.status(STATUS_CODES.SUCCESS).send(successResponse);
  } catch (error) {
    logger.error(`[ERROR] IN GET DOCUMENT DETAILS CONTROLLER ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

fileController.post('/get-viewer-detail-by-recipient-id', async (req, res) => {
  try {
    const { recipient_id } = req.body;
    const result = await recipientService.getViewerDetailByRecipientId(recipient_id);
    const successResponse = apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, result);
    res.status(STATUS_CODES.SUCCESS).send(successResponse);
  } catch (error) {
    logger.error(`[ERROR] IN GET VIEWER DETAIL BY RECIPIENT ID CONTROLLER ---> ${JSON.stringify(error)}`);
    Sentry.captureException(error);
    const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
    res.status(STATUS_CODES.ERROR).send(errorResponse);
  }
});

fileController.get('/recipients/:contractId', async (req, res) => {
    try {
        const { contractId } = req.params;
        if (!contractId) {
            return res.status(STATUS_CODES.BAD_REQUEST).send(apiResponse('ERROR', 'contractId is required'));
        }
        const recipients = await recipientService.getTheRecipientsfroContract(contractId);
        if (recipients && recipients.length > 0) {
            return res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_SUCCESS, recipients));
        }
        return res.status(STATUS_CODES.SUCCESS).send(apiResponse('SUCCESS', STATUS_MESSAGES.FETCH_DATA_FAILED, []));
    } catch (error) {
        logger.error(`[ERROR] IN GET RECIPIENTS BY CONTRACT ID CONTROLLER ---> ${JSON.stringify(error)}`);
        Sentry.captureException(error);
        const errorResponse = apiResponse('ERROR', error?.message ?? STATUS_MESSAGES.FETCH_DATA_FAILED);
        res.status(STATUS_CODES.ERROR).send(errorResponse);
    }
});

module.exports = fileController;