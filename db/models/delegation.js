module.exports = (sequelize, DataTypes) => {
  const Delegation = sequelize.define('Delegation', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    recipient_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    delegation_email: {
      type: DataTypes.STRING,
      allowNull: false
    },
    reason: {
      type: DataTypes.STRING,
      allowNull: false
    },
    ip: {
      type: DataTypes.STRING,
      allowNull: false
    },
    access_timestamp: {
      type: DataTypes.STRING,
      allowNull: true
    },
    signed_timestamp: {
      type: DataTypes.STRING,
      allowNull: true
    },
    download_timestamp: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    tableName: 'delegate_signing',
    timestamps: true
  });

  (async () => {
    await Delegation.sync({alter: true});
})();
  return Delegation;
};
