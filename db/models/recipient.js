
module.exports = (sequelize, DataTypes) => {

    const recipient = sequelize.define('recipients', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        message_id: DataTypes.INTEGER,
        contract_id: {
            type: DataTypes.UUID,
            defaultValue: null
        },
        user_id: {
            type: DataTypes.STRING,
            defaultValue: null,
        },
        status: {
            type: DataTypes.STRING,
            defaultValue: 'inactive'
        },
        signed_document_url: {
            type: DataTypes.STRING,
            defaultValue: null
        },
        event: {
            type: DataTypes.JSON,
            defaultValue: null
        },
        type: {
            type: DataTypes.STRING,
            defaultValue: 'recipient'
        },
        authentication: {
            type: DataTypes.STRING,
            defaultValue: null
        },
        conversational_form_link: {
            type: DataTypes.STRING,
            defaultValue: null
        },
        signing_order: {
            type: DataTypes.INTEGER,
            defaultValue: null
        },
        skip_signing: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },
        delegate_signing: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },
        access_timestamp: {
            type: DataTypes.STRING,
            defaultValue: null
        },
        signature_timestamp: {
            type: DataTypes.STRING,
            defaultValue: null
        },
        download_timestamp: {
            type: DataTypes.STRING,
            defaultValue: null
        },
        widget_details: {
            type: DataTypes.JSON,
            defaultValue: null
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: true,
            defaultValue: null
        },
    })


    return recipient;
};