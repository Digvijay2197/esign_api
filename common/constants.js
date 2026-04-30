const STATUS_MESSAGES = {
    AUTHENTICATION_SUCCESS: 'Authentication success',
    AUTHENTICATION_FAILED: 'Authentication failed',
    STORE_DATA_FAILED: 'Failed to store the data',
    STORE_DATA_SUCCESS: 'Data stored Successfully',
    FETCH_DATA_FAILED: 'Failed to fetch the data',
    FETCH_DATA_SUCCESS: 'Data fetched Successfully',
    CREATE_USER_FAILED: 'Failed to create a user',
    CREATE_USER_SUCCESS: 'User created Successfully',
    SEND_MAIL_FAILED: 'Failed to send the mail',
    SEND_MAIL_SUCCESS: 'Email sent Successfully',
    UPLOAD_FILE_FAILED: 'Failed to upload the file',
    UPLOAD_FILE_SUCCESS: 'File Uploaded Successfully',
    FILE_NOT_FOUND: 'File not found',
    UPDATE_DATA_FAILED: 'Failed to update the data',
    UPDATE_DATA_SUCCESS: 'Data updated Successfully',
    RECIPIENT_NOT_FOUND: 'Recipient not found',
    DECRYPT_SUCCESS: 'Data decrypted Successfully',
    DECRYPT_FAILED: 'Failed to decrypt the data',
    DELETE_DATA_FAILED: 'Failed to delete the data',
    EXTEND_EXPIRY_DATE_FAILED: 'Failed to Extend Expiry Date',
    DELETE_DATA_SUCCESS: 'Data deleted Successfully',
    EXTEND_EXPIRY_DATE_SUCCESS:"Successfully Extended Expiry Date",
    RECIPIENT_CONTRACT_NOT_FOUND: 'Recipient/Contract is not found',
    CREATE_TAG_FAILED:"Failed to create Tag",
    CREATE_TAG_SUCCESS:"Tag created Successfully",
    FETCH_TAG_FAILED:"Failed to Fetch Tags",
    FETCH_TAG_SUCCESS:"Tag Fetched Successfully",
    CREATE_LOG_FAILED:"Failed to create Log",
    CREATE_LOG_SUCCESS:"Log Created Successfully",
    CREATED_SUCCESS: 'Ticket created Successfully',
    CREATED_FAILED: 'Ticket creation failed',
    AUTO_SAVE_SUCCESS: 'Auto Save Successfully Added',
    AUTO_SAVE_FAILED: 'Auto Save failed',
    AUTO_SAVE_DATA_FETCH_SUCCESS: 'Last in-progress auto-save fetched',
    AUTO_SAVE_DATA_FETCH_FAILED: 'Failed to fetch auto-save data',
    AUTO_SAVE_DATA_UPDATE_SUCCESS: 'Auto save data updated successfully',
    AUTO_SAVE_DATA_UPDATE_FAILED: 'Failed to update the Auto save data',
    AUTO_SAVE_DATA_FETCH_RECIPIENT: 'Failed to fetch recipient data',
    AUTO_SAVE_NOT_FOUND: 'No in-progress auto-save found',
    AUTO_SAVE_DELETE_NOT_FOUND: 'No item found to delete',
    AUTO_SAVE_DELETE_SUCCESS: 'Successfully deleted auto-save data',
    AUTO_SAVE_DELETE_FAILED: 'Failed to delete auto-save data',
    VERIFICATION_CODE_EXPIRED: 'Verification code has expired',
    VERIFICATION_CODE_MISSMATCH: 'Invalid verification code',
    VERIFICATION_SUCCESS: 'Verification Success',
    VERIFICATION_FAILED: 'Verification Failed',
    EMAIL_ALREADY_EXIST: 'Email already exists for this user',
    EMAIL_DELETED_SUCCESSFULLY: 'Email deleted Successfully',
    EMAIL_DELETED_FAILED: 'Email failed to deleted',
    FAILED_CREATE_SERVICE: 'Failed to create organization',
    VERIFICATION_CODE_UPDATED: "Verification code updated successfully",
    VERIFICATION_CODE_UPDATE_FAILED: "Failed to update verification code",
    EMAIL_NOT_FOUND: "Email not found",
    EMAIL_ACTIVATED_SUCCESSFULLY: "Email Activated Successfully",
    EMAIL_ACTIVATED_FAILED: "Email Activated Failed",
    GET_COUNTRY_DETAILS_SUCCESSFULLY: "Get country details Successfully",
    GET_COUNTRY_DETAILS_FAILED: "Failed to get country details",
    GET_STATE_DETAILS_SUCCESSFULLY: "Get State details Successfully",
    GET_STATE_DETAILS_FAILED: "Failed to get State details",
    ORGANIZATION_DETAILS_ALREADY_EXIST: "Email already exists for this organization",
    ORGANIZATION_CREATED_SUCCESSFULLY: "Organization details added",
    ORGANIZATION_CREATED_FAILED: "Organization details failed to add",
    DETAILS_NOT_FOUND: "Details not found",
    EMAIL_REPLY_TO_CONFIGURE_SUCCESS: "Email reply-to configured successfully",
    EMAIL_REPLY_TO_CONFIGURE_FAILED: "Email reply-to configured failed",
    DATA_RESTORED_SUCCESSFULLY: "Data has been restored successfully",
    RESTORING_DATA_FAILED: "Failed to restore the data",
    ACTIVITY_LOGS_CLEARED_SUCCESSFULLY: "Activity logs cleared successfully",
    CLEARING_ACTIVITY_LOGS_FAILED: "Failed to clear activity logs",
    VOID_DOCUMENT_UPLOADED: 'Void document created successfully',
    VOID_DOCUMENT_UPLOADE_FAILED: 'Failed to store the Void document',
};

const STATUS_CODES = Object.freeze({
    SUCCESS: 200,
    UNAUTHORIZED: 401,
    CREATED: 200,
    ERROR: 500,
    BAD_REQUEST: 400,
    NOT_FOUND:404,
    NOT_ACCEPTABLE: 406
});

const ESIGN_STATUS = Object.freeze({
        SIGNED: 'signed',
        REVIEWED: 'reviewed',
        ACTIVE: 'active',
        INPROGRESS: 'inprogress',
        COMPLETED: 'completed',
        EXPIRED: 'expired',
        EXPIRINGSOON: 'expiringsoon',
        DRAFT: 'draft',
        SUBMITTED: 'submitted',
        UNDER_REVIEW: 'under_review',
        HOLD: 'hold',
        INACTIVE: 'inactive',
        VOIDED: 'voided'
});

const CONSTANT_MESSAGES = {
    SUBMISSION_FORM_REVIEW_MESSAGE: '{{RECIPIENT_EMAIL}} has submitted the form. Do you want to review the submission?',
    FORM_SUBMISSION_MESSAGE: '{{RECIPIENT_EMAIL}} has submitted the form'
};

const DEFAULT_THUMBNAIL = 'https://cdn12.waymore.io/s/gp3Qtb5ERA35G4w/download';

const EMAIL_HTML_TEMPLATE = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><style>body{font-family:Arial,sans-serif;line-height:1.6;color:#333;}
                                    .container{max-width:600px;margin:0 auto;padding:20px;background-color:#f4f4f4;border-radius:5px;}.header{background-color:#007BFF;color:#fff;padding:10px;border-radius:5px 5px 0 0;text-align:center;}.content{padding:20px;background-color:#fff;border-radius:0 0 5px 5px;}
                                    .footer{margin-top:20px;font-size:12px;color:#888;text-align:center;}.body-footer{padding:10px;text-align:center;}.button{display:inline-block;padding:8px 16px;margin:5px;color:white !important;text-decoration:none;border-radius:5px;background-color:#007BFF;font-size:12px;}</style></head><body>
                                    <div class="container"><div class="header"><h1>{{EMAIL_HEADER}}</h1></div><div class="content"><p>{{EMAIL_BODY}}</p><div class="body-footer">{{FOOTER_BUTTONS}}</div></div><div class="footer"><p>This is an auto generated email. Please do not reply directly to this message as the inbox is not monitored.</p></div></div></body></html>`;

module.exports = { STATUS_CODES, STATUS_MESSAGES, ESIGN_STATUS, DEFAULT_THUMBNAIL, EMAIL_HTML_TEMPLATE, CONSTANT_MESSAGES };
