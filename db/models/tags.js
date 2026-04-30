module.exports = (sequelize, DataTypes) => {
  const tags = sequelize.define(
    "tags",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      mt_id: {
        type: DataTypes.STRING,
        defaultValue: null,
      },
      field_value: {
        type: DataTypes.STRING,
        defaultValue: null,
      },
      bg_hex: {
        type: DataTypes.STRING,
        defaultValue: null,
      },
      text_hex: {
        type: DataTypes.STRING,
        defaultValue: null,
      },
    },
    {
      timestamps: true,
      underscored: true,
    }
  );

  return tags;
};
