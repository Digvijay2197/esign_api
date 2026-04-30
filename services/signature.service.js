const { UserSignature } = require('../db');
const logger = require('../common/logger.js');

const saveSignature = async (data) => {
    try {
        const existingCount = await UserSignature.count({
            where: { email: data.email }
        });

        if (existingCount >= 5) {
            throw new Error('You can only store up to 5 signatures. Please delete one before adding a new signature.');
        }
                // Check if signature name already exists for this email
        if (data.signature_name) {
            const existingName = await UserSignature.findOne({
                where: { 
                    email: data.email,
                    signature_name: data.signature_name 
                }
            });

            if (existingName) {
                throw new Error('A signature with this name already exists for your email. Please use a different name.');
            }
        }
        return await UserSignature.create(data);
    } catch (error) {
        logger.error(`[ERROR] WHILE STORING SIGNATURE ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

const getAllSignatures = async (data) => {
    try {
        return await UserSignature.findAll({
            where: { email: data.email }
        });
    } catch (error) {
        logger.error(`[ERROR] WHILE FETCHING SIGNATURES ---> ${JSON.stringify(error)}`);
        throw error;
    }
};

const deleteSignatureById = async (id) => {
    try {
        const deleted = await UserSignature.destroy({ where: { id } });
        return deleted;
    } catch (error) {
        logger.error(`[ERROR] WHILE DELETING SIGNATURE ---> ${JSON.stringify(error)}`);
        throw error;
    }
};

module.exports = { saveSignature, deleteSignatureById, getAllSignatures };