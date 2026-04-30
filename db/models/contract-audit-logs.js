module.exports = (sequelize, DataTypes) => {
  const ContractAuditLogs = sequelize.define( "contract_audit_logs", {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      userId: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "user_id",
      },
      recipientId: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "recipient_id",
      },
      contractId: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "contract_id",
      },
      status: {
        // Document Status
        type: DataTypes.STRING, // e.g., 'Active', 'Progress', 'Completed', 'Expired' , 'Error'
        allowNull: false,
      },
      type: {
        // Mail Status
        type: DataTypes.STRING, // e.g., 'Sent', 'Opened', 'Completed', 'Expired', 'Error'
        allowNull: false,
      },
    },
    {
      timestamps: false,
      tableName: "contract_audit_logs",
      underscored: true,
    }
  );
  return ContractAuditLogs;
};
