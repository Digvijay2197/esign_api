const cron = require('node-cron');
const contractService = require('../services/contract.service');


cron.schedule('59 23 * * *', () => {
    contractService.changeContractStatus();
  });