
module.exports = (sequelize, DataTypes) => {

    const customField = sequelize.define('custom_fields', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      name: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      tag: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      type: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      field: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      data_type: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      icon_source: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      label: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      tooltip: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      family: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      color: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      size: {
        type: DataTypes.INTEGER,
        defaultValue: null
      },
      is_required: {
        type: DataTypes.BOOLEAN,
        defaultValue: 0
      },
      is_read_only: {
        type: DataTypes.BOOLEAN,
        defaultValue: 0
      },
      is_hidden: {
        type: DataTypes.BOOLEAN,
        defaultValue: 0
      },
      precompleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: 0
      },
      is_bold: {
        type: DataTypes.BOOLEAN,
        defaultValue: 0
      },
      is_underline: {
        type: DataTypes.BOOLEAN,
        defaultValue: 0
      },
      is_italic: {
        type: DataTypes.BOOLEAN,
        defaultValue: 0
      },
      spacing: {
        type: DataTypes.INTEGER,
        defaultValue: null
      },
      is_deleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: 0
      },
      horizontal: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      vertical: {
        type: DataTypes.STRING,
        defaultValue: null
      }
    })
  
     return customField;
  };