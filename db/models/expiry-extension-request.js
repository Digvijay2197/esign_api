module.exports = (sequelize, DataTypes) => {

  const ExpiryExtension = sequelize.define('expiryExtension', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    contract_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    recipient_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    old_expiry: {
      type: DataTypes.DATE,
      allowNull: false
    },
    new_expiry: {
      type: DataTypes.DATE,
      allowNull: false
    },
    reason: {
      type: DataTypes.STRING,
      allowNull: false
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false
    },
    user_accepted_expiry: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    ip: {
      type: DataTypes.STRING,
      allowNull: false,
    }
  }, {
    tableName: 'expiry_extension',
    timestamps: true,
  });

  return ExpiryExtension;
};
