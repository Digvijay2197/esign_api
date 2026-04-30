const { ESIGN_STATUS } = require('../../common/constants');
const { Op, Sequelize } = require("sequelize");

const statusCountQuery = (userId) => {
  return `SELECT T1.*, T2.*
    FROM (
      SELECT
        COUNT(*) AS total_contracts,
        COUNT(CASE WHEN c.status = '${ESIGN_STATUS.INPROGRESS}' AND c.is_deleted = FALSE THEN 1 END) AS inprogress_contracts,
        COUNT(CASE WHEN c.status = '${ESIGN_STATUS.COMPLETED}' AND c.is_deleted = FALSE THEN 1 END) AS completed_contracts,
        COUNT(CASE WHEN c.status = '${ESIGN_STATUS.EXPIRED}' AND c.is_deleted = FALSE THEN 1 END) AS expired_contracts,
        COUNT(CASE WHEN c.status = '${ESIGN_STATUS.EXPIRINGSOON}' AND c.is_deleted = FALSE THEN 1 END) AS expiringsoon_contracts,
        COUNT(CASE WHEN c.status = '${ESIGN_STATUS.VOIDED}' AND c.is_deleted = FALSE THEN 1 END) AS voided_contracts
      FROM contracts c
      WHERE c.status IN (
          '${ESIGN_STATUS.INPROGRESS}', 
          '${ESIGN_STATUS.COMPLETED}', 
          '${ESIGN_STATUS.EXPIRED}', 
          '${ESIGN_STATUS.EXPIRINGSOON}',
          '${ESIGN_STATUS.INACTIVE}',
          '${ESIGN_STATUS.VOIDED}'
        )
        AND c.user_id = "${userId}" 
        AND c.is_deleted = FALSE
    ) T1,
    (
      SELECT 
        COUNT(CASE WHEN r.status = '${ESIGN_STATUS.SIGNED}' THEN 1 END) AS signed_recipients,
        COUNT(CASE WHEN r.status = '${ESIGN_STATUS.REVIEWED}' THEN 1 END) AS reviewed_recipients,
        COUNT(CASE WHEN r.status = '${ESIGN_STATUS.ACTIVE}' THEN 1 END) AS active_recipients
      FROM contracts c
      INNER JOIN recipients r ON c.id = r.contract_id
      WHERE r.status IN (
          '${ESIGN_STATUS.SIGNED}', 
          '${ESIGN_STATUS.REVIEWED}', 
          '${ESIGN_STATUS.ACTIVE}'
        )
        AND c.user_id = "${userId}"
    ) T2;`
}

const contractListQuery = (filterData) => {
  const andCondition = [];
  for (const key in filterData) {
    switch (key) {
      case 'id':
        andCondition.push({ 'user_id': filterData.id, is_deleted: false });
        break;
      case 'documentType':
        if (filterData?.documentType) andCondition.push({ 'document_type': filterData.documentType });
        break;
      case 'searchText':
        const searchText = filterData.searchText?.toLowerCase();
        const filterBy = filterData.filterBy;
        const isHidden = filterBy === 'is_hidden';
        const byFieldName = filterData.filterByName;
        const byFieldValue = filterData.filterByValue;

        const isTag = filterBy === 'tag';

        if (isTag) {
          if (searchText?.length) {
            andCondition.push(
              Sequelize.literal(`JSON_SEARCH(LOWER(tags), 'one', LOWER('%${searchText}%'), NULL, '$[*].field_value') IS NOT NULL`)
            );
          } else {
            andCondition.push(
              Sequelize.literal(`tags IS NOT NULL AND JSON_LENGTH(tags) > 0`)
            );
          }
        } else if (isHidden) {
          if (searchText?.length) {
            let conditions = [];

            if (byFieldName) {
              // Ensure both `is_hidden` and `name` match in the same element
              conditions.push(
                `JSON_SEARCH(LOWER(widget_details), 'one', LOWER('%${searchText}%'), NULL, '$[*].name') IS NOT NULL 
                 AND JSON_CONTAINS(widget_details, '{ "is_hidden": true }')`
              );
            }

            if (byFieldValue) {
              conditions.push(
                `JSON_SEARCH(LOWER(widget_details), 'one', LOWER('%${searchText}%'), NULL, '$[*].value') IS NOT NULL 
                 AND JSON_CONTAINS(widget_details, '{ "is_hidden": true }')`
              );
            }

            const finalCondition = conditions.length
              ? `(${conditions.join(' OR ')})`
              : `JSON_CONTAINS(widget_details, '{ "is_hidden": true }')`;

            andCondition.push(Sequelize.literal(finalCondition));
          } else {
            // Case: User selected "Hidden Field" but didn't enter a search text → Show all records with hidden fields
            andCondition.push(
              Sequelize.literal(`JSON_CONTAINS(widget_details, '{ "is_hidden": true }')`)
            );
          }
        } else if (searchText?.length && filterBy) {
          switch (filterBy) {
            case 'file_name':
              andCondition.push({ 'file_name': { [Op.like]: `%${searchText}%` } });
              break;
            case "document":
                const nameCondition = {file_name: { [Op.like]: `%${searchText}%` }};
                if (filterData?.status) {
                  andCondition.push({[Op.and]: [nameCondition,{ status: filterData.status }]});
                } else {
                  andCondition.push(nameCondition);
                }
                break;
            case 'date':
            case 'expiry_date':
            case 'document_timestamp':
              andCondition.push({ 'file_name': { [Op.like]: `%${searchText}%` } });
              break;
            case 'recipients_count':
              if (!isNaN(searchText)) {
                andCondition.push({ 'recipients_count': parseInt(searchText) });
              }
              break;
          }
        }
        break;
      case 'status':
        if (filterData?.status) andCondition.push({ 'status': filterData.status });
        break;
    }
  }
  const query = { where: { [Op.and]: andCondition } };
  if (filterData?.sortBy) {
    query['order'] = [[filterData?.sortBy, filterData?.orderBy || 'DESC']];
  }
  return query;
}

const recipientListQuery = (condition) => {
  return { attributes: {exclude: ['user_id']}, where: condition, order: [['updatedAt', 'DESC']],  include: ['fields', 'contract']};
}

const recipientQuery = ( contractId ) => {
  return {
    attributes: { exclude: ['user_id'] },
    where: {
      contract_id: contractId  
    },
    order: [['updatedAt', 'DESC']],
    include: ['fields', 'contract']
  };
};

module.exports = { statusCountQuery, contractListQuery, recipientListQuery, recipientQuery }