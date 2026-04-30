module.exports = (sequelize, DataTypes) => {
  const Log = sequelize.define(
    "Log",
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
      recipient_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      url: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
      },
      message: {
        type: DataTypes.STRING,
        allowNull: false,
      },  
    },
    {
      tableName: "logs",
      timestamps: true, // createdAt & updatedAt
    }
  );

  return Log;
};