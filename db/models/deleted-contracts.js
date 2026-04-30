module.exports = (sequelize, DataTypes) => {

  const DeletedContract = sequelize.define('deleted_contracts_details', {
    contract_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    user_id: {
      type: DataTypes.STRING,
      allowNull: false
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
{ timestamps: false });

  return DeletedContract;  
};
