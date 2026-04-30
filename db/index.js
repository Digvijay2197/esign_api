const { Sequelize, DataTypes}  = require("sequelize");
const logger = require('../common/logger.js');
const db = {};

const sequelize = new Sequelize(process.env.DATABASE, process.env.USER_NAME, process.env.PASSWORD, {
    host: process.env.HOST,
    dialect: "mysql"
});

sequelize.authenticate().then(() => logger.info(`DATABASE CONNECTED SUCCESSFULLY`))
    .catch(error => logger.error(`[ERROR] WHILE CONNECTING DATABASE ---> ${JSON.stringify(error)}`));

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Model Initiate
db.RecipientList = require('./models/recipient-list.js')(sequelize, DataTypes);
db.DocumentHistory = require('./models/document-history.js')(sequelize, DataTypes);
db.DocumentSharedView = require('./models/document-shared-view.js')(sequelize, DataTypes);
db.Recipient = require('./models/recipient')(sequelize, DataTypes);
db.Contract = require('./models/contract')(sequelize, DataTypes);
db.Field = require('./models/field')(sequelize, DataTypes);
db.CustomField = require('./models/custom-field')(sequelize, DataTypes);
db.User = require('./models/user.js')(sequelize, DataTypes);
db.TemplateAuditLogs = require('./models/template-audit-logs.js')(sequelize, DataTypes);
db.RecipientLocation = require('./models/location.js')(sequelize, DataTypes);
db.UserSignature = require('./models/userSignatures.js')(sequelize, DataTypes);
db.ContractAutoSave = require('./models/contract-autosave.js')(sequelize, DataTypes);
db.ContractAuditLogs = require('./models/contract-audit-logs.js')(sequelize, DataTypes);
db.ContractActivityLog = require('./models/contract-activity-log.js')(sequelize, DataTypes);
db.OrganizationEmails = require('./models/organization-email.js')(sequelize, DataTypes);
db.OrganizationDetails = require('./models/organization-details.js')(sequelize, DataTypes);
db.VoidedDocuments = require('./models/voided_documents.js')(sequelize, DataTypes);
db.Tags = require('./models/tags.js')(sequelize,DataTypes);
db.Logs = require('./models/logs.js')(sequelize, DataTypes);
db.Actions = require('./models/actions.js')(sequelize, DataTypes);
db.SkipSigning = require('./models/skip-signing.js')(sequelize, DataTypes);
db.Delegation = require('./models/delegation.js')(sequelize, DataTypes);
db.ExtendExpiry = require('./models/expiry-extension-request.js')(sequelize, DataTypes);
db.Trash = require('./models/trash.js')(sequelize, DataTypes);
db.DeletedContract = require('./models/deleted-contracts.js')(sequelize, DataTypes);
db.CompletedDocument = require('./models/completed-document.js')(sequelize, DataTypes);
db.UserNotificationSettings = require('./models/user-notification-settings.js')(sequelize, DataTypes);

db.Recipient.hasMany(db.Field, {
    foreignKey: 'recipient_id',
    as: 'fields',
    onDelete: 'CASCADE',
    hooks: true
})

db.Trash.belongsTo(db.Contract, {
    foreignKey: 'contract_id'
})

db.ExtendExpiry.belongsTo(db.Recipient, {
    foreignKey: 'recipient_id'
})

db.Actions.belongsTo(db.Recipient, {
    foreignKey: 'recipient_id',
    onDelete: 'CASCADE'
})

db.SkipSigning.belongsTo(db.Recipient, {
    foreignKey: 'recipient_id'
})

db.Delegation.belongsTo(db.Recipient, {
    foreignKey: 'recipient_id'
})

db.Field.belongsTo(db.Recipient, {
    foreignKey: 'recipient_id',
    onDelete: 'CASCADE'
});

db.Recipient.belongsTo(db.Contract, {
    foreignKey: 'contract_id'
});

db.OrganizationEmails.hasOne(db.OrganizationDetails, {
  foreignKey: 'organization_email',
  sourceKey: 'email',
  onDelete: 'CASCADE',
  hooks: true,
  as: 'details'
});

db.OrganizationDetails.belongsTo(db.OrganizationEmails, {
  foreignKey: 'organization_email',
  targetKey: 'email',
  as: 'emailReference'
});

(async () => {
    await sequelize.sync();
})();


module.exports = db;

