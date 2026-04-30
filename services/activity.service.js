const logger = require("../common/logger");
const { ContractActivityLog, DocumentHistory, Contract } = require("../db");
const { Op } = require('sequelize');

const getActivityLogs = async (userId) => {
  try {
    const query = await ContractActivityLog.findAll({
      where: {
        user_id: userId,
      },
    });
    return query;
  } catch (error) {
    logger.error(
      `[ERROR] WHILE FETCHING ACTIVITY LOGS ---> ${JSON.stringify(error)}`
    );
    throw error;
  }
};

const createActivityLog = async (payload) => {
  try {
    const log = await ContractActivityLog.create(payload);
    return log;
  } catch (error) {
    logger.error(
      `[ERROR] WHILE CREATING ACTIVITY LOG ---> ${JSON.stringify(error)}`
    );
    throw error;
  }
};

const getActivityLogsByContractId = async (contractId) => {
  try {
    const query = await ContractActivityLog.findAll({
      where: { contract_id: contractId },
      order: [["createdAt", "DESC"]],
    });
    return query;
  } catch (error) {
    logger.error(
      `[ERROR] WHILE FETCHING ACTIVITY LOGS BY CONTRACT ID ---> ${JSON.stringify(
        error
      )}`
    );
    throw error;
  }
};

const DocumentHistorys = async ( userId, startIndex, limit, searchTerm, searchField, period ) => {
  try {
    const whereClause = {
      user_id: userId
    };

    if (searchTerm && searchTerm.trim() !== '') {
      if (searchField === 'performedBy') {
        whereClause.event_message = { [Op.like]: `%${searchTerm}%` };
      } else if (searchField === 'performedOn') {
        whereClause.email = { [Op.like]: `%${searchTerm}%` };
      }
    }

    if (period && period !== 'All time') {
      const now = new Date();
      let startDate;

      switch (period) {
        case 'Last 7 days':
          startDate = new Date(now.setDate(now.getDate() - 7));
          break;
        case 'Last 30 days':
          startDate = new Date(now.setDate(now.getDate() - 30));
          break;
        case 'Last 90 days':
          startDate = new Date(now.setDate(now.getDate() - 90));
          break;
        default:
          startDate = null;
      }

      if (startDate) {
        whereClause.timestamp = { [Op.gte]: startDate };
      }
    }

    const result = await DocumentHistory.findAndCountAll({
      where: whereClause,
      order: [['timestamp', 'DESC']],
      offset: Number(startIndex),
      limit: Number(limit)
    });

    const histories = result.rows.map(row => row.toJSON());

    const contractIds = [
      ...new Set(histories.map(h => h.contract_id).filter(Boolean))
    ];

    const contracts = await Contract.findAll({
      where: { id: { [Op.in]: contractIds } },
      attributes: ['id', 'file_name']
    });

    const contractMap = {};

    contracts.forEach(contract => { contractMap[contract.id] = contract.file_name; });

    const records = histories.map(history => ({ ...history, document_name: contractMap[history.contract_id] || null }));

    return { totalRecords: result.count, records, startIndex: Number(startIndex), limit: Number(limit) };

  } catch (error) {

    logger.error(
      `[ERROR] WHILE FETCHING ACTIVITY LOGS ---> ${JSON.stringify(error)}`
    );

    throw error;
  }
};



module.exports = {
  getActivityLogs,
  createActivityLog,
  getActivityLogsByContractId,
  DocumentHistorys
};
