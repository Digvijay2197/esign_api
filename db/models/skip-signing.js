module.exports = (sequelize, DataTypes) => {
  const SkipSigning = sequelize.define('SkipSigning', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    recipient_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    reason: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    ip: {
      type: DataTypes.STRING,
      allowNull: false,
    }
  }, {
    tableName: 'skip_signing',
    timestamps: true
  });

  return SkipSigning;
};
