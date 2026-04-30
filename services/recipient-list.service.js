const { RecipientList, Recipient, Contract, Field } = require('../db');
const { Op } = require('sequelize');
const logger = require('../common/logger.js');

const storeRecipientList = async (recipients) => {
    try {
        const results = [];

        for (const recipient of recipients) {
            const existing = await RecipientList.findOne({ where: { email: recipient.email, user_id: recipient.user_id, is_delete: false } });

            if (existing) {
                if (recipient.insert_type === 'manual') {
                    results.push({ email: recipient.email, status: 'skipped', reason: 'email already exists with manual insert type' });
                } else if (recipient.insert_type === 'automatic') {
                    await RecipientList.update(
                        { user_id: recipient.user_id, first_name: recipient.first_name, last_name: recipient.last_name, phone: recipient.phone, insert_type: recipient.insert_type, image: recipient.image, color: recipient.color },
                        { where: { email: recipient.email, user_id: recipient.user_id } }
                    );
                    results.push({ email: recipient.email, status: 'updated' });
                }
            } else {
                const created = await RecipientList.create(recipient);
                results.push({ email: recipient.email, status: 'created', data: created });
            }
        }

        return results;
    } catch (error) {
        logger.error(`[ERROR] WHILE STORING RECIPIENT LIST ---> ${JSON.stringify(error)}`);
        throw error;
    }
};

const addRecipient = async (recipient) => {
    try {
        const existing = await RecipientList.findOne({ where: { email: recipient.email, user_id: recipient.user_id, is_delete: false } });

        if (existing) {
            if (recipient.insert_type === 'manual') {
                const error = new Error('Recipient with this email already exists');
                error.statusCode = 409;
                throw error;
            }
            await RecipientList.update(
                { first_name: recipient.first_name, last_name: recipient.last_name, phone: recipient.phone, insert_type: recipient.insert_type },
                { where: { email: recipient.email, user_id: recipient.user_id } }
            );
            return await RecipientList.findOne({ where: { email: recipient.email, user_id: recipient.user_id } });
        }

        return await RecipientList.create(recipient);
    } catch (error) {
        logger.error(`[ERROR] WHILE ADDING RECIPIENT ---> ${JSON.stringify(error)}`);
        throw error;
    }
};

const getAllRecipientList = async (user_id, searchText) => {
    try {
        const where = { user_id, is_delete: false };
        if (searchText) {
            where[Op.or] = [
                { first_name: { [Op.like]: `%${searchText}%` } },
                { last_name: { [Op.like]: `%${searchText}%` } },
                { email: { [Op.like]: `%${searchText}%` } },
                { phone: { [Op.like]: `%${searchText}%` } },
            ];
        }
        return await RecipientList.findAll({ where, order: [['updatedAt', 'DESC']] });
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING ALL RECIPIENT LIST ---> ${JSON.stringify(error)}`);
        throw error;
    }
};

const getBasicRecipientList = async (user_id, filters = {}) => {
    try {
        const where = { user_id, is_delete: false };

        if (filters.first_name) where.first_name = { [Op.like]: `%${filters.first_name}%` };
        if (filters.last_name) where.last_name = { [Op.like]: `%${filters.last_name}%` };
        if (filters.email) where.email = { [Op.like]: `%${filters.email}%` };
        if (filters.phone) where.phone = { [Op.like]: `%${filters.phone}%` };

        return await RecipientList.findAll({
            where,
            attributes: ['first_name', 'last_name', 'email', 'phone'],
            order: [['updatedAt', 'DESC']],
        });
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING BASIC RECIPIENT LIST ---> ${JSON.stringify(error)}`);
        throw error;
    }
};

const updateRecipientList = async (id, user_id, updateData) => {
    try {
        const [updatedCount] = await RecipientList.update(updateData, { where: { id, user_id, is_delete: false } });
        return updatedCount;
    } catch (error) {
        logger.error(`[ERROR] WHILE UPDATING RECIPIENT LIST ---> ${JSON.stringify(error)}`);
        throw error;
    }
};

const deleteRecipientList = async (id, user_id) => {
    try {
        const [updatedCount] = await RecipientList.update({ is_delete: true }, { where: { id, user_id, is_delete: false } });
        return updatedCount;
    } catch (error) {
        logger.error(`[ERROR] WHILE DELETING RECIPIENT LIST ---> ${JSON.stringify(error)}`);
        throw error;
    }
};

const getContactHistory = async (user_id, email, page, limit) => {
    try {
        const offset = (page - 1) * limit;

        const { count, rows } = await Recipient.findAndCountAll({
            include: [
                {
                    model: Field,
                    as: 'fields',
                    where: { field_name: 'email', field_value: email },
                    required: true,
                    attributes: [],
                },
                {
                    model: Contract,
                    where: { user_id, is_deleted: false },
                    required: true,
                    attributes: ['id', 'file_name', 'status', 'createdAt'],
                },
            ],
            attributes: ['id', 'status', 'contract_id'],
            limit,
            offset,
            subQuery: false,
            order: [[Contract, 'createdAt', 'DESC']],
        });

        return {
            total: count,
            page,
            limit,
            totalPages: Math.ceil(count / limit),
            data: rows.map((r) => ({
                contract_id: r.contract_id,
                recipient_status: r.status,
                file_name: r.contract?.file_name || null,
                contract_status: r.contract?.status || null,
                createdAt: r.contract?.createdAt || null,
            })),
        };
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING CONTACT HISTORY ---> ${JSON.stringify(error)}`);
        throw error;
    }
};

module.exports = {
    storeRecipientList,
    addRecipient,
    getAllRecipientList,
    getBasicRecipientList,
    updateRecipientList,
    deleteRecipientList,
    getContactHistory,
};
