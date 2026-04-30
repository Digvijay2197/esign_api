
module.exports = (sequelize, DataTypes) => {

  const contract = sequelize.define('contracts', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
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
    user_id: {
      type: DataTypes.STRING,
      defaultValue: null
    },
    thumbnail_url: {
      type: DataTypes.STRING,
      defaultValue: null
    },
    widget_details: {
      type: DataTypes.JSON,
      defaultValue: null
    },
    status: {
      type: DataTypes.STRING,
      defaultValue: 'inactive'
    },
    document_type: {
      type: DataTypes.STRING,
      defaultValue: null
    },
    signed_recipients_id: {
      type: DataTypes.JSON,
      defaultValue: []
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
    sms_sender: {
      type: DataTypes.STRING,
      defaultValue: null
    },
    sms_message: {
      type: DataTypes.TEXT,
      defaultValue: null
    },
    message: {
      type: DataTypes.TEXT,
      defaultValue: null
    },
    is_deleted: {
      type: DataTypes.BOOLEAN,
      defaultValue: 0
    },
    share_location: {
      type: DataTypes.BOOLEAN,
      defaultValue: 1
    },
    location: {
      type: DataTypes.BOOLEAN,
      defaultValue: 1
    },
    share_contract: {
      type: DataTypes.BOOLEAN,
      defaultValue: 0
    },
    submitted_mid_recipients_id: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    mid_recipients_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    review_mid_recipients: {
      type: DataTypes.BOOLEAN,
      defaultValue: 0
    },
    signing_order: {
      type: DataTypes.BOOLEAN,
      defaultValue: 0
    },
    tags:{
      type: DataTypes.JSON,
      defaultValue: null
    },
    organization_email:{
      type : DataTypes.STRING,
      defaultValue: null
    },
    deletedAt:{
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: null
    },
    deleter_id:{
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null
    },
    deleter_name:{
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null
    },
    deleter_ip:{
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null
    },
    is_visible:{
      type: DataTypes.BOOLEAN,
      defaultValue: 1
    },
  })

   return contract;
};