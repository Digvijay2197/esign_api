const axios = require('axios');
const logger = require('../common/logger.js');

const miniChatbotAccessLink = async ({authToken}) => {
    try {
      const config = {
        method: 'GET',
        url: `${process.env.WAYMORE_API_URL}iframe/mini-chatbot`,
        headers: {
            authorization: `Bearer ${authToken}`
        }
      }
      return await axios(config);
    } catch (error) {
        logger.error(`[ERROR] WHEN GETTING MINI CHATBOT ACCESSLINK SERVICE ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

module.exports = { miniChatbotAccessLink }

