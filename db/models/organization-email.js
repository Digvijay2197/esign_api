module.exports = (sequelize, DataTypes) => {
  const OrganizationEmails = sequelize.define(
    "organization_emails",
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
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      from_name: {
        type: DataTypes.STRING,
        allowNull: true
      },
      reply_to: {
        type: DataTypes.STRING,
        allowNull: true
      },
      status: {
        type: DataTypes.ENUM('pending', 'verified'),
        defaultValue: 'pending',
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      allow_reply: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      verification_code: {
        type: DataTypes.STRING(6),
        allowNull: true
      },
      code_expires_at: {
        type: DataTypes.DATE,
        allowNull: true
      },
      verified_at: {
        type: DataTypes.DATE,
        allowNull: true
      },
      activated_at: {
        type: DataTypes.DATE,
        allowNull: true
      },
    },{
      tableName: 'organization_emails',
      timestamps: true,
      underscored: true,
    }
  );
  return OrganizationEmails;
};
