module.exports = (sequelize, DataTypes) => {
    const recipientList = sequelize.define('recipient_list', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        first_name: {
            type: DataTypes.STRING,
            defaultValue: null,
        },
        last_name: {
            type: DataTypes.STRING,
            defaultValue: null,
        },
        user_id: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        phone: {
            type: DataTypes.STRING,
            defaultValue: null,
        },
        insert_type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        image: {
            type: DataTypes.STRING,
            defaultValue: null,
        },
        is_delete: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
        color: {
            type: DataTypes.STRING,
            defaultValue: null,
        },
    });
    return recipientList;
};
