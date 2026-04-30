const { STATUS_MESSAGES } = require("../common/constants");
const logger = require("../common/logger");
const { OrganizationEmails } = require("../db");

const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
const getCodeExpires = ()=> {
  return new Date(Date.now() + 10 * 60 * 1000);
} 


const addService = async (serviceDetails) => {
  try{
    const verificationCode = generateVerificationCode();
    const codeExpiresAt = getCodeExpires();
    const checkExistingEmail = await OrganizationEmails.findOne({
      where: {
        email: serviceDetails.email,
        user_id: serviceDetails.userId
      }
    });
    if(checkExistingEmail){
      throw new Error(STATUS_MESSAGES.EMAIL_ALREADY_EXIST);
    }

    const createdEmail = await OrganizationEmails.create({
      email: serviceDetails.email,
      user_id: serviceDetails.userId,
      status: serviceDetails?.status ?? 'pending',
      from_name: serviceDetails?.fromName ?? '',
      code_expires_at: codeExpiresAt,
      verification_code: verificationCode,
    });
     if (!createdEmail) {
      throw new Error(STATUS_MESSAGES.FAILED_CREATE_SERVICE);
    }
    return createdEmail;
  } catch (error) {
    logger.error(`[ERROR] WHILE ADD THE ORGANIZATION EMAIL ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

const getAllServices = async (userId) => {
  try {
    const emails = await OrganizationEmails.findAll({
      where: { user_id: userId },
      attributes: ['id', 'email', 'status', 'is_active', 'verified_at', 'activated_at', 'created_at', 'from_name', 'allow_reply', 'reply_to'],
      order: [['created_at', 'DESC']]
    });
    return emails;
  } catch (error) {
    logger.error(`[ERROR] WHILE FETCH THE ORGANIZATION EMAIL ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

const verifyOrgEmail = async({userId, email, verificationCode})=>{
  try{
    const userEmail = await OrganizationEmails.findOne({
      where: {
        email,
        user_id: userId,
        status: 'pending'
      }
    });
    // Check if codes match
    if (userEmail.verification_code !== verificationCode) {
      throw new Error(STATUS_MESSAGES.VERIFICATION_CODE_MISSMATCH);
    }

    if (new Date() > userEmail.code_expires_at) {
      throw new Error(STATUS_MESSAGES.VERIFICATION_CODE_EXPIRED);
    }

    await userEmail.update({
      status: 'verified',
      verified_at: new Date(),
      verification_code: null,
      code_expires_at: null
    });

    return {
      data : { id: userEmail.id, email: userEmail.email, status: userEmail.status }
    }
  }catch(error){
    logger.error(`[ERROR] ON WHILE VERIFY THE EMAIL, ${JSON.stringify(error)}`)
    throw error;
  }
}

const deleteOrgEmail = async (userId, email) => {
  try {
    const deletedCount = await OrganizationEmails.destroy({
      where: { 
        user_id: userId,
        email: email 
      }
    });

    if (deletedCount === 0) {
      throw new Error(STATUS_MESSAGES.EMAIL_NOT_FOUND);
    }

    return { success: true, message: STATUS_MESSAGES.EMAIL_DELETED_SUCCESSFULLY };
  } catch (error) {
    logger.error(`[ERROR] WHILE DELETING ORGANIZATION EMAIL ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

const updateVerificationCode = async (userId, email) => {
  try {
    const verificationCode = generateVerificationCode();
    const codeExpiresAt = getCodeExpires();
    
    const userEmail = await OrganizationEmails.findOne({
      where: {
        email,
        user_id: userId,
        status: 'pending'
      }
    });

    if (!userEmail) {
      throw new Error(STATUS_MESSAGES.EMAIL_NOT_FOUND);
    }

    const updatedEmail = await userEmail.update({
      verification_code: verificationCode,
      code_expires_at: codeExpiresAt
    });

    return {
      email: updatedEmail.email,
      verificationCode: updatedEmail.verification_code,
      codeExpiresAt: updatedEmail.code_expires_at
    };
  } catch (error) {
    logger.error(`[ERROR] WHILE UPDATING VERIFICATION CODE ---> ${JSON.stringify(error)}`);
    throw error;
  }
};

const activateOrgEmail = async({ userId, email }) => {
  try{
    const targetEmail = await OrganizationEmails.findOne({
      where: {
        email,
        user_id: userId,
        status: 'verified'
      }
    });

    if (!targetEmail) throw new Error(STATUS_MESSAGES.EMAIL_NOT_FOUND);

    await OrganizationEmails.sequelize.transaction(async (t) => {
      // Deactivate all emails
      await OrganizationEmails.update(
        { is_active: false },
        { where: { user_id: userId }, transaction: t }
      );

      // Activate the selected email
      await OrganizationEmails.update(
        {
          is_active: true,
          activated_at: new Date()
        },
        {
          where: { email, user_id: userId },
          transaction: t
        }
      );
    });
    const updatedEmail = await OrganizationEmails.findOne({
      where: { email, user_id: userId }
    });
    return { data: { email: updatedEmail.email, from_name: updatedEmail.from_name, is_active: updatedEmail.is_active, allow_reply: updatedEmail.allow_reply, reply_to: updatedEmail.reply_to }};
  } catch(error){
    logger.error(`[ERROR] WHILE ACTIVATING EMAIL ---> ${JSON.stringify(error)}`);
    throw error;
  }
}

const configEmailReplyToToggle = async({ userId, email, allow_reply, reply_to }) => {
  try{
    const targetEmail = await OrganizationEmails.findOne({
      where: {
        email,
        user_id: userId,
        status: 'verified'
      }
    });

    if (!targetEmail) throw new Error(STATUS_MESSAGES.EMAIL_NOT_FOUND);

    const updateData = { allow_reply };
    if (reply_to !== undefined) {
      updateData.reply_to = reply_to; // Will update reply_to field
    }

    await OrganizationEmails.update(updateData, {
        where: {
          email,
          user_id: userId
        }
      });

    const updatedEmail = await OrganizationEmails.findOne({
      where: { email, user_id: userId }
    });
    return {
      data: {
        email: updatedEmail.email,
        from_name: updatedEmail.from_name,
        is_active: updatedEmail.is_active,
        allow_reply: updatedEmail.allow_reply,
        reply_to: updatedEmail.reply_to
      }
    };
  } catch(error){
    logger.error(`[ERROR] WHILE CONFIG EMAIL REPLY TO ---> ${JSON.stringify(error)}`);
    throw error;
  }
}

const updateReplyTo = async({userId, email, reply_to}) => {
  try{
      const targetEmail = await OrganizationEmails.findOne({
        where: {
          email,
          user_id: userId,
          status: 'verified'
        }
      });

      if (!targetEmail) throw new Error(STATUS_MESSAGES.EMAIL_NOT_FOUND);

      await OrganizationEmails.update(
        { reply_to },
        { where: { user_id: userId, email } }
      );

      const updatedEmail = await OrganizationEmails.findOne({
        where: { email, user_id: userId }
      });
      return {
        data: {
          email: updatedEmail.email,
          from_name: updatedEmail.from_name,
          is_active: updatedEmail.is_active,
          allow_reply: updatedEmail.allow_reply,
          reply_to: updatedEmail.reply_to
        }
      };
  }catch(error){
    logger.error(`[ERROR] WHILE UPDATE EMAIL REPLY TO ---> ${JSON.stringify(error)}`);
    throw error;
  }
}

const deleteReplyTo = async({userId, email}) => {
  try{
      const deletedCount = await OrganizationEmails.update(
          { reply_to: null, allow_reply: true },
          { where: { user_id: userId, email } }
        );
        if (deletedCount === 0) {
          throw new Error(STATUS_MESSAGES.EMAIL_NOT_FOUND);
        }
        return { success: true, message: STATUS_MESSAGES.EMAIL_DELETED_SUCCESSFULLY };
      }catch(error){
        logger.error(`[ERROR] WHILE UPDATE EMAIL REPLY TO ---> ${JSON.stringify(error)}`);
        throw error;
      }
}

module.exports = {
  addService,
  getAllServices,
  verifyOrgEmail,
  deleteOrgEmail,
  updateVerificationCode,
  activateOrgEmail,
  configEmailReplyToToggle,
  updateReplyTo,
  deleteReplyTo,
};
