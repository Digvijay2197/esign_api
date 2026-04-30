module.exports = (sequelize, DataTypes) => {
  const ContractAutoSave = sequelize.define('contract_autosave', {
      id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
      },
      recipient_id: {
          type: DataTypes.JSON,
          allowNull: false,
      },
      user_id: {
          type: DataTypes.STRING,
          allowNull: false
      },
      widget_details: {
          type: DataTypes.JSON,
          defaultValue: null
      },
      autosave_status: {
          type: DataTypes.STRING,
          defaultValue: 'pending',
      },
      file_name: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      expires_in: {
        type: DataTypes.INTEGER,
        defaultValue: null
      },
      url: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      thumbnail_url: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      document_type: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      recipients_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0
      },
      pages: {
        type: DataTypes.INTEGER,
        defaultValue: 0
      },
      email_sender: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      subject: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      message: {
        type: DataTypes.TEXT,
        defaultValue: null
      },
      location: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
      },
      share_contract: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
      },
      mid_recipients_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0
      },
      Self_Signer: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
      },
      flow: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      tags:{
        type: DataTypes.JSON,
        defaultValue: null
      },
      signing_order: {
        type: DataTypes.BOOLEAN,
        defaultValue: 0
      },
      sms_sender: {
        type: DataTypes.STRING,
        defaultValue: null
      },
      sms_message: {
        type: DataTypes.TEXT,
        defaultValue: null
      },
  },
  {
      timestamps: true,
      underscored: true,
  });

  return ContractAutoSave;
};
