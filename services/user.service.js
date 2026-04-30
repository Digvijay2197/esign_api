const { CustomField, User, Tags, Logs } = require('../db');
const logger = require('../common/logger.js');
const { userConfigEncryption } = require('../helper/encrypt');
const axios = require('axios');
const { STATUS_MESSAGES } = require('../common/constants.js');

const createCustomField = async (widgetProperties) => {
    try {
        return await CustomField.create(widgetProperties);
    } catch (error) {
        logger.error(`[ERROR] WHILE CREATING CUSTOM FIELD ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const updateCustomField = async (id, data) => {
    try {
        return await CustomField.update(data, {
             where: { id: id }
        });
    } catch (error) {
        logger.error(`[ERROR] WHILE UPDATING CUSTOM FIELD ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const getCustomFields = async (id) => {
    try {
        return await CustomField.findAll({attributes: {exclude: ['user_id', 'createdAt', 'updatedAt']}, where: {user_id: id, is_deleted: false} })
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING CUSTOM FIELDS ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const createOrUpdateUser = async (userData) => {
    try {
        await User.upsert(userData);
    } catch (error) {
        logger.error(`[ERROR] WHILE UPSERTING USER DETAILS ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const getUserConfigToken = async (userId) => {
    try {
        const user = await User.findOne( {where:{id: userId}});
        return userConfigEncryption(user?.config ?? {});
    } catch (error) {
        logger.error(`[ERROR] WHILE GETTING CONFIG TOKEN ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const getUser = async (userId) => {
    try {
        return await User.findOne( {where:{id: userId}});
    } catch (error) {
        logger.error(`[ERROR] WHILE GETTING USER RECORD ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const checkUserExists = async (userId) => {
    try {
        const user = await User.findOne({ where: { id: userId }, attributes: ['id'] });
        return { exists: !!user };
    } catch (error) {
        logger.error(`[ERROR] WHILE CHECKING USER EXISTENCE ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const getCustomerByEmail = async (params) => {
    try {
      const config = {
        method: 'GET',
        url: `${process.env.ABP_AMDTELECOM_URL}get_customer/getCustomer`,
        params
      }
      return await axios(config);
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING WAYMORE CUSTOMER BY EMAIL ID SERVICE ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const deleteCustomField = async ({ id }) => {
    try {
        return await CustomField.destroy({ where: { id }})
    } catch (error) {
        logger.error(`[ERROR] WHILE DELTELING CUSTOM FIELD ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const getUserDetails = async (authToken) => {
    try {
      const userDetails = {};
       const data = await axios.get(
         `${process.env.WAYMORE_API_URL}authenticated-user`,
          { headers: { authorization: authToken } }
       );
       if (data?.data?.data) userDetails.userId = `mt_${data.data.data}`;
       else throw new Error('Unable to get the MT_ID');
       const userData = await axios.get(
         `${process.env.WAYMORE_API_URL}authenticated-user/details`,
         { headers: { authorization: authToken } }
       );
        const { firstname, lastname, email } = userData?.data?.data || {};
        userDetails.email = email;
        userDetails.name = {
            fullName : lastname ? `${firstname} ${lastname}` : firstname
        };
        return userDetails;
    } catch (err) {
        logger.error(`[ERROR] WHILE FETCHING TOKEN DETAILS ---> ${JSON.stringify(err)}`);
        throw err;
    }
  };
  
  const deleteAllCustomField = async (ids) => {
        try {
            return await CustomField.destroy({ where: { id: ids }})
        } catch (error) {
            logger.error(`[ERROR] WHILE MULTIPLE DELETING CUSTOM FIELD ---> ${JSON.stringify(error)}`);
            throw error;
        }
    }

    const addNewTag = async (reqBody, userId) => {
    try {
        const { tags } = reqBody;

        if (Array.isArray(tags)) {
        const tagList = tags.map(tag => ({
            field_value: tag.fieldValue,
            bg_hex: tag.bgHex,
            text_hex: tag.textHex,
            mt_id: userId
        }));

        return await Tags.bulkCreate(tagList, { returning: true });
        } else if (tags && typeof tags === "object") {
        return await Tags.create({
            field_value: tags.fieldValue,
            bg_hex: tags.bgHex,
            text_hex: tags.textHex,
            mt_id: userId
        });
        } else {
        throw new Error("Invalid request format: 'tags' must be an object or array");
        }
    } catch (error) {
        logger.error(`[ERROR] WHILE Creating New Tag(s) ---> ${JSON.stringify(error)}`);
        throw error;
    }
    };

    const createTagsWithDuplicateCheck = async (tags, userId) => {
      try {
        const inputTags = Array.isArray(tags) ? tags : (tags && typeof tags === 'object' ? [tags] : null);
        if (!inputTags) throw new Error("Invalid request format: 'tags' must be an object or array");

        const seen = new Set();
        const uniqueInputTags = inputTags.filter(tag => {
          const key = tag.fieldValue?.toLowerCase();
          if (!key || seen.has(key)) return false;
          seen.add(key);
          return true;
        });
        const existingTags = await Tags.findAll({ where: { mt_id: userId } });
        const existingValues = new Set(existingTags.map(t => t.field_value?.toLowerCase()));

        const newTags = uniqueInputTags.filter(tag => !existingValues.has(tag.fieldValue?.toLowerCase()));
        const skippedTags = uniqueInputTags.filter(tag => existingValues.has(tag.fieldValue?.toLowerCase()));

        let inserted = [];
        if (newTags.length > 0) {
          const tagList = newTags.map(tag => ({
            field_value: tag.fieldValue,
            bg_hex: tag.bgHex,
            text_hex: tag.textHex,
            mt_id: userId,
          }));
          inserted = await Tags.bulkCreate(tagList, { returning: true });
        }

        return {
          inserted,
          skipped: skippedTags.map(t => t.fieldValue),
        };
      } catch (error) {
        logger.error(`[ERROR] WHILE CREATING TAGS WITH DUPLICATE CHECK ---> ${JSON.stringify(error)}`);
        throw error;
      }
    };

    const getAllTags = async (userId) => {
      try {
        const tags = await Tags.findAll({ where: { mt_id: userId } });
        const seen = new Set();
        return tags.filter(tag => {
          const key = tag.field_value?.toLowerCase();
          if (!key || seen.has(key)) return false;
          seen.add(key);
          return true;
        });
      } catch (error) {
        logger.error(
          `[ERROR] WHILE getting all Tags ---> ${JSON.stringify(error)}`
        );
        throw error;
      }
    };
    const addNewLog = async (data) => {
      try {
        const {contract_id, recipient_id, url, message} = data;
        return await Logs.create({
          contract_id: contract_id,
          recipient_id: recipient_id,
          url: url,
          message: message,
        });
      } catch (error) {
        logger.error(`[ERROR] WHILE INSERTING DATA INTO LOG TABLE ---> ${JSON.stringify(error)}`);
        throw error;
      }
    };



module.exports = {
  createCustomField,
  updateCustomField,
  getCustomFields,
  createOrUpdateUser,
  getUserConfigToken,
  getCustomerByEmail,
  getUser,
  deleteCustomField,
  getUserDetails,
  deleteAllCustomField,
  addNewTag,
  createTagsWithDuplicateCheck,
  getAllTags,
  addNewLog,
  checkUserExists
};
