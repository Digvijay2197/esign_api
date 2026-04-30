const { ESIGN_STATUS, STATUS_MESSAGES, CONSTANT_MESSAGES } = require('../common/constants');
const { Contract, sequelize, CustomField, ContractAutoSave,Recipient,Field, DeletedContract, User, VoidedDocuments } = require('../db');
const { statusCountQuery, contractListQuery } = require('../db/queries/query-builder');
const { Op, where } = require("sequelize");
const logger = require('../common/logger.js');
const { updateRecipient, getRecipients, getRecipient, updateRecipientdetails } = require('./recipient.service.js');
const { generateSendEmailPayload, generateHTMLTemplate, generateEmailPayload } = require('./common.service.js');
const { sendEmailToRecipients, sendMail } = require('./email.service.js');
const { uploadFile } = require('../services/file.service')
const { getUser } = require('./user.service.js');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');
const axios = require('axios');
const contract = require('../db/models/contract.js');
const { insertContractStatusHistory } = require('./document-history.service.js');


const upsertContract = async (fileData) => {
    try {
        return await Contract.upsert(fileData);
    } catch (error) {
        logger.error(`[ERROR] WHILE STORING CONTRACT ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const fetchSignedContracts = async (payload) => {
  try {
    const contracts = await Contract.findAll({
      where: {
        createdAt: {
          [Op.between]: [payload.start_date, payload.end_date]
        },
        status: 'completed'
      },
      attributes: ['id','file_name','url','thumbnail_url','status','document_type','signed_recipients_id','recipients_count','pages','subject','share_contract','signing_order','mid_recipients_count', 'updatedAt'] 
    });

    return contracts;
  } catch (error) {
    logger.error(`[ERROR] WHILE FETCHING ALL CONTRACT ---> ${JSON.stringify(error)}`);
    throw error;
  }
}

const fetchAllContracts = async (id, filterData) => {
    // Filter using manually 
    try {
      const query = contractListQuery({ ...filterData, id });
      let contracts = await Contract.findAll(query);
  
      const searchText = filterData.searchText?.toLowerCase()?.trim();
  
      if (filterData.filterBy === 'is_hidden' && searchText) {
        contracts = contracts.filter(contract => {
          const widgets = contract.widget_details || [];
          if(filterData.filterByValue && filterData.filterByName){
            return widgets.some(widget => widget.is_hidden && widget.name.toLowerCase().includes(searchText) && widget.value.toLowerCase().includes(searchText))
          } else if(filterData.filterByName){
            return widgets.some(widget => widget.is_hidden && widget.name.toLowerCase().includes(searchText))
          } else if(filterData.filterByValue) {
            return widgets.some(widget => widget.is_hidden && widget.value.toLowerCase().includes(searchText))
          } else {
            return widgets;
          }
        });
    }
    const data = {...filterData};
    
    if (data?.dateFilterType && data?.dateFilterType !== "") {
      let st_date, end_date;
      const now = new Date();
      const format = (d) => d.toISOString().split("T")[0];
      switch (data.dateFilterType) {
        case "today":
          st_date = format(now);
          end_date = format(now);
          break;
        case "this_week":
          const day = now.getDay();
          const daysSinceMonday = (day + 6) % 7;
          const monday = new Date(now);
          monday.setDate(now.getDate() - daysSinceMonday);
          const sunday = new Date(monday);
          sunday.setDate(monday.getDate() + 6);
          st_date = format(monday);
          end_date = format(sunday);
          break;
        case "this_month":
          const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
          const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
          st_date = format(firstDay);
          end_date = format(lastDay);
          break;
        default:
          const parts = data.filterDuration.trim().split(/\s+/);
          const [d1, m1, y1] = parts[0].split("-");
          const [d2, m2, y2] = parts[1].split("-");
          st_date = format(new Date(+y1, +m1 - 1, +d1));
          end_date = format(new Date(+y2, +m2 - 1, +d2));
          break;
      }
      let filterKey = "createdAt"; 
      if (data.filterBy === "expiry_date") filterKey = "expiry_date";
      if (data.filterBy === "document_timestamp") filterKey = "updatedAt";

      contracts = contracts.filter((c) => {
        let fieldValue;
        if (filterKey === "expiry_date") {
          const expiryDate = new Date(c.createdAt);
          expiryDate.setDate(expiryDate.getDate() + c.expires_in);
          fieldValue = expiryDate;
        } else {
          fieldValue = c[filterKey];
        }
        if (!fieldValue) return false;
        const formatted = new Date(fieldValue).toISOString().split("T")[0];
        return formatted >= st_date && formatted <= end_date;
      });
    }
    else if (data.filterDuration && data.filterDuration !== "" && data?.dateFilterType === "") {
    let st_date, end_date;
    const now = new Date();
    const format = (d) => d.toISOString().split("T")[0];

    switch (data.filterDuration) {
      case "last_day": {
        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);
        st_date = format(yesterday);
        end_date = format(yesterday);
        break;
      }

      case "last_week": {
        // Previous Monday to Sunday
        const day = now.getDay();
        const daysSinceMonday = (day + 6) % 7;

        const lastMonday = new Date(now);
        lastMonday.setDate(now.getDate() - daysSinceMonday - 7);

        const lastSunday = new Date(lastMonday);
        lastSunday.setDate(lastMonday.getDate() + 6);

        st_date = format(lastMonday);
        end_date = format(lastSunday);
        break;
      }

      case "last_month": {
        const firstDayLastMonth = new Date(now.getFullYear(),now.getMonth() - 1,1);
        const lastDayLastMonth = new Date(now.getFullYear(),now.getMonth() ,0);

        st_date = format(firstDayLastMonth);
        end_date = format(lastDayLastMonth);
        break;
      }

      default: {
        const parts = data.filterDuration.trim().split(/\s+/);
        const [d1, m1, y1] = parts[0].split("-");
        const [d2, m2, y2] = parts[1].split("-");
        st_date = format(new Date(+y1, +m1 - 1, +d1));
        end_date = format(new Date(+y2, +m2 - 1, +d2));
        break;
      }
    }

    let filterKey = "createdAt";
    contracts = contracts.filter((c) => {
        let fieldValue;
        if (filterKey === "expiry_date") {
          const expiryDate = new Date(c.createdAt);
          expiryDate.setDate(expiryDate.getDate() + c.expires_in);
          fieldValue = expiryDate;
        } else {
          fieldValue = c[filterKey];
        }
        if (!fieldValue) return false;
        const formatted = new Date(fieldValue).toISOString().split("T")[0];
        return formatted >= st_date && formatted <= end_date;
      });
    }

    return contracts;
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING ALL CONTRACT ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const fetchAllDeletedContracts = async (userId,filter) => {
  try {
    const whereCondition = { user_id: userId, is_deleted: true, is_visible: true };
    if (filter.status) whereCondition.status = filter.status;
    if (filter.searchText?.trim() && filter.filterBy) {
      whereCondition[filter.filterBy] = { [Op.like]: `%${filter.searchText.trim().toLowerCase()}%` };
    }
    const deletedContracts = await Contract.findAll({where: whereCondition,order: [['deletedAt', filter.orderBy]],raw: true});

    if (!deletedContracts.length) return [];
    const allRecipientIds = [];
    deletedContracts.forEach(contract => {
      if (contract.signed_recipients_id && Array.isArray(contract.signed_recipients_id)) {allRecipientIds.push(...contract.signed_recipients_id);}
    });

    const uniqueRecipientIds = [...new Set(allRecipientIds)];

    if (!uniqueRecipientIds.length) {
      return deletedContracts.map(contract => ({
        ...contract,
        recipientDetails: [],
        signedDocument: null
      }));
    }

    const fields = await Field.findAll({
      where: {
        recipient_id: uniqueRecipientIds
      },
      attributes: ['id', 'recipient_id', 'field_name', 'field_value', 'createdAt', 'updatedAt'],
      raw: true
    });

    const recipientFieldsMap = {};
    
    fields.forEach(field => {
      const { recipient_id, field_name, field_value, createdAt, updatedAt } = field;

      if (!recipientFieldsMap[recipient_id]) {
        recipientFieldsMap[recipient_id] = {
          recipientId: recipient_id,name: null,surname: null,email: null,
          phone: null,createdAt: createdAt,updatedAt: updatedAt
        };
      }
      recipientFieldsMap[recipient_id][field_name] = field_value;
    });

    const finalResult = [];
    for (const contract of deletedContracts) {
      const contractRecipientIds = contract.signed_recipients_id || [];
      
      const recipientDetails = contractRecipientIds.map(recipientId => {
        const recipient = recipientFieldsMap[recipientId];
        
        if (!recipient) {
          return {
            recipientId: recipientId,full_name: null,name: null,surname: null,
            email: null,phone: null,createdAt: null,updatedAt: null
          };
        }
        const fullName = [recipient.name, recipient.surname].filter(Boolean).join(' ') || null;

        return {
          recipientId: recipient.recipientId,full_name: fullName,name: recipient.name,
          surname: recipient.surname,email: recipient.email,phone: recipient.phone,
          createdAt: recipient.createdAt,updatedAt: recipient.updatedAt
        };
      });

      const allRecipients = await Recipient.findAll({where: { contract_id: contract.id },
        order: [['signing_order', 'DESC']],attributes: ['signed_document_url', 'signing_order', 'id'],raw: true
      });

      const signedDocument =
        allRecipients.find(r => r.signed_document_url && r.signed_document_url !== null) || null;

      finalResult.push({
        ...contract,
        recipientDetails,
        signedDocument
      });
    }

    return finalResult;

  } catch (error) {
    logger.error(`[ERROR] WHILE FETCHING DELETED CONTRACTS ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

function formatDate(date) {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

const getContract = async (contractId) => {
    try {
        return await Contract.findOne({ where: { id: contractId } });
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING CONTRACT BY ID ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const updateContract = async (contractId, contractData, recipient) => {
    try {
        if (contractData.status !== ESIGN_STATUS.COMPLETED && ((contractData?.mid_recipients_count && (contractData?.submitted_mid_recipients_id?.length === contractData?.mid_recipients_count) && ((!contractData?.signed_recipients_id?.length) || contractData?.signing_order)) || ((!contractData?.mid_recipients_count) && contractData?.signing_order))) {
            const query = {contract_id: contractData?.id, type: 'recipient'};
            if (contractData?.signing_order){
              let num = 1;
              if(recipient.status === 'skipped'){
                num = 2;
              }
              query['signing_order'] = contractData?.signed_recipients_id?.length + num;
            } 
            if(recipient.status === 'skipped'){
                contractData.signed_recipients_id.push(recipient.id);
            }
            await sendMailToRecipients(contractData, query);
        }
        if (contractData.recipients_count > 0 &&
            contractData.signed_recipients_id?.length >= contractData.recipients_count) {
            contractData.status = ESIGN_STATUS.COMPLETED;
        }
        return await Contract.update(contractData, { where: { id: contractId } });
    } catch (error) {
        logger.error(`[ERROR] WHILE UPDATING CONTRACT ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const addDeletedContracts = async (contract_id, ipAddress) => {
  try {
    if (!contract_id) return;
    const recipient = await Recipient.findOne({where: { contract_id: contract_id },attributes: ['user_id']});
    const user_id = recipient?.user_id;

    const user = await User.findOne({where: { id: user_id },attributes: ["config"]});
    const fullName = user?.config?.name?.fullName || null;

    await Contract.update({deletedAt: new Date(),deleter_id: user_id,deleter_name: fullName,deleter_ip: ipAddress,},{ where: { id: contract_id } });

  } catch (error) {
    console.error("Error in addDeletedContracts:", error);
  }
};

const DeletePermanently = async (contractIds) => {
    try {
        return await Contract.update({ is_visible: false },{ where: { id: contractIds } });
    } catch (error) {
        logger.error(`ERROR WHILE UPDATING ---> ${JSON.stringify(error)}`);
        throw error;
    }
};

const restoreContract = async (contractIds) => {
    try {
        return await Contract.update({ is_deleted: false, deletedAt: null, deleter_id: null, deleter_name: null, deleter_ip: null},{ where: { id: contractIds } });
    } catch (error) {
        logger.error(`ERROR WHILE UPDATING ---> ${JSON.stringify(error)}`);
        throw error;
    }
};

const getStatusCounts = async (userId) => {
    try {
        const query = statusCountQuery(userId);
        return await sequelize.query(query, { plain: true });
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING CONTRACT STATUS COUNTS ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const changeContractStatus = async () => {
    try {
        let contracts = await Contract.findAll({where: { [Op.and]: [{ status: {[Op.notIn]: [ESIGN_STATUS.COMPLETED, ESIGN_STATUS.EXPIRED, ESIGN_STATUS.VOIDED]}}, { document_type: {[Op.notIn]:  [ESIGN_STATUS.DRAFT]}}], is_deleted: false }});
        let expiredContracts = [];
        let expiringSoonContracts = [];
        for await (const contract of contracts) {
                const createdAt = new Date(new Date(contract.createdAt).setHours(0, 0, 0, 0));
                const expiredDate = new Date(createdAt.setDate(createdAt.getDate() + contract?.expires_in));
                const currentDate = new Date();
                if (currentDate >= expiredDate) {
                    expiredContracts.push(contract.id);
                } else if (currentDate >= new Date(expiredDate.setDate(createdAt.getDate() - 2))) {
                    expiringSoonContracts.push(contract.id);
                }
        }
        if (expiredContracts.length) {
            await Contract.update({status: ESIGN_STATUS.EXPIRED}, {where: {id: expiredContracts}});
            await insertContractStatusHistory(contracts, expiredContracts, ESIGN_STATUS.EXPIRED, 'Document Expired');
        }
        if (expiringSoonContracts.length) {
            await Contract.update({status: ESIGN_STATUS.EXPIRINGSOON}, {where: {id: expiringSoonContracts}});
        }
    } catch (error) {
        logger.error(`[ERROR] WHILE CHECKING CONTRACT EXPIRATION  ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const updateAutomationContracts = async ({contractIds}) => {
    try {
        const contracts = await Contract.findAll({where: { id:  contractIds} });
        for (let i=0; i<contracts.length; i++) {
            for (let j=0; j<contracts[i].widget_details.length; j++) {
                if (['name', 'surname', 'email', 'phone'].includes(contracts?.[i]?.widget_details?.[j]?.name)) {
                    contracts[i].widget_details[j] = Object.assign(contracts?.[i]?.widget_details?.[j], {precompleted: true});
                } else {
                    contracts[i].widget_details[j] = Object.assign(contracts?.[i]?.widget_details?.[j], {precompleted: false});
                }
            }
        await Contract.upsert(JSON.parse(JSON.stringify(contracts[i])));
        }
        return contracts;
    } catch (error) {
        logger.error(`[ERROR] WHILE UPDATING AUTOMATION CONTRACTS ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const saveFormResponse = async (response) => {
    try {
        let html = '', status = ESIGN_STATUS.SUBMITTED;
        const recipient = await getRecipient(response?.recipientId);
        const recipienteEmail = recipient?.fields?.find((data) => data?.field_name === 'email')?.field_value || '';
        if (recipient) var contract = await Contract.findOne({ where: { id: recipient?.contract_id }, raw: true});
        if (recipient && contract && response?.formResponse?.length) {
            const user = await getUser(recipient?.user_id);
            for (let field of response?.formResponse) {
                const widget = contract.widget_details.find((widget) => widget?.mid_recipients_id?.includes(response?.recipientId) && (widget?.field === field?.name));
                if (widget) {
                    widget.is_masked = field?.isMask;
                    widget.value = field?.value ?? '';
                    widget.is_read_only = true;
                }
            }
            if (contract?.review_mid_recipients) {
                status = ESIGN_STATUS.UNDER_REVIEW;
                html = generateHTMLTemplate('Form Submission Completed', CONSTANT_MESSAGES.SUBMISSION_FORM_REVIEW_MESSAGE.replace('{{RECIPIENT_EMAIL}}', recipienteEmail), {'Review': `${process.env.ESIGNATURE_URL}review/submission/${recipient?.['id']}`});
            } else {
                html = generateHTMLTemplate('Form Submission Completed', CONSTANT_MESSAGES.FORM_SUBMISSION_MESSAGE.replace('{{RECIPIENT_EMAIL}}', recipienteEmail));
                if (!contract.submitted_mid_recipients_id?.includes(response?.recipientId)) {
                    contract.submitted_mid_recipients_id.push(response?.recipientId);
                    if (contract.submitted_mid_recipients_id?.length === contract.mid_recipients_count) 
                        await sendMailToRecipients(contract, {contract_id: contract?.id, type: 'recipient'});
                }
            }
            const payload = generateEmailPayload(user?.config?.email, 'Form Submission Notification', html);
            await sendMail([payload]);
            await Promise.all([updateRecipient(response?.recipientId, {status}), updateContract(contract?.id, contract)]);
        } else throw new Error(STATUS_MESSAGES.RECIPIENT_CONTRACT_NOT_FOUND);
    } catch (error) {
        logger.error(`[ERROR] WHILE SAVE CONVERSATIONAL FORM RESPONSE ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const sendEmailToRecipient = async ({emailPayload, recipients}) => {
    try {
        const emailResponse = await sendEmailToRecipients(emailPayload);
        if (emailResponse?.status === 200 && emailResponse?.data?.recipients?.length) {
            await updateContract(recipients[0]?.contract_id, {status: 'inprogress'});
            for (const recipient of recipients) {
                const recipientEmailResponse = emailResponse.data.recipients.find((data) => data?.receipient_file_link?.includes(recipient?.id));
                if(recipient.status !== "skipped"){
                  await updateRecipientdetails(recipient.id, { contract_id: recipient.contract_id, message_id: recipientEmailResponse?.message_id ?? null, status: 'active' });
                }
                else{
                  await updateRecipientdetails(recipient.id, { contract_id: recipient.contract_id, message_id: recipientEmailResponse?.message_id ?? null, status: recipient.status });
                }
            }
            return emailResponse;
        } else {
            throw new Error(STATUS_MESSAGES.SEND_MAIL_FAILED);
        }
    } catch (error) {
        logger.error(`[ERROR] SEND EMAIL TO RECIPIENTS PROCESS ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const sendEmailToRecipientsProcess = async ({emailPayload, recipients}) => {
    try {
        const emailResponse = await sendEmailToRecipients(emailPayload);
        if (emailResponse?.status === 200 && emailResponse?.data?.recipients?.length) {
            await updateContract(recipients[0]?.contract_id, {status: 'inprogress'});
            for (const recipient of recipients) {
                const recipientEmailResponse = emailResponse.data.recipients.find((data) => data?.receipient_file_link?.includes(recipient?.id));
                if(recipient.status !== "skipped"){
                  await updateRecipient(recipient.id, { contract_id: recipient.contract_id, message_id: recipientEmailResponse?.message_id ?? null, status: 'active' });
                }
                else{
                  await updateRecipient(recipient.id, { contract_id: recipient.contract_id, message_id: recipientEmailResponse?.message_id ?? null, status: recipient.status });
                }
            }
            return emailResponse;
        } else {
            throw new Error(STATUS_MESSAGES.SEND_MAIL_FAILED);
        }
    } catch (error) {
        logger.error(`[ERROR] SEND EMAIL TO RECIPIENTS PROCESS ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const sendMailToRecipients = async (contract, query={}) => {
    try {
        const recipients = await getRecipients(query);
        for (const recipient of recipients) {
            const emailPayload = await generateSendEmailPayload(
                { ...contract, message: recipient.message ? `${contract.message ?? ''} ${recipient.message}`.trim() : contract.message },
                [recipient]
            );
            await sendEmailToRecipientsProcess({ emailPayload, recipients: [recipient] });
        }
    } catch (error) {
        logger.error(`[ERROR] SEND EMAIL TO FINAL RECIPIENTS ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const updateWidgets = async () => {
    try {
        const [contracts, customFields] = await Promise.all([Contract.findAll({}), CustomField.findAll()]);
        const promises = [...alterWidgets(customFields, 'custom')];
        contracts.forEach((contract) => {
            if (contract?.widget_details?.length) {
                contract.widget_details = alterWidgets(contract.widget_details);
                promises.push(Contract.upsert(contract?.get({plain: true})));
            }
        })
        return await Promise.all(promises);
    } catch (error) {
        logger.error(`[ERROR] WHILE UPDATING WIDGETS CONTRACTS ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const alterWidgets = (widgets, type='standard') => {
    const widgetExistenceCount = {};
    return widgets?.map((widget) => {
      widget.field = ((!widgetExistenceCount.hasOwnProperty(widget.type)) || type === 'custom') ? `${(['date-time', 'date_time'].includes(widget.type)) ? 'date_time' : widget.type}` : `${(['date-time', 'date_time'].includes(widget.type)) ? 'date_time' : widget.type}_${++widgetExistenceCount[widget.type]}`;
      if(!widgetExistenceCount.hasOwnProperty(widget.type)) widgetExistenceCount[widget.type] = 1;
      return type === 'custom' ? CustomField.upsert(widget?.get({plain: true})) : widget;
    })
}

// Update Auto-Save API to Store Status
const autoSaveContract = async (data) => {
    try {
        const { user_id, id } = data;
        const existingAutoSave = await ContractAutoSave.findOne({ 
            where: { id, user_id } 
        });

        if (existingAutoSave) {
            return await existingAutoSave.update({
                ...data
            });
        } else {
            return await ContractAutoSave.create({
                id: id,
                ...data
            });
        }
    } catch (error) {
        console.error(`[ERROR] IN AUTO-SAVE SERVICE ---> ${JSON.stringify(error)}`);
        throw error;
    }
};

// Fetch Last Auto-Saved Template
const getAutoSavedContract = async (user_id) => {
    try {
        const lastAutoSave = await ContractAutoSave.findOne({
            where: { user_id, autosave_status: 'in_progress'},
            order: [['updatedAt', 'DESC']],
        });
        return lastAutoSave;
    } catch (error) {
        logger.error(`[ERROR] IN FETCH AUTO-SAVE CONTRACT SERVICE---> ${JSON.stringify(error)}`);
        throw error;
    }
};

const getlastSignedRecipientDetail = async (recipient_id) => {
  try {
    const recipient = await Recipient.findOne({ where: { id : recipient_id.recipient_id  } });
    return recipient;
  } catch (error) {
    logger.error(`[ERROR] IN FETCH LAST SIGNED RECIPIENT DETAIL ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

const getRecipientsDetails = async (recipientIds) => {
  try {
    const ids = Array.isArray(recipientIds) ? recipientIds : [recipientIds];

    const recipients = await Recipient.findAll({
      where: {
        id: {
          [Op.in]: ids
        }
      },
      attributes: ['id', 'message_id', 'signing_order'],
      raw: true
    });

    const fields = await Field.findAll({
      where: {
        recipient_id: {
          [Op.in]: ids
        }
      },
      attributes: ['recipient_id', 'field_name', 'field_value'],
      order: [['createdAt', 'ASC']],
      raw: true
    });

    const data = recipients.map(recipient => {
      const recipientFields = fields.filter(
        f => f.recipient_id === recipient.id
      );

      const getValue = (key) =>
        recipientFields.find(f => f.field_name === key)?.field_value || '';

      return {
        recipient_id: recipient.id,
        name: getValue('name'),
        surname: getValue('surname'),
        email: getValue('email'),
        phone: getValue('phone'),
        message_id: recipient.message_id,
        signing_order: recipient.signing_order
      };
    });

    return data; 
  } catch (error) {
    logger.error(
      `[ERROR] IN FETCH RECIPIENT SERVICE ---> ${JSON.stringify(error)}`
    );
    throw error;
  }
};

const UpdateAutoSvaeDetails = async (rec) => {
  try {
    const { id, autosave_status } = rec;

    if (!id || !autosave_status) {
      return null;
    }

    const [updatedCount] = await ContractAutoSave.update(
      { autosave_status },
      { where: { id } }
    );

    if (updatedCount === 0) {
      return null;
    }

    return {
      id,
      autosave_status
    };
  } catch (error) {
    logger.error(`[ERROR] IN UPDATE AUTO SAVE DETAILS ---> ${error}`);
    throw error;
  }
};

const mapRecipients = (rows) => {
  const recipients = {};

  for (const row of rows) {
    const { recipient_id, field_name, field_value } = row;

    if (!recipients[recipient_id]) {
      recipients[recipient_id] = {
        recipient_id,
        name: null,
        surname: null,
        email: null,
        phone: null
      };
    }

    if (['name', 'surname', 'email', 'phone'].includes(field_name)) {
      recipients[recipient_id][field_name] = field_value;
    }
  }

  return Object.values(recipients);
};

const deleteAutoSavedContract = async (id) => {
    try {
        const deletedRowCount = await ContractAutoSave.destroy({ where: { id } });
        if (deletedRowCount === 0) {
            throw new Error(STATUS_MESSAGES.AUTO_SAVE_DELETE_NOT_FOUND);
        }
        return deletedRowCount;
    } catch (error) {
        logger.error(`[ERROR] IN DELETE AUTO-SAVE SERVICE---> ${JSON.stringify(error)}`);
        throw error;
    }
};

const addVoidContract = async (data,userId,email) => {
  try {

    await Contract.update({status: 'voided'},{where: {id: data.document_id}});

    await Recipient.update({status: 'voided'},{where: {contract_id: data.document_id}});

    const addedRow = await VoidedDocuments.create({
      document_id: data.document_id,
      document_name: data.document_name,
      initiator_id: userId,
      initiator_email: email,
      void_reason: data.void_reason,
      previous_status: data.previous_status,
      affected_recipients: data.affected_recipients
    });
    
    return addedRow;

  } catch(error) {
    console.error('Error inserting void document:', error);

    return {
      success: false,
      message: 'Failed to insert void document',
      error: error.message
    };
  }
};

const GetContractDetails = async (contractId) => {
  try {
    const contract = await Contract.findOne({
      where: { id: contractId }
    });

    if (!contract) {
      throw new Error('Contract not found');
    }

    const recipients = await Recipient.findAll({
      where: { contract_id: contractId },
      attributes: ['id']
    });

    const recipientIds = recipients.map(r => r.id);

    if (!recipientIds.length) {
      return {
        ...contract.toJSON(),
        recipientDetails: []
      };
    }

    const fields = await Field.findAll({
      where: {
        recipient_id: recipientIds
      },
      attributes: ['recipient_id', 'field_name', 'field_value']
    });

    const recipientMap = {};

    fields.forEach(f => {
      if (!recipientMap[f.recipient_id]) {
        recipientMap[f.recipient_id] = {};
      }
      recipientMap[f.recipient_id][f.field_name] = f.field_value;
    });

    const recipientDetails = recipientIds.map(id => ({
      recipient_id: id,
      name: recipientMap[id]?.name || null,
      surname: recipientMap[id]?.surname || null,
      email: recipientMap[id]?.email || null,
      phone: recipientMap[id]?.phone || null
    }));

    return {
      ...contract.toJSON(),
      recipientDetails
    };

  } catch (error) {
    console.error('GetContractDetails error:', error);
    throw error;
  }
};


const contractExtendExpiry = async (contractId,expiryIn) => {
    try {
      const contract = await Contract.findOne({
        where: { id:contractId },
      });    

      if (!contract) {
      throw new Error(`Contract with ID ${contractId} not found`);
    }

    const createdAt = new Date(contract.createdAt);
    const expiryDate = new Date(expiryIn);

    const diffMs = expiryDate - createdAt;
    const diffDays = Math.max(Math.ceil(diffMs / (1000 * 60 * 60 * 24)), 0);

    await Contract.update(
      { expires_in: diffDays },
      { where: { id: contractId } }
    );

    return { success: true, expires_in: diffDays };
    } catch (error) {
      logger.error(`[ERROR] WHILE EXTEND EXIRY ---> ${JSON.stringify(error)}`);
      throw error;
    }
}

    const filterContractList = async (userId, filterData) => {
      const { filterBy, searchText , status  } = filterData;
      const text = searchText?.trim();
      const where = { 
        user_id: userId,
        status: status
      }

      let contracts;

      switch (filterBy) {
        case "documentName": {
          if (text) {
            where.file_name = { [Op.like]: `%${text}%` };
          }
          contracts = await Contract.findAll({ where });
          break;
        }

        case "signerName": {
          if (!text) {
            contracts = await Contract.findAll({ where });
            break;
          }
          const userRecipients = await Recipient.findAll({
            where: { user_id: userId },
            attributes: ["id", "contract_id"], 
            raw: true,
          });

          if (!userRecipients.length) {
            contracts = [];
            break;
          }

          const recipientMap = new Map(
            userRecipients.map((r) => [r.id, r.contract_id])
          );
          const recipientIds = userRecipients.map((r) => r.id);

          if (!recipientIds.length) {
            contracts = [];
            break;
          }
          const fields = await Field.findAll({
            where: {
              recipient_id: { [Op.in]: recipientIds },
              field_name: "name",
              field_value: { [Op.like]: `%${text}%` },
            },
            attributes: ["recipient_id"],
            raw: true,
          });

          const matchingRecipientIds = fields.map((f) => f.recipient_id);

          if (!matchingRecipientIds.length) {
            contracts = [];
            break;
          }

          const contractIds = [
            ...new Set(matchingRecipientIds.map((id) => recipientMap.get(id))),
          ];

          let whereCond = {
              ...where,
              id: { [Op.in]: contractIds },
            }

          contracts = await Contract.findAll({
            where: whereCond,
          });

          break;
        }
        case "signerEmail": {
          if (!text) {
            contracts = await Contract.findAll({ where });
            break;
          }

          const userRecipients = await Recipient.findAll({
            where: {
              user_id: userId
            },
            attributes: ["id", "contract_id"], 
            raw: true,
          });

          if (!userRecipients.length) {
            contracts = [];
            break;
          }

          const recipientMap = new Map(
            userRecipients.map((r) => [r.id, r.contract_id])
          );
          const recipientIds = [...recipientMap.keys()];

          const fields = await Field.findAll({
            where: {
              recipient_id: { [Op.in]: recipientIds },
              field_name: "email",
              field_value: { [Op.like]: `%${text}%` },
            },
            attributes: ["recipient_id"],
            raw: true,
          });

          const matchingRecipientIds = fields.map((f) => f.recipient_id);

          if (!matchingRecipientIds.length) {
            contracts = [];
            break;
          }

          const contractIds = [
            ...new Set(matchingRecipientIds.map((id) => recipientMap.get(id))),
          ];
           let whereCond = {
              ...where,
              id: { [Op.in]: contractIds },
            }

          contracts = await Contract.findAll({
            where: whereCond,
          });

          break;
        }

        default:
          contracts = await Contract.findAll({ where: { user_id: userId } });
      }

      return contracts;
    };

  const fetchSigningOrderContracts = async (payload) => {
    try {
      const {status, start_date, end_date} = payload;

        let contracts = await Contract.findAll({
          where: { 
            is_deleted: false, 
            signing_order: true,
            [Op.and]: [
              { status: status}, 
              { document_type: {[Op.notIn]:  [ESIGN_STATUS.DRAFT]}},
              { createdAt: {
                [Op.between]: [start_date, end_date]
              }}
            ] 
          },
          attributes: ['id','file_name','url','thumbnail_url','status','document_type','signed_recipients_id','recipients_count','pages','subject','share_contract','signing_order','mid_recipients_count', 'updatedAt'] 

        });

        return contracts;
        
    } catch (error) {
        logger.error(`[ERROR] WHILE CHECKING CONTRACT EXPIRATION  ---> ${JSON.stringify(error)}`);
        throw error;
    }
  }

  const setRecipientWidgetDetails = async ({ id, widget_details }) => {
    try {
      const [updatedCount] = await Recipient.update(
        { widget_details },
        { where: { id } }
      );

      if (updatedCount === 0) {
        throw new Error("Recipient not found or no changes made");
      }

      logger.info(`[INFO] Updated widget_details for recipient ID: ${id}`);
      return { id, widget_details };
    } catch (error) {
      logger.error(
        `[ERROR] WHILE UPDATING WIDGET DETAILS ---> ${JSON.stringify(error)}`
      );
      throw error;
    }
  };

  const getDocumentDetails = async (documentId) => {
    try {
      return await Contract.findOne({ where: { id: documentId } });
    } catch (error) {
      logger.error(`[ERROR] WHILE FETCHING DOCUMENT DETAILS ---> ${JSON.stringify(error)}`);
      throw error;
    }
  };

async function addWidgetsToPdf(pdfBytes, widgets, userId,contract_Id,recipientId) {
  // Load the PDF
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const pages = pdfDoc.getPages();

  // Embed fonts
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const helveticaOblique = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
  const helveticaBoldOblique = await pdfDoc.embedFont(StandardFonts.HelveticaBoldOblique);

  // Group widgets by page
  const widgetsByPage = {};
  widgets.forEach((widget) => {
    if (!widget.is_hidden) {
      const pageNum = widget.page_number || 1;
      if (!widgetsByPage[pageNum]) {
        widgetsByPage[pageNum] = [];
      }
      widgetsByPage[pageNum].push(widget);
    }
  });

  // Process each page
  for (const [pageNum, pageWidgets] of Object.entries(widgetsByPage)) {
    const pageIndex = parseInt(pageNum) - 1;
    if (pageIndex >= 0 && pageIndex < pages.length) {
      const page = pages[pageIndex];
      const { width: pageWidth, height: pageHeight } = page.getSize();

      for (const widget of pageWidgets) {
        await drawWidget(page, widget, pageWidth, pageHeight, {
          helveticaFont,
          helveticaBold,
          helveticaOblique,
          helveticaBoldOblique,
          pdfDoc,
        });
      }
    }
  }

  const signatureIdText ="WayMore digital signature ID: " +contract_Id+", "+recipientId;
  pages.forEach((page) => {
  const { width, height } = page.getSize();
  const textWidth = helveticaFont.widthOfTextAtSize(signatureIdText, 8);
  const textHeight = helveticaFont.heightAtSize(8);
  // Draw white rectangle as background
  page.drawRectangle({
    x: 25,
    y: height - 20,
    width: textWidth + 8,
    height: textHeight + 2,
    color: rgb(1, 1, 1), // white background
  });
  // Draw text on top of rectangle
  page.drawText(signatureIdText, {
    x:30,
    y:height - 19,
    size: 8,
    font: helveticaFont,
    color: rgb(0, 0, 0), // black text
  });
  });
  // Save the modified PDF
  const updatedPdfBytes = await pdfDoc.save();

  // Create a file object (mimic Express multer-style file)
  const file = {
    originalname: `${contract_Id}_${recipientId}.pdf`,
    buffer: Buffer.from(updatedPdfBytes),
  };

  // Prepare request body
  const uploadDetails = {
    folderName: 'e-signature-documents',
    userId,
  };

  // Upload to your CDN
  const { url } = await uploadFile(uploadDetails, file);

  // Return the public URL
  return url;
}

async function drawWidget(page, widget, pageWidth, pageHeight, fonts) {
  const x = (widget.left / 100) * pageWidth;
  const y = pageHeight - (widget.top / 100) * pageHeight;
  const width = (widget.width / 100) * pageWidth;
  const height = (widget.height / 100) * pageHeight;

  const textY = y - height;
  const color = parseColor(widget.color || "#000000");

  let font = fonts.helveticaFont;
  if (widget.is_bold && widget.is_italic) {
    font = fonts.helveticaBoldOblique;
  } else if (widget.is_bold) {
    font = fonts.helveticaBold;
  } else if (widget.is_italic) {
    font = fonts.helveticaOblique;
  }

  // Default font size
  let fontSize = widget.size || 10;
  if (widget.field ==="surname" || widget.field ==="name") {
  fontSize = Math.min(fontSize * 0.8, 12); // Reduce to 70% of original, max 12pt
}
  // Special handling for signature, stamp, image
  const isImageWidget =
    widget.type === "signature" ||
    widget.type === "stamp" ||
    widget.type === "image";

  switch (widget.tag) {
    case "input":
    case "textarea":
    case "span":
      if (widget.value) {
        const text = String(widget.value);
        // Only wrap if explicitly marked as textarea or is_wrapped
        if (widget.tag === "textarea" && widget.is_wrapped) {
          drawWrappedText(
            page,
            text,
            x,
            textY,
            width,
            height,
            fontSize,
            font,
            color
          );
        } else {
          // Draw text without maxWidth constraint - let it overflow
          page.drawText(text, {
            x,
            y: textY,
            size: fontSize,
            font,
            color,
          });
        }

        if (widget.is_underline) {
          const textWidth = font.widthOfTextAtSize(text, fontSize);
          page.drawLine({
            start: { x, y: textY - 2 },
            end: { x: x + textWidth, y: textY - 2 },
            thickness: 1,
            color,
          });
        }
      }
      break;

    case "select":
      if (widget.value) {
        page.drawText(String(widget.value), {
          x,
          y: textY,
          size: fontSize,
          font,
          color,
        });
      }
      break;

    case "button":
      if (isImageWidget) {
        if (widget.value && widget.value.startsWith("http")) {
          try {
            const imageResponse = await axios.get(widget.value, {
              responseType: "arraybuffer",
              timeout: 10000,
            });
            const imageBytes = imageResponse.data;

            // After downloading the image bytes
            let image;
            try {
              image = await fonts.pdfDoc.embedPng(imageBytes); // try PNG first
            } catch {
              image = await fonts.pdfDoc.embedJpg(imageBytes); // fallback to JPEG
            }

            // Original pixel dimensions
            const imgWidth = image.width; // 482
            const imgHeight = image.height; // 199

            // Target widget area (already converted to PDF points)
            const targetWidth = width; // widget width in points
            const targetHeight = height; // widget height in points

            // Scale to fit while preserving aspect ratio
            const scale = Math.min(
              targetWidth / imgWidth,
              targetHeight / imgHeight
            );

            // Center the image inside the widget box
            const drawX = x + (targetWidth - imgWidth * scale) / 2;
            const drawY = textY + (targetHeight - imgHeight * scale) / 2;

            // Determine scale factor based on widget type
            let scaleFactor;
            if (widget.type === "stamp") {
              scaleFactor = 0.5; 
            } else if (widget.type === "signature") {
              scaleFactor = 0.2;
            } else {
              scaleFactor = 0.3;
            }

            page.drawImage(image, {
              x: drawX,
              y: drawY,
              width: imgWidth * scaleFactor,
              height: imgHeight * scaleFactor,
            });
          } catch (error) {
            console.error("Error loading image:", error.message);

            // === SMALLER TEXT for placeholder ===
            const placeholderFontSize = 6; // Very small text
            page.drawText(`[${widget.type.toUpperCase()}]`, {
              x,
              y: textY + height / 2 - placeholderFontSize / 2, // Center vertically
              size: placeholderFontSize,
              font,
              color,
            });
          }
        }
      }
      break;
  }
}

function drawWrappedText(
  page,
  text,
  x,
  y,
  maxWidth,
  maxHeight,
  fontSize,
  font,
  color
) {
  const lines = [];
  const words = text.split(" ");
  let currentLine = "";

  // Simple word wrapping
  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const testWidth = font.widthOfTextAtSize(testLine, fontSize);

    if (testWidth > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }

  // Draw lines
  const lineHeight = fontSize;
  lines.forEach((line, index) => {
    const lineY = y - index * lineHeight;
    if (lineY > y - maxHeight) {
      // Don't exceed max height
      page.drawText(line, {
        x,
        y: lineY,
        size: fontSize,
        font,
        color,
      });
    }
  });
}

function parseColor(colorString) {
  // Parse hex color to RGB
  const hex = colorString.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;
  return rgb(r, g, b);
}
  
module.exports = {
  upsertContract,
  fetchAllContracts,
  updateWidgets,
  updateAutomationContracts,
  getContract,
  updateContract,
  getStatusCounts,
  changeContractStatus,
  saveFormResponse,
  sendEmailToRecipientsProcess,
  sendMailToRecipients,
  autoSaveContract,
  getAutoSavedContract,
  deleteAutoSavedContract,
  contractExtendExpiry,
  filterContractList,
  fetchSignedContracts,
  fetchSigningOrderContracts,
  setRecipientWidgetDetails,
  addWidgetsToPdf,
  addDeletedContracts,
  fetchAllDeletedContracts,
  DeletePermanently,
  restoreContract,
  getRecipientsDetails,
  UpdateAutoSvaeDetails,
  addVoidContract,
  GetContractDetails,
  getlastSignedRecipientDetail,
  getDocumentDetails,
  sendEmailToRecipient,
};
