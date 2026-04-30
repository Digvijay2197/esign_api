
module.exports = (sequelize, DataTypes) => {

    const user = sequelize.define('template_audit_logs', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        },
      response: {
        type: DataTypes.JSON,
        defaultValue: null
      },
      status: {
        type: DataTypes.STRING,
        defaultValue: null
      }
    })
  
     return user;
  };