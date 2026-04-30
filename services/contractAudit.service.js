const logger = require("../common/logger");
const { ContractAuditLogs } = require("../db");

const saveDocumentDetails = async (auditData) => {
  try {
    // Check the contract is available for that recipient
    const existingRecord = await ContractAuditLogs.findOne({
      where: {
        recipientId: auditData.recipientId,
        contractId: auditData.contractId,
      },
    });

    if (existingRecord) {
      // Update only the status and type
      await existingRecord.update({
        status: auditData.status,
        type: auditData.type,
      });

      return { data: existingRecord, message: 'Record updated' };
    } else {
      // Create new record
      const newAudit = await ContractAuditLogs.create({
        email: auditData.email,
        userId: auditData.userId,
        recipientId: auditData.recipientId,
        contractId: auditData.contractId,
        status: auditData.status,
        type: auditData.type,
      });

      return { data: newAudit, message: 'Record created' };
    }
  } catch (error) {
    logger.error(`[ERROR] WHILE STORE DOCUMENT AUDIT DETAILS ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

module.exports = { saveDocumentDetails };
