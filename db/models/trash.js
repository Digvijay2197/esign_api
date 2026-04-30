module.exports = (sequelize, DataTypes) => {

  const Trash = sequelize.define('trash', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    contract_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    document_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    folder_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    owner: {
      type: DataTypes.STRING,
      allowNull: false
    },
    recipients: {
      type: DataTypes.JSON,
      defaultValue: []
    }, 
    template_used: {
      type: DataTypes.STRING,
      allowNull: false
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    tableName: 'trash',
    timestamps: true,
  });

  return Trash;
};
