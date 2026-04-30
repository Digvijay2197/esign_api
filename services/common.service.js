const { STATUS_CODES, EMAIL_HTML_TEMPLATE } = require('../common/constants');
const logger = require('../common/logger');
const { TemplateAuditLogs, OrganizationEmails } = require("../db");

const apiResponse = (status, message, responseData = null) => {
    return {
        statusCode: STATUS_CODES[status],
        message: message,
        data: responseData,
    }
}

const apiResponseforContract = (status, message, responseData = null, length = null) => {
    return {
        statusCode: STATUS_CODES[status],
        message: message,
        data: responseData,
        length: length
    }
}

const storeTemplateLogs = async (data) => {
   try {
    return await TemplateAuditLogs.create(data);
   } catch(error) {
    logger.error(`[ERROR] WHILE SAVE THE TEMPLATE LOGS ---> ${JSON.stringify(error)}`);
    throw error;
   }
}

const generateSendEmailPayload = async (contract, recipients) => {
    try {
       const fromEmail = await OrganizationEmails.findOne({
         where: {
           user_id: contract?.user_id,
           is_active: true,
         },
       });
          return {
            "waymore_user_id": contract?.user_id ?? '',
            "document_name": contract?.file_name ?? '',
            "cdn_file_url": contract.url ?? '',
            "send_email": "yes",
            "use_dnd_template": "no",
            "waymore_dnd_template_id": "64948053fed7b25f86d31810",
            "subject": contract?.subject ?? '',
            "message": contract?.message ?? '',
            "send_sms": "yes",
            "sms_sender": contract?.sms_sender,
            "sms_content": contract?.sms_message ?? '',
            "expiration": contract.expires_in,
            "custom_email": fromEmail?.email != 'contracts@waymore.io' ? true : false,
            "from": {
              "name": fromEmail?.from_name ?? "",
              "email": fromEmail?.email ?? "",
            },
            "reply_access": fromEmail?.allow_reply,
            "reply_to": fromEmail?.reply_to,
            "to": recipients.map((recipient) => {
                recipient?.fields?.forEach((data) => recipient[data.field_name] = data?.field_value);
                const data = {
                  "first_name": recipient?.['name'],
                  "last_name": recipient?.['surname'],
                  "email": recipient?.['email'],
                  "receipient_file_link": `${process.env.ESIGNATURE_URL}review/sign/${recipient?.['id']}`,
                }
                if (recipient?.['phone']) data['mobile'] = recipient?.['phone'];
                return data;
              })
          }
    } catch(error) {
     logger.error(`[ERROR] IN GENERATE SEND EMAIL PAYLOAD ---> ${JSON.stringify(error)}`);
     throw error;
    }
 }

 const generateEmailPayload = (to, subject, html) => {
    return {
      type: "HTML Email",
      subject: `Complete with waymore e-signature: ${subject}`,
      from: {
        email: "contracts@waymore.io",
        name: "via Waymore e-signature"
      }, to, html
     }
}

 const generateHTMLTemplate = (header, body, footerData = {}) => {
  const footer = Object.keys(footerData).map((name) => `<a href="${footerData[name]}" class="button">${name}</a>`).join('');
  return EMAIL_HTML_TEMPLATE.replace('{{EMAIL_HEADER}}', header).replace('{{EMAIL_BODY}}', body).replace('{{FOOTER_BUTTONS}}', footer);
}

const getGoogleAccessTokenPayload = (refresh_token) => {
  return {
    client_id: process.env.CLIENT_ID,
    client_secret: process.env.CLIENT_SECRET,
    grant_type: "refresh_token",
    refresh_token
}
}

module.exports = { apiResponse, storeTemplateLogs, generateSendEmailPayload, generateHTMLTemplate, generateEmailPayload, getGoogleAccessTokenPayload, apiResponseforContract };
