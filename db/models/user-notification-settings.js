module.exports = (sequelize, DataTypes) => {
    const userNotificationSettings = sequelize.define('user_notification_settings', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        user_id: {
            type: DataTypes.STRING,
            defaultValue: null,
        },
        viewed: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
        signed: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
        skipped: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
        recalled: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
        forwarded: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
        new_document: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
        undelivered: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
        viewed_by_me: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
        signed_by_me: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
        skipped_by_me: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
    });
    return userNotificationSettings;
};
