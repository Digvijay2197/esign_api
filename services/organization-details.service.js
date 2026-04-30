const axios = require("axios");
const { STATUS_MESSAGES } = require("../common/constants");
const logger = require("../common/logger");
const { OrganizationEmails, OrganizationDetails } = require("../db");

const getAllCountries = async () => {
  try {
    const config = {
      method: "GET",
      url: `${process.env.NODERED_INT_API}n08/get_countries`,
    };
    return await axios(config);
  } catch (error) {
    logger.error(
      `[ERROR] Fetching country details: ${error?.message || error}`
    );
    throw error;
  }
};

const getState = async (data) => {
  try {
    const config = {
      method: "POST",
      url: `${process.env.NODERED_INT_API}n08/get_states`,
      data,
    };
    return await axios(config);
  } catch (error) {
    logger.error(
      `[ERROR] WHILE FETCHING THE STATE DETAILS ---> ${JSON.stringify(error)}`
    );
    throw error;
  }
};

const getTimeZone = async (data) => {
  try {
    const config = {
      method: "POST",
      url: `${process.env.NODERED_INT_API}n08/get_time_stamp`,
      data,
    };
    return await axios(config);
  } catch (error) {
    logger.error(
      `[ERROR] WHILE FETCHING THE TIMEZONE DETAILS ---> ${JSON.stringify(
        error
      )}`
    );
    throw error;
  }
};

const addDetails = async (details) => {
  try {
    const emailRecord = await OrganizationEmails.findOne({
      where: {
        email: details.organization_email,
        user_id: details.user_id,
        is_active: true,
        status: "verified",
      },
    });

    if (!emailRecord) {
      throw new Error(STATUS_MESSAGES.EMAIL_NOT_FOUND);
    }

    const existingDetails = await OrganizationDetails.findOne({
      where: {
        organization_email: details.organization_email,
        user_id: details.user_id,
      },
    });

    if (existingDetails) {
      throw new Error(STATUS_MESSAGES.ORGANIZATION_DETAILS_ALREADY_EXIST);
    }

    const createdDetails = await OrganizationDetails.create(details);

    if (!createdDetails) {
      throw new Error(STATUS_MESSAGES.FAILED_CREATE_SERVICE);
    }

    return await OrganizationDetails.findOne({
      where: { id: createdDetails.id },
      include: [{ model: OrganizationEmails, as: "emailReference" }],
    });
  } catch (error) {
    logger.error(
      `[ERROR] WHILE ADDING ORGANIZATION DETAILS ---> ${JSON.stringify(error)}`
    );
    throw error;
  }
};

const getDetailsByEmail = async ({ userId, organizationEmail }) => {
  try {
    const emailRecord = await OrganizationEmails.findOne({
      where: {
        email: organizationEmail,
        user_id: userId,
        is_active: true,
        status: "verified",
      },
    });

    if (!emailRecord) {
      throw new Error(STATUS_MESSAGES.EMAIL_NOT_FOUND);
    }

    const details = await OrganizationDetails.findOne({
      where: {
        organization_email: organizationEmail,
        user_id: userId,
      },
    });
    return details;
  } catch (error) {
    logger.error(
      `[ERROR] WHILE FETCHING ORGANIZATION DETAILS ---> ${JSON.stringify(
        error
      )}`
    );
    throw error;
  }
};

const updateDetailsByEmail = async (details) => {
  try {
    const [updatedCount] = await OrganizationDetails.update(details, {
      where: {
        organization_email: details.organization_email,
        user_id: details.user_id,
      },
    });
    if (updatedCount === 0) {
      throw new Error(STATUS_MESSAGES.DETAILS_NOT_FOUND);
    }

    const updatedDetails = await OrganizationDetails.findOne({
      where: {
        organization_email: details.organization_email,
        user_id: details.user_id,
      },
    });

    return updatedDetails;
  } catch (error) {
    logger.error(
      `[ERROR] WHILE UPDATING ORGANIZATION DETAILS ---> ${JSON.stringify(
        error
      )}`
    );
    throw error;
  }
};
module.exports = {
  getAllCountries,
  getState,
  getTimeZone,
  addDetails,
  getDetailsByEmail,
  updateDetailsByEmail,
};
