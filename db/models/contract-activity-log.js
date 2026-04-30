module.exports = (sequelize, DataTypes) => {
  const ContractActivityLog = sequelize.define(
    "ContractActivityLog",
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
        type: DataTypes.UUID,
        allowNull: true,
      },

      user_email: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      action: {
        type: DataTypes.STRING, // DRAFTED, UPDATED, SENT, SIGNED
        allowNull: false,
      },

      message: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      ip_address: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      tableName: "contract_activity_logs",
      timestamps: true,
    }
  );

  return ContractActivityLog;
};
