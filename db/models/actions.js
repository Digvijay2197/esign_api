module.exports = (sequelize, DataTypes) => {

  const Action = sequelize.define('actions', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    recipient_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    delegation_signing: {
      type: DataTypes.BOOLEAN,
      defaultValue: 0
    },
    skip_signing: {
      type: DataTypes.BOOLEAN,
      defaultValue: 0
    },
    extension_request: {
      type: DataTypes.BOOLEAN,
      defaultValue: 0
    },
    print_document: {
      type: DataTypes.BOOLEAN,
      defaultValue: 0
    },
    ip: {
      type: DataTypes.STRING,
      allowNull: false,
    }
  }, {
    tableName: 'actions',
    timestamps: true,
  });

  return Action;
};
