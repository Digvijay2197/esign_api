module.exports = (sequelize, DataTypes) => {
    const recipientLocationDetails = sequelize.define('recipient_location_details', {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },
      recipient_id: {
        type: DataTypes.STRING,
        primaryKey: true
      },
      contract_id: {
        type: DataTypes.STRING,
        allowNull: true
      },
      latitude: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: false
      },
      longitude: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: false
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      },
      location_details :{
        type: DataTypes.JSON,
        allowNull: true
      }
    }, {
      timestamps: false,
      tableName: 'recipient_location_details',
      underscored: true
    });

    return recipientLocationDetails;
  };