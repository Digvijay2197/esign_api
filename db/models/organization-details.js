module.exports = (sequelize, DataTypes) => {
  const OrganizationDetails = sequelize.define(
    "organization_details",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.STRING,
        defaultValue: null,
      },
      organization_email: {
        type: DataTypes.STRING,
        allowNull: false,
        references: {
          model: "organization_emails",
          key: "email",
        },
        onDelete: "CASCADE",
      },
      organization_name: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      street: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      city: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      country: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      state: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      time_zone: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      zip_code: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      logo_url: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      tableName: "organization_details",
      timestamps: true,
      underscored: true,
    }
  );
  return OrganizationDetails;
};
