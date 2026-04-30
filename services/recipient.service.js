const { Recipient, Field, RecipientLocation, Contract, Actions, SkipSigning, Delegation, ExtendExpiry, DocumentSharedView } = require('../db');
const { recipientListQuery, recipientQuery } = require('../db/queries/query-builder');
const logger = require('../common/logger.js');
const axios = require('axios');
const { Op } = require('sequelize');
// const contract = require('../db/models/contract.js');
const createRecipient = async (recipients, ipAddress) => {
  try {
    const recipientIds = recipients.map(r => r.id)
    await deleteRecipients(recipientIds);
    recipients = recipients.map((recipient) => {

      recipient.fields = Object.keys(recipient.fields)?.map((key) => ({
        field_name: key,
        field_value: recipient.fields?.[key] ?? '',
      })) || [];

      return recipient;
    });

    const recipientResponse = await Recipient.bulkCreate(recipients, { include: ['fields'] });

    const actionsPayload = recipients.map((r) => ({
      recipient_id: r.id ?? recipientResponse.find(rr => rr.email === r.fields.email)?.id,
      ip: ipAddress,
      ...r.actions,
    }));

    await Actions.bulkCreate(actionsPayload);

    return createRecipientResonse(recipientResponse);
  } catch (error) {
    logger.error(`[ERROR] WHILE INSERTING RECIPIENTS ---> ${JSON.stringify(error)}`);
    throw error;
  }
}

const createRecipientResonse = (recipients) => {
    recipients = JSON.parse(JSON.stringify(recipients));
    return recipients.map(({fields, ...recipient}) => {
        const alteredFields = fields?.reduce((obj, {field_name, field_value}) => {
            return {...obj, [field_name]: field_value};
        }, {});
        return {...alteredFields, ...recipient};
    })
}

const getRecipient = async (id) => {
    try {
        return (await Recipient.findOne({ where: { id: id }, include: ['fields'] }))?.get({plain: true}) || null;
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING RECIPIENT BY ID ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const getRecipientActions = async (id) => {
    try {
        return (await Actions.findOne({ where:  { recipient_id: id} }) || null);
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING RECIPIENT ACTIONS BY ID ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const updateRecipientdetails = async (recipientId, data) => {
    try {
        return await Recipient.update(data, {
            where: {
                id: recipientId
            }
        });
    } catch (error) {
        logger.error(`[ERROR] WHILE UPDATING RECIPIENT ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const updateRecipient = async (recipientId, data) => {
    try {
        return await Recipient.update(data, {
            where: {
                id: recipientId
            }
        });
    } catch (error) {
        logger.error(`[ERROR] WHILE UPDATING RECIPIENT ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const getRecipients = async (data) => {
    try {
        const query = recipientListQuery(data);
        const recipients=  await Recipient.findAll(query);
        for (let recipient of recipients) {
            const locations = await RecipientLocation.findAll({
                where: { contract_id: recipient.contract_id, recipient_id: recipient.id },
            });
            recipient.dataValues.locationDetails = locations;
        }
        return recipients;

    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING RECIPIENTS ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const getTheRecipients = async (contract_id) => {
    try {
        const query = recipientQuery(contract_id);
        const recipients=  await Recipient.findAll(query);
        for (let recipient of recipients) {
            const locations = await RecipientLocation.findAll({
                where: { contract_id: recipient.contract_id, recipient_id: recipient.id },
            });
            recipient.dataValues.locationDetails = locations;
        }
        return recipients;

    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING RECIPIENTS ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const getTheRecipientsfroContract = async (contract_id) => {
    try {
        const query = recipientQuery(contract_id);
        const recipients=  await Recipient.findAll(query);
        for (let recipient of recipients) {
            const locations = await RecipientLocation.findAll({
                where: { contract_id: recipient.contract_id, recipient_id: recipient.id },
            });
            recipient.dataValues.locationDetails = locations;
        }
        return recipients;

    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING RECIPIENTS ---> ${JSON.stringify(error)}`);
        throw error;
    }
}


const deleteRecipients = async (recipientsIds) => {
  try {
    await Promise.all([
      Field.destroy({ where: { recipient_id: recipientsIds } }),
      Actions.destroy({ where: { recipient_id: recipientsIds } })
    ]);

    return await Recipient.destroy({ where: { id: recipientsIds } });

  } catch (error) {
    logger.error(`[ERROR] WHILE DELETING RECIPIENT ---> ${JSON.stringify(error)}`);
    throw error;
  }
}

const deleteRecipientsFields = async (recipientsId) => {
    try {
        return  await Field.destroy({ where: { recipient_id: recipientsId }})
    } catch (error) {
        logger.error(`[ERROR] WHILE DELETING RECIPIENT FIELDS ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const getConversationalForms = async (payload) => {
    try {
        const config = {
          method: 'POST',
          url: `${process.env.CONVERSATIONAL_FORMS_API_URL}form/esignatureform`,
          data: payload
        }
        return await axios(config);
      } catch (error) {
          logger.error(`[ERROR] IN GET CONVERSATIONAL FORMS SERVICE ---> ${JSON.stringify(error)}`);
          throw error;
      }
}

const updateRecipients = async (recipients) => {
    try {
        for (let recipient of recipients) {
            await updateRecipient(recipient.id, recipient);
        }
    } catch (error) {
        logger.error(`[ERROR] WHILE UPDATING RECIPIENT ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const getRecipientsWithFields = async (contract_id) => {
  try {
    const recipients = await Recipient.findAll({
      where: { contract_id },
    });

    const recipientsWithFields = await Promise.all(
      recipients.map(async (recipient) => {
        const fields = await Field.findAll({
          where: {
            recipient_id: recipient.id,
            field_name: ['name', 'email'],
          },
        });
        const signedTimeStamp =
          recipient.status === "signed"
            ? recipient.signature_timestamp
              ? recipient.signature_timestamp
              : recipient.updatedAt
            : null;
        const nameField = fields.find((f) => f.field_name === 'name');
        const emailField = fields.find((f) => f.field_name === 'email');
        return {
          id: recipient.id,
          name: nameField ? nameField.field_value : null,
          email: emailField ? emailField.field_value : null,
          signedTimeStamp
        };
      })
    );

    return recipientsWithFields;
  } catch (error) {
    logger.error(`[ERROR] WHILE FETCHING RECIPIENTS WITH FIELDS ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

const getReportChartData = async (contractResponse) =>{
      const dateStatusMap = {};

    contractResponse.forEach((contract) => {
      if (contract.createdAt && contract.status) {
        const dateObj = new Date(contract.createdAt);
        const formattedDate = dateObj
          .toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "2-digit",
          })
          .replace(",", "");

        if (!dateStatusMap[formattedDate]) {
          dateStatusMap[formattedDate] = {
            completed: 0,
            expired: 0,
            inprogress: 0,
            expiringsoon: 0,
          };
        }

        const status = contract.status.toLowerCase();
        if (dateStatusMap[formattedDate][status] !== undefined) {
          dateStatusMap[formattedDate][status]++;
        }
      }
    });

    const sortedDates = Object.keys(dateStatusMap).sort((a, b) => {
      const parse = (dateStr) => {
        const [day, monthStr, year] = dateStr.split(' ');
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return new Date(+`20${year}`, months.indexOf(monthStr), +day).getTime();
      };
      return parse(a) - parse(b);
    });

    // bar chart with different colors
    const chartData = {
      labels: sortedDates,
      datasets: [
        {
          label: 'Documents Created',
          data: sortedDates.map(date => dateStatusMap[date]),
          completed: sortedDates.map((date) => dateStatusMap[date].completed),
          expired: sortedDates.map((date) => dateStatusMap[date].expired),
          inprogress: sortedDates.map((date) => dateStatusMap[date].inprogress),
          expiringsoon: sortedDates.map((date) => dateStatusMap[date].expiringsoon),
        },
      ],
    };

    return chartData;
}

const contractTrackingTimestamp = async (recipientId, field) => {
  try {
    let key;
    switch (field) {
      case 'signed':
        key = { signature_timestamp: new Date().toISOString() };
        break;
      case 'accessed':
        key = { access_timestamp: new Date().toISOString() };
        break;
      case 'downloaded':
        key = { download_timestamp: new Date().toISOString() };
        break;
      default:
        throw new Error(`Invalid field: ${field}`);
    }

    const [updatedCount] = await Recipient.update(
      { ...key },
      { where: { id: recipientId } }
    );
    
    if (updatedCount === 0) {
      return { success: false, message: `No recipient found with id: ${recipientId}` };
    }

    const recipient = await Recipient.findOne({ where:  { id: recipientId} });
    if(recipient.delegate_signing){
      updateDelegationTimestamp(recipientId, field);
    }

    return { success: true, message: `Timestamp updated for ${field}` };
  } catch (error) {
    logger.error(`[ERROR] WHILE UPDATING TIMESTAMP ---> ${error.message}`);
    throw error;
  }
};

const updateDelegationTimestamp = async (recipientId, field) => {
  try {
    let key;
    switch (field) {
      case 'signed':
        key = { signed_timestamp: new Date().toISOString() };
        break;
      case 'accessed':
        key = { access_timestamp: new Date().toISOString() };
        break;
      case 'downloaded':
        key = { download_timestamp: new Date().toISOString() };
        break;
      default:
        throw new Error(`Invalid field: ${field}`);
    }

    const [updatedCount] = await Delegation.update(
      { ...key },
      { where: { recipient_id: recipientId } }
    );

    if (updatedCount === 0) {
      return { success: false, message: `No recipient found in delegation signing with id: ${recipientId}` };
    }

    return { success: true, message: `Timestamp updated for ${field}` };
  } catch (error) {
    logger.error(`[ERROR] WHILE UPDATING TIMESTAMP IN DELEGATION TABLE  ---> ${error.message}`);
    throw error;
  }
};

const getRecipientsList= async (contract_id,filterData) => {
  try {
    const recipients = await Recipient.findAll({
      where: { contract_id },
    });

    const { filterBy , searchText } = filterData;

    const recipientsWithFields = await Promise.all(
      recipients.map(async (recipient) => {
        const fields = await Field.findAll({
          where: {
            recipient_id: recipient.id,
            field_name: ['name', 'email'],
          },
        });
        const signedTimeStamp =
          recipient.status === "signed"
            ? recipient.signature_timestamp
              ? recipient.signature_timestamp
              : recipient.updatedAt
            : null;
        const nameField = fields.find((f) => f.field_name === 'name');
        const emailField = fields.find((f) => f.field_name === 'email');
        return {
          id: recipient.id,
          name: nameField ? nameField.field_value : null,
          email: emailField ? emailField.field_value : null,
          signedTimeStamp
        };
      })
    );
    let recipientsData;
    if (filterBy === 'signerEmail' && searchText){
    recipientsData = recipientsWithFields.filter((r) => r.email.includes(searchText))
    }
    else if( filterBy === 'signerName' && searchText){
       recipientsData= recipientsWithFields.filter((r) => r.name.includes(searchText))
    }
    else{
      recipientsData = [...recipientsWithFields]
    }

    return recipientsData;
  } catch (error) {
    logger.error(`[ERROR] WHILE FETCHING RECIPIENTS WITH FIELDS ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

const createSkipSign = async (payload, ipAddress) => {
  try {
    const { id , reason } = payload;
    const [updatedCount] = await Recipient.update(
      { skip_signing: 1 },
      {
        where: { id }
      }
    );

    if (updatedCount === 0) {
      return { success: false, message: `No recipient found with id: ${id}` };
    }

    return await SkipSigning.create({
      recipient_id: id,
      reason: reason,
      ip: ipAddress
    });
  } catch (error) {
    logger.error(`[ERROR] WHILE INSERT SKIP-SIGNING WITH FIELDS ---> ${JSON.stringify(error)}`);
    throw error;
  }
}


const changeSignerStatus = async (payload) => {
  try {
    const { contractId, recipientId, newStatus } = payload;

    const contract = await Contract.findOne({
      where: { id: contractId, is_deleted: 0 }
    });

    if (!contract) {
      throw new Error('Contract not found');
    }

    // let signedRecipients = contract.signed_recipients_id || [];

    // if (!signedRecipients.includes(recipientId)) {
    //   signedRecipients.push(recipientId);
    // }

    let widgetDetails = contract.widget_details || [];

    if(contract.share_contract == true)
    {
      widgetDetails = widgetDetails.filter(widget => {
        return !(
          widget.recipientId === recipientId && widget.owner !== 'user'
        );
      });
    }

    // 5. Update contract
    const updated = await Contract.update(
      {
        status: newStatus,
        widget_details: widgetDetails
      },
      {
        where: { id: contractId }
      }
    );

    return updated;

  } catch (error) {
    logger.error(
      `[ERROR] WHILE UPDATING SIGNER STATUS ---> ${JSON.stringify(error)}`
    );
    throw error;
  }
};

const getSkipSigning = async (id) => {
  try{
    return (await SkipSigning.findOne({ where:  { recipient_id: id} })|| 'Incorrect Recipient Id');
  } catch (error) {
    logger.error(`[ERROR] WHILE FETCHING SKIP-SIGNING WITH FIELDS ---> ${JSON.stringify(error)}`);
    throw error;
  }
}

const createDelegate = async (payload, ipAddress) => {
  try{
    const { id, name ,email, reason } = payload;
    const [updatedCount] = await Recipient.update(
      { delegate_signing: 1 },
      {
        where: { id }
      }
    );

    if (updatedCount === 0) {
      return { success: false, message: `No recipient found with id: ${id}` };
    }

    return await Delegation.create({
      recipient_id: id,
      name: name,
      delegation_email: email,
      reason: reason,
      ip: ipAddress
    });  
  } catch (error) {
    logger.error(`[ERROR] WHILE INSERT DELEGATION SIGNING WITH FIELDS ---> ${JSON.stringify(error)}`);
    throw error;
  }
}

const getDelegate = async (id) => {
  try{
    return (await Delegation.findOne({ where:  { recipient_id: id} })|| 'Incorrect Recipient Id');
  } catch (error) {
    logger.error(`[ERROR] WHILE FETCHING DELEGATION SIGNING WITH FIELDS ---> ${JSON.stringify(error)}`);
    throw error;
  }
}

const updateDelegate = async (payload) => {
  try{
    const { id, status} = payload;
    let key;

    switch (status) {
      case 'signed':
        key = { signed_timestamp: new Date().toISOString() };
        break;
      case 'accessed':
        key = { access_timestamp: new Date().toISOString() };
        break;
      case 'downloaded':
        key = { download_timestamp: new Date().toISOString() };
        break;
      default:
        throw new Error(`Invalid field: ${ status }`);
    }
     
    const [updatedCount] = await Delegation.update(
      { ...key },
      { where: { recipient_id: id } }   // check email if the signer can able to share the multiple delegation singning (signer -> delegation signer -> delegation signer) 
    );

    if (updatedCount === 0) {
      return { success: false, message: `No recipient found with id: ${id}` };
    }

    return { success: true, message: `Timestamp updated for ${ status }` };
  } catch (error) {
    logger.error(`[ERROR] WHILE UPDATING DELEGATION SIGNING WITH FIELDS ---> ${JSON.stringify(error)}`);
    throw error;
  }
}

const getSignedRecipientsWithFields = async (contract_id, signing_order) => {
  try {
    const recipients = await Recipient.findAll({
      where: { contract_id },
    });

    const recipientsWithFields = await Promise.all(
      recipients.map(async (recipient) => {
        const fields = await Field.findAll({
          where: {
            recipient_id: recipient.id,
            field_name: ['name', 'email'],
          },
        });
        const signedTimeStamp =
          recipient.status === "signed"
            ? recipient.signature_timestamp
              ? recipient.signature_timestamp
              : recipient.updatedAt
            : null;
        const nameField = fields.find((f) => f.field_name === 'name');
        const emailField = fields.find((f) => f.field_name === 'email');
        if(signing_order){
          return {
            id: recipient.id,
            signer_order: recipient.signing_order,
            name: nameField ? nameField.field_value : null,
            email: emailField ? emailField.field_value : null,
            signed_url: recipient.signed_document_url,
            signedTimeStamp
          };
        }
        else{
          return {
            id: recipient.id,
            name: nameField ? nameField.field_value : null,
            email: emailField ? emailField.field_value : null,
            signed_url: recipient.signed_document_url,
            signedTimeStamp
          };
        }
      })
    );

    return recipientsWithFields;
  } catch (error) {
    logger.error(`[ERROR] WHILE FETCHING RECIPIENTS WITH FIELDS ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

const createExpiryExtensionRequest = async (payload, ip) => {
  try {
    const { contract_id, recipient_id ,old_expiry, new_expiry, status, reason } = payload;

    return await ExtendExpiry.create({
      contract_id,
      recipient_id,
      old_expiry,
      new_expiry,
      status,
      reason,
      ip,
    });
  } catch (error) {
    logger.error(`[ERROR] WHILE INSERT SKIP-SIGNING WITH FIELDS ---> ${JSON.stringify(error)}`);
    throw error;
  }
}

const getExtendExpiry = async (id) => {
    try {
        const records = await ExtendExpiry.findAll({ where: { recipient_id: id } });
        if (!records.length) return null;

        const pending = records.find((r) => r.status === 'pending');
        if (pending) return pending;

        return records.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))[0];
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING EXPIRY EXTEND BY ID ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const updateExpiryExtend = async (payload) => {
    try {
    const { id, status, user_accepted_expiry } = payload;

    const updateFields = { status };
    if (user_accepted_expiry !== undefined) {
      updateFields.user_accepted_expiry = user_accepted_expiry;
    }
    return await ExtendExpiry.update(updateFields, {
      where: {
          recipient_id: id 
        }
    });
    } catch (error) {
        logger.error(`[ERROR] WHILE UPDATING EXPIRY EXTEND ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const insertViewerDetails = async (data) => {
  try {
    return await DocumentSharedView.create({
      id: data.id,
      contract_id: data.contract_id,
      contract_name: data.contract_name,
      user_id: data.user_id,
      resipient_id: data.recipient_id,
      resipient_email: data.recipient_email,
      viewer_email: data.viewer_emails,
      url: data.url,
      status: data.status,
      WidgetDetails: data.WidgetDetails,
      view_status: data.view_status
    });

  } catch (error) {
    logger.error(
      `[ERROR] WHILE INSERTING VIEWER DETAILS ---> ${error.message}`
    );
    throw error;
  }
};

const getViewerDetails = async (data) => {
  try {
    const { id } = data;
    return await DocumentSharedView.findOne({
      where: { id : id },
    });
  } catch (error) {
    logger.error(`[ERROR] WHILE FETCHING VIEWER DETAILS ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

async function getViewerDetailByRecipientId(recipient_id) {
  try {
    return await DocumentSharedView.findAll({
      where: { resipient_id: recipient_id },
    });
  } catch (error) {
    logger.error(`[ERROR] WHILE FETCHING VIEWER DETAIL BY RECIPIENT ID ---> ${JSON.stringify(error)}`);
    throw error;
  }
}

const getRecipientMail = async (contractId) => {
    try {
      const id = typeof contractId === "object" ? contractId.contractId : contractId;
        const recipients = await Recipient.findAll({ where: { contract_id: id },attributes: ["id"]});
        if (!recipients || recipients.length === 0) {
            logger.info(`No recipients found for contract ID: ${contractId}`);
            return [];
        }

        const recipientIds = recipients.map(recipient => recipient.id);
        const emailFields = await Field.findAll({where: {
          recipient_id: { [Op.in]: recipientIds },
          field_name: {[Op.in]:["name", "surname","email"]}
          },attributes: ["recipient_id", "field_name", "field_value"]
        });

        const recipientMap = {};
        emailFields.forEach(field => {
          const rid = field.recipient_id;
          if (!recipientMap[rid]) {recipientMap[rid] = { name: "", surname: "", email: "" };}
          recipientMap[rid][field.field_name] = field.field_value;
        });
        
        const result = Object.values(recipientMap)
            .filter(r => r.email)
            .map(r => ({fullName: `${r.name} ${r.surname}`,email: r.email}));
        return result;
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING RECIPIENT EMAILS ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

module.exports = {
  createRecipient,
  getRecipient,
  updateRecipient,
  getRecipients,
  deleteRecipients,
  deleteRecipientsFields,
  getConversationalForms,
  updateRecipients,
  getRecipientsWithFields,
  getReportChartData,
  contractTrackingTimestamp,
  getRecipientsList,
  getRecipientActions,
  createSkipSign,
  getSkipSigning,
  createDelegate,
  getDelegate,
  updateDelegate,
  getSignedRecipientsWithFields,
  createExpiryExtensionRequest,
  updateExpiryExtend,
  getExtendExpiry,
  updateDelegationTimestamp,
  getRecipientMail,
  insertViewerDetails,
  getViewerDetails,
  getViewerDetailByRecipientId,
  getTheRecipients,
  changeSignerStatus,
  getTheRecipientsfroContract,
  updateRecipientdetails
};
