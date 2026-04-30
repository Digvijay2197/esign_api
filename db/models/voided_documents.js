module.exports = (sequelize, DataTypes) => {

  const voidedDocuments = sequelize.define('voided_documents', {

    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    document_id: {
      type: DataTypes.UUID,
      defaultValue: null,
    },

    document_name: {
      type: DataTypes.STRING,
      defaultValue: null,
    },

    initiator_id: {
      type: DataTypes.STRING,
      defaultValue: null,
    },

    initiator_email: {
      type: DataTypes.STRING,
      defaultValue: null,
    },

    void_timestamp: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },

    void_reason: {
      type: DataTypes.STRING,
      defaultValue: null,
    },

    previous_status: {
      type: DataTypes.STRING,
      defaultValue: null,
    },

    affected_recipients: {
      type: DataTypes.JSON,
      defaultValue: [],
    },

  }, {
    tableName: 'voided_documents',
    timestamps: true, 
  });

  return voidedDocuments;
};
