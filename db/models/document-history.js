module.exports = (sequelize, DataTypes) => {
  const DocumentHistory = sequelize.define( "DocumentHistory",{
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    contract_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    performed_by: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    event_title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    event_message: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    timestamp: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    device: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    os: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    event_id: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: '',
    },
    ip_address: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    location: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    contract_status: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    user_id: {
      type: DataTypes.STRING,
      allowNull: false, 
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: '',
    },
    signed_document_url: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: '',
    },
    reason: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: '',
    }
  },
  {
    tableName: "document_history",
    timestamps: true,
  }
  );

  return DocumentHistory;
};
