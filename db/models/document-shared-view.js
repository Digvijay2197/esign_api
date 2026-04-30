module.exports = (sequelize, DataTypes) => {
  const DocumentSharedView = sequelize.define(
    "DocumentSharedView",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      contract_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      contract_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      user_id: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      resipient_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },

      resipient_email: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      viewer_email: {
        type: DataTypes.JSON,
        allowNull: true,
      },

      url: {
        type: DataTypes.STRING,
        defaultValue: null
      },

      status: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      Timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },

      view_status: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
      },

      WidgetDetails: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: null,
      },

    },
    {
      tableName: "document_shared_views",
      timestamps: true,
    }
  );

  return DocumentSharedView;
};
