module.exports = (sequelize, DataTypes) => {
  const CompletedDocument = sequelize.define('CompletedDocument', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    contract_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    recipient_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    user_id: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    contract_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    recipient_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    recipient_email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    completed_document_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    widget_details: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: null,
    },
    signing_order: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: null,
    },
    completed_at: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW,
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'completed',
    },
  },
  {
    tableName: 'completed_documents',
    timestamps: true,
  });

  return CompletedDocument;
};
