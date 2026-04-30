const { UserNotificationSettings } = require('../db');
const logger = require('../common/logger.js');

const storeUserNotificationSettings = async (settingsData) => {
    try {
        const existing = await UserNotificationSettings.findOne({ where: { user_id: settingsData.user_id } });
        if (existing) return { alreadyExists: true, data: existing };
        const created = await UserNotificationSettings.create(settingsData);
        return { alreadyExists: false, data: created };
    } catch (error) {
        logger.error(`[ERROR] WHILE STORING USER NOTIFICATION SETTINGS ---> ${JSON.stringify(error)}`);
        throw error;
    }
};

const getUserNotificationSettings = async (user_id) => {
    try {
        return await UserNotificationSettings.findOne({ where: { user_id } });
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING USER NOTIFICATION SETTINGS ---> ${JSON.stringify(error)}`);
        throw error;
    }
};

const updateUserNotificationSettings = async (user_id, updateData) => {
    try {
        const [updatedCount] = await UserNotificationSettings.update(updateData, { where: { user_id } });
        return updatedCount;
    } catch (error) {
        logger.error(`[ERROR] WHILE UPDATING USER NOTIFICATION SETTINGS ---> ${JSON.stringify(error)}`);
        throw error;
    }
};

module.exports = {
    storeUserNotificationSettings,
    getUserNotificationSettings,
    updateUserNotificationSettings,
};
