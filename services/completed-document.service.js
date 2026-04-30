const { CompletedDocument } = require('../db');
const logger = require('../common/logger.js');

const insertCompletedDocument = async (data) => {
  try {
    return await CompletedDocument.create({
      contract_id: data.contract_id,
      recipient_id: data.recipient_id,
      user_id: data.user_id,
      contract_name: data.contract_name,
      recipient_name: data.recipient_name,
      recipient_email: data.recipient_email,
      completed_document_url: data.completed_document_url,
      widget_details: data.widget_details,
      signing_order: data.signing_order,
      completed_at: data.completed_at || new Date(),
      status: data.status || 'completed',
    });
  } catch (error) {
    logger.error(`[ERROR] WHILE INSERTING COMPLETED DOCUMENT ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

const getCompletedDocumentsByContractId = async (contract_id) => {
  try {
    return await CompletedDocument.findAll({
      where: { contract_id },
      order: [['completed_at', 'DESC']],
    });
  } catch (error) {
    logger.error(`[ERROR] WHILE FETCHING COMPLETED DOCUMENTS BY CONTRACT ID ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

const getCompletedDocumentsByRecipientId = async (recipient_id) => {
  try {
    return await CompletedDocument.findAll({
      where: { recipient_id },
      order: [['completed_at', 'DESC']],
    });
  } catch (error) {
    logger.error(`[ERROR] WHILE FETCHING COMPLETED DOCUMENTS BY RECIPIENT ID ---> ${JSON.stringify(error)}`);
    throw error;
  }
};


module.exports = {
  insertCompletedDocument,
  getCompletedDocumentsByContractId,
  getCompletedDocumentsByRecipientId,
};
