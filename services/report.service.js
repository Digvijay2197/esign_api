const { Contract, Recipient, Field, RecipientLocation, User, ExtendExpiry } = require('../db');
const { Op } = require('sequelize');
const logger = require('../common/logger.js');

const resolveDateRange = (filterDuration, startDate, endDate) => {
  const now = new Date();
  const format = (d) => d.toISOString().split('T')[0];

  switch (filterDuration) {
    case 'last_day': {
      const yesterday = new Date(now);
      yesterday.setDate(now.getDate() - 1);
      return { st_date: format(yesterday), end_date: format(yesterday) };
    }
    case 'last_week': {
      const daysSinceMonday = (now.getDay() + 6) % 7;
      const lastMonday = new Date(now);
      lastMonday.setDate(now.getDate() - daysSinceMonday - 7);
      const lastSunday = new Date(lastMonday);
      lastSunday.setDate(lastMonday.getDate() + 6);
      return { st_date: format(lastMonday), end_date: format(lastSunday) };
    }
    case 'last_month': {
      return {
        st_date: format(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
        end_date: format(new Date(now.getFullYear(), now.getMonth(), 0)),
      };
    }
    case 'custom': {
      if (startDate && endDate) {
        return { st_date: startDate, end_date: endDate };
      }
      return null;
    }
    default:
      return null;
  }
};

const buildReportRows = async (contracts) => {
  const report = [];
  for (const contract of contracts) {
    const recipients = await Recipient.findAll({
      where: { contract_id: contract.id },
    });

    for (const recipient of recipients) {
      const fields = await Field.findAll({
        where: { recipient_id: recipient.id },
      });

      const fieldMap = fields.reduce((acc, f) => {
        acc[f.field_name] = f.field_value;
        return acc;
      }, {});

      const locations = await RecipientLocation.findAll({
        where: {
          recipient_id: recipient.id,
          contract_id: contract.id,
        },
      });

      report.push({
        contract_id: contract.id,
        contract_name: contract.file_name,
        contract_status: contract.status,
        document_type: contract.document_type,
        recipients_count: contract.recipients_count,
        contract_created_at: contract.createdAt,
        contract_updated_at: contract.updatedAt,
        expires_in: contract.expires_in,
        subject: contract.subject,
        tags: contract.tags,
        recipient_id: recipient.id,
        recipient_status: recipient.status,
        type: recipient.type,
        signing_order: recipient.signing_order,
        message: recipient.message,
        access_timestamp: recipient.access_timestamp,
        signature_timestamp: recipient.signature_timestamp,
        download_timestamp: recipient.download_timestamp,
        signed_document_url: recipient.signed_document_url,
        recipient_updated_at: recipient.updatedAt,
        name: fieldMap['name'] ?? null,
        surname: fieldMap['surname'] ?? null,
        email: fieldMap['email'] ?? null,
        phone: fieldMap['phone'] ?? null,
        locations: locations.map((loc) => ({
          latitude: loc.latitude,
          longitude: loc.longitude,
          location_details: loc.location_details,
          created_at: loc.created_at,
        })),
      });
    }
  }
  return report;
};

const buildWhereClause = (user_id, filterDuration, startDate, endDate, status) => {
  const where = { user_id, is_deleted: false };
  const dateRange = resolveDateRange(filterDuration, startDate, endDate);
  if (dateRange) {
    where.createdAt = {
      [Op.between]: [
        `${dateRange.st_date} 00:00:00`,
        `${dateRange.end_date} 23:59:59`,
      ],
    };
  }
  if (status) {
    where.status = status;
  }
  return where;
};

const getReportByUserId = async (user_id, filterDuration, startDate, endDate, status, page = 1, limit = 10) => {
  try {
    const where = buildWhereClause(user_id, filterDuration, startDate, endDate, status);

    const pageNumber = parseInt(page, 10) || 1;
    const pageSize = parseInt(limit, 10) || 10;

    const contracts = await Contract.findAll({
      where,
      order: [['createdAt', 'DESC']],
    });

    const allRows = await buildReportRows(contracts);

    const total = allRows.length;
    const offset = (pageNumber - 1) * pageSize;
    const data = allRows.slice(offset, offset + pageSize);

    return {
      data,
      pagination: {
        total,
        page: pageNumber,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  } catch (error) {
    logger.error(`[ERROR] WHILE FETCHING REPORT BY USER ID ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

const buildReportRowsAll = async (contracts) => {
  const report = [];
  for (const contract of contracts) {
    const recipients = await Recipient.findAll({
      where: { contract_id: contract.id },
    });

    for (const recipient of recipients) {
      const fields = await Field.findAll({
        where: { recipient_id: recipient.id },
      });

      const fieldMap = fields.reduce((acc, f) => {
        acc[f.field_name] = f.field_value;
        return acc;
      }, {});

      const locations = await RecipientLocation.findAll({
        where: {
          recipient_id: recipient.id,
          contract_id: contract.id,
        },
      });

      const signatureTimestamp =
        recipient.signature_timestamp ||
        (['signed', 'skipped'].includes(recipient.status) ? recipient.updatedAt : null);

      report.push({
        contract_id: contract.id,
        contract_name: contract.file_name,
        contract_status: contract.status,
        document_type: contract.document_type,
        recipients_count: contract.recipients_count,
        contract_created_at: contract.createdAt,
        contract_updated_at: contract.updatedAt,
        expires_in: contract.expires_in,
        subject: contract.subject,
        tags: contract.tags,
        recipient_id: recipient.id,
        recipient_status: recipient.status,
        type: recipient.type,
        signing_order: recipient.signing_order,
        message: recipient.message,
        access_timestamp: recipient.access_timestamp,
        signature_timestamp: signatureTimestamp,
        download_timestamp: recipient.download_timestamp,
        signed_document_url: recipient.signed_document_url,
        recipient_updated_at: recipient.updatedAt,
        name: fieldMap['name'] ?? null,
        surname: fieldMap['surname'] ?? null,
        email: fieldMap['email'] ?? null,
        phone: fieldMap['phone'] ?? null,
        locations: locations.map((loc) => ({
          latitude: loc.latitude,
          longitude: loc.longitude,
          location_details: loc.location_details,
          created_at: loc.created_at,
        })),
      });
    }
  }
  return report;
};

const getReportByUserIdAll = async (user_id, filterDuration, startDate, endDate, status) => {
  try {
    const where = buildWhereClause(user_id, filterDuration, startDate, endDate, status);
    const contracts = await Contract.findAll({
      where,
      order: [['createdAt', 'DESC']],
    });
    return await buildReportRowsAll(contracts);
  } catch (error) {
    logger.error(`[ERROR] WHILE FETCHING REPORT BY USER ID ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

const getReportDetails = async (contract_id) => {
  try {
    const contract = await Contract.findOne({
      where: { id: contract_id, is_deleted: false },
    });

    if (!contract) return null;

    const user = await User.findOne({ where: { id: contract.user_id } });
    const userFullName = user?.config?.name?.fullName ?? null;
    const userEmail = user?.config?.email ?? null;

    const recipients = await Recipient.findAll({
      where: { contract_id: contract.id },
    });

    const sortedRecipients = [...recipients].sort((a, b) => (a.signing_order ?? 0) - (b.signing_order ?? 0));

    const recipientDetails = [];
    for (let i = 0; i < sortedRecipients.length; i++) {
      const recipient = sortedRecipients[i];

      const fields = await Field.findAll({
        where: { recipient_id: recipient.id },
      });
      const fieldMap = fields.reduce((acc, f) => {
        acc[f.field_name] = f.field_value;
        return acc;
      }, {});

      let send;
      if (contract.signing_order) {
        if (i === 0) {
          send = true;
        } else {
          const prevRecipient = sortedRecipients[i - 1];
          send = ['signed', 'skipped'].includes(prevRecipient.status);
        }
      } else {
        send = true;
      }

      const signatureTimestamp =
        recipient.signature_timestamp ||
        (['signed', 'skipped'].includes(recipient.status) ? recipient.updatedAt : null);

      const viewed = ['signed', 'reviewed', 'skipped'].includes(recipient.status);
      const signed = ['signed', 'skipped'].includes(recipient.status);

      recipientDetails.push({
        recipient_id: recipient.id,
        recipient_status: recipient.status,
        type: recipient.type,
        signing_order: recipient.signing_order,
        access_timestamp: recipient.access_timestamp,
        signature_timestamp: signatureTimestamp,
        download_timestamp: recipient.download_timestamp,
        signed_document_url: recipient.signed_document_url,
        recipient_updated_at: recipient.updatedAt,
        recipient_created_at: recipient.createdAt,
        message_id: recipient.message_id,
        contract_id: recipient.contract_id,
        user_id: recipient.user_id,
        event: recipient.event,
        authentication: recipient.authentication,
        conversational_form_link: recipient.conversational_form_link,
        skip_signing: recipient.skip_signing,
        delegate_signing: recipient.delegate_signing,
        widget_details: recipient.widget_details,
        message: recipient.message,
        send,
        viewed,
        signed,
        name: fieldMap['name'] ?? null,
        surname: fieldMap['surname'] ?? null,
        email: fieldMap['email'] ?? null,
        phone: fieldMap['phone'] ?? null,
      });
    }

    return {
      contract_id: contract.id,
      contract_name: contract.file_name,
      contract_status: contract.status,
      document_type: contract.document_type,
      recipients_count: contract.recipients_count,
      contract_created_at: contract.createdAt,
      contract_updated_at: contract.updatedAt,
      expires_in: contract.expires_in,
      subject: contract.subject,
      tags: contract.tags,
      url: contract.url,
      thumbnail_url: contract.thumbnail_url,
      widget_details: contract.widget_details,
      signed_recipients_id: contract.signed_recipients_id,
      pages: contract.pages,
      email_sender: contract.email_sender,
      sms_sender: contract.sms_sender,
      sms_message: contract.sms_message,
      message: contract.message,
      is_deleted: contract.is_deleted,
      share_location: contract.share_location,
      location: contract.location,
      share_contract: contract.share_contract,
      submitted_mid_recipients_id: contract.submitted_mid_recipients_id,
      mid_recipients_count: contract.mid_recipients_count,
      review_mid_recipients: contract.review_mid_recipients,
      signing_order: contract.signing_order,
      organization_email: contract.organization_email,
      user_id: contract.user_id,
      user_full_name: userFullName,
      user_email: userEmail,
      is_visible: contract.is_visible,
      recipients: recipientDetails,
    };
  } catch (error) {
    logger.error(`[ERROR] WHILE FETCHING REPORT DETAILS ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

const checkExpiryExtensionStatus = async (contract_id) => {
  try {
    const pendingRecord = await ExtendExpiry.findOne({
      where: { contract_id, status: 'pending' },
    });
    return !pendingRecord;
  } catch (error) {
    logger.error(`[ERROR] WHILE CHECKING EXPIRY EXTENSION STATUS ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

module.exports = { getReportByUserId, getReportByUserIdAll, getReportDetails, checkExpiryExtensionStatus };
