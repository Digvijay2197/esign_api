const { DocumentHistory, Contract, Field, Recipient } = require('../db');
const logger = require('../common/logger.js');
const contract = require('../db/models/contract.js');


async function insertDocumentHistory(data) {
  try {
    let formattedTimestamp = data.timestamp;
    if (typeof formattedTimestamp === 'string') {
      formattedTimestamp = new Date(formattedTimestamp);
      if (isNaN(formattedTimestamp.getTime())) {
        formattedTimestamp = new Date(formattedTimestamp.toString().replace(/GMT.*/, ''));
      }
    }
    return await DocumentHistory.create({
      contract_id: data.contract_id,
      performed_by: data.performed_by,
      event_title: data.event_title,
      event_message: data.event_message,
      timestamp: formattedTimestamp,
      device: data.device,
      os: data.os,
      event_id: data.event_id,
      ip_address: data.ip_address,
      location: data.location,
      contract_status: data.contract_status,
      user_id: data.user_id,
      email: data.email,
      signed_document_url: data.signed_document_url,
      reason:data.reason,
    });
  } catch (error) {
    logger.error(`[ERROR] WHILE INSERTING DOCUMENT HISTORY ---> ${error.message}`);
    throw error;
  }
}

async function getDocumentHistoryByDocumentId(contract_id) {
  try {
    return await DocumentHistory.findAll({
      where: { contract_id },
      order: [['timestamp', 'ASC']],
    });
  } catch (error) {
    logger.error(`[ERROR] WHILE FETCHING DOCUMENT HISTORY ---> ${error.message}`);
    throw error;
  }
}

async function getDocumentDetails(contract_id) {
  try {
    const contract = await Contract.findOne({
      where: { id: contract_id },
      raw: true,
    });

    if (!contract) return null;

    const recipients = await Recipient.findAll({
      where: { contract_id },
      raw: true,
    });

    const recipientIds = recipients.map((r) => r.id);

    const fields = await Field.findAll({
      where: { recipient_id: recipientIds },
      raw: true,
    });

    const fieldMap = {};

    fields.forEach((f) => {
      if (!fieldMap[f.recipient_id]) {
        fieldMap[f.recipient_id] = {};
      }

      fieldMap[f.recipient_id][f.field_name] = f.field_value;
    });

    const mappedRecipients = recipients.map((r) => ({
      ...r,
      fields: fieldMap[r.id] || {},
    }));

    return {
      ...contract,
      recipients: mappedRecipients,
    };
  } catch (err) {
    throw err;
  }
}

async function insertContractStatusHistory(contracts, contractIds, status, eventTitle) {
  const records = contracts.filter(c => contractIds.includes(c.id));
  await Promise.all(records.map(c => insertDocumentHistory({
    user_id: c.user_id,
    contract_id: c.id,
    contract_status: status,
    performed_by: 'system',
    event_title: eventTitle,
    event_message: 'System',
    timestamp: new Date(),
  })));
}

module.exports = {
  insertDocumentHistory,
  insertContractStatusHistory,
  getDocumentHistoryByDocumentId,
  getDocumentDetails,
};
