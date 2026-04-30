const axios = require('axios');
const logger = require('../common/logger.js');

const sendEmailToRecipients = async (payload) => {
    try {
      const config = {
        method: 'POST',
        url: `${process.env.WORKFLOWS_ROUTEE_URL}a10/e-signature`,
        data: payload
      }
      return await axios(config);
    } catch (error) {
        logger.error(`[ERROR] WHILE SENDING MAIL ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const sendMail = async (payload) => {
  try {
    let channels = [];
    for (let data of payload) {
      channels.push({ type: "HTML Email", b64: false, ...data });
    }
    const config = {
      method: "POST",
      url: `${process.env.WORKFLOWS_ROUTEE_URL}a10/multi_channel`,
      data: { channels }
    };
    return await axios(config);
  } catch (error) {
    logger.error(`[ERROR] in send email service---> ${JSON.stringify(error)}`);
    throw error;
  }
}

module.exports = { sendEmailToRecipients, sendMail }

