const Joi = require('joi');
const { Contract } = require('../db');
const user = require('../db/models/user');

const configSchema = Joi.object({
    id: Joi.string().required()
})

const integrationSchema = Joi.object({
    workspace_id: Joi.string().required(),
    domain: Joi.string().required(),

})

const contractSchema = Joi.object({
    id: Joi.string().optional(),
    user_id: Joi.string().required(),
    expires_in: Joi.number().optional().allow(null),
    file_name: Joi.string().required().optional(),
    thumbnail_url: Joi.string().required(),
    url: Joi.string().required(),
    document_type: Joi.string().required(),
    status: Joi.string().optional(),
    widget_details: Joi.array().items(
        Joi.object().pattern(Joi.string(), Joi.any())
    ),
    signed_recipients_id: Joi.array().items(Joi.string()).optional(),
    recipients_count: Joi.number().optional(),
    pages: Joi.number().required(),
    email_sender: Joi.string().allow('').allow(null).optional(),
    message: Joi.string().allow('').allow(null).optional(),
    sms_message: Joi.string().allow('').allow(null).optional(),
    sms_sender: Joi.string().allow('').allow(null).optional(),
    subject: Joi.string().allow('').optional().allow(null),
    createdAt: Joi.date().optional(),
    updatedAt: Joi.date().optional(),
    is_deleted: Joi.boolean().optional(),
    share_location: Joi.boolean().optional(),
    share_contract: Joi.boolean().optional(),
    location: Joi.boolean().optional(),
    mid_recipients_count: Joi.number().optional(),
    submitted_mid_recipients_id: Joi.array().items(Joi.string()).optional(),
    review_mid_recipients: Joi.boolean().optional(),
    signing_order: Joi.boolean().optional(),
    organization_email: Joi.string().optional().allow(null),
    tags: Joi.any().allow(null),
    recipientDetails: Joi.object({
            id: Joi.string().required(),
            name: Joi.string().required(),
            email: Joi.string().email().required(),
            signedTimeStamp: Joi.date().optional().allow(null)
        })
    .optional(),
    deletedAt: Joi.date().optional().allow(null),
    deleter_id: Joi.string().optional().allow(null),
    deleter_name: Joi.string().optional().allow(null),
    deleter_ip: Joi.string().optional().allow(null),
    is_visible: Joi.boolean().optional(),
})

const recipientSchema = Joi.array().items(
    Joi.object({
        fields: Joi.object().pattern(Joi.string(), Joi.any().allow('')),
        actions: Joi.object({
            delegation_signing: Joi.boolean().required(),
            skip_signing: Joi.boolean().required(),
            extension_request: Joi.boolean().required(),
            print_document: Joi.boolean().required()
        }).optional(),
        user_id: Joi.string().required(),
        id: Joi.string().optional(),
        type: Joi.string().required(),
        authentication: Joi.string().optional(),
        signing_order: Joi.number().optional().allow(null),
        contract_id: Joi.string().optional(),
        event: Joi.object().pattern(Joi.string(), Joi.any()).optional(),
        message: Joi.string().allow('').allow(null).optional()
    })
);

const sendMailSchema = Joi.object({
    emailPayload: Joi.object({
        cdn_file_url: Joi.string().required(),
        document_name: Joi.string().required(),
        expiration: Joi.number(),
        message: Joi.string().allow(''),
        send_email: Joi.string(),
        send_sms: Joi.string(),
        sms_sender: Joi.string().allow(''),
        sms_content: Joi.string().allow(''),
        subject: Joi.string(),
        custom_email: Joi.boolean(),
        reply_access: Joi.boolean(),
        reply_to: Joi.string().optional().allow(''),
        to: Joi.array().items(
            Joi.object({
                email: Joi.string().required(),
                first_name: Joi.string().required(),
                last_name: Joi.string().allow('').optional(),
                mobile: Joi.string().allow('').optional(),
                receipient_file_link: Joi.string().required()
            })).required(),
        from: Joi.object({
            name: Joi.string().allow('').required(),
            email: Joi.string().allow('').required()
        }),
        use_dnd_template: Joi.string().required(),
        waymore_dnd_template_id: Joi.string().required(),
        waymore_user_id: Joi.string().required(),
    }).required(),
    recipients: Joi.array().items(Joi.object().pattern(Joi.string(), Joi.any())).required()
})


const idSchema = Joi.object({
    id: Joi.string().required()
})

const skipSignSchema = Joi.object({
    id: Joi.string().required(),
    reason: Joi.string().allow('').required()
})

const uploadFileSchema = Joi.object({
    userId: Joi.string().required(),
    folderName: Joi.string().optional(),
    imageUrl: Joi.string().optional()
})

const updateRecipientsAndContractSchema = Joi.object({
    recipients: Joi.array().items(Joi.any()).optional(),
    contract: contractSchema.optional()
})

const contractListSchema = Joi.object({
    userId: Joi.string().required(),
    searchText: Joi.string().allow('').required(),
    sortBy: Joi.string().allow('').required(),
    orderBy: Joi.string().allow('').required(),
    filterBy: Joi.string().required(),
    documentType: Joi.string().allow('').required(),
    status: Joi.string().allow('').required(),
    filterByName: Joi.boolean().optional(),
    filterByValue: Joi.boolean().optional(),
    filterDuration: Joi.string().allow('').optional(),
    subfilter: Joi.string().allow('').optional(),
    dateFilterType: Joi.string().allow('').optional(),
    startIndex: Joi.number().allow(null).optional(),
    limit: Joi.number().allow(null).optional()
})

const signedContractSchema = Joi.object({
    start_date: Joi.date().iso().required(),
    end_date: Joi.date().iso().required(),
})

const widgetDetailsUpdate = Joi.object({
    id: Joi.string().required(),
    widget_details: Joi.array().items(
        Joi.object().pattern(Joi.string(), Joi.any())
    ), 
}) 

const customFieldSchema = Joi.object({
    id: Joi.string().optional(),
    user_id: Joi.string().optional(),
    name: Joi.string().optional(),
    tag: Joi.string().optional(),
    type: Joi.string().optional(),
    field: Joi.string().optional(),
    data_type: Joi.string().optional(),
    icon_source: Joi.string().optional(),
    label: Joi.string().allow('').optional(),
    tooltip: Joi.string().allow('').optional(),
    family: Joi.string().optional(),
    color: Joi.string().optional(),
    size: Joi.number().optional(),
    is_required: Joi.boolean().optional(),
    is_bold: Joi.boolean().optional(),
    is_underline: Joi.boolean().optional(),
    is_italic: Joi.boolean().optional(),
    createdAt: Joi.date().optional(),
    updatedAt: Joi.date().optional(),
    spacing: Joi.number().optional(),
    is_read_only: Joi.boolean().optional(),
    precompleted: Joi.boolean().required(),
    is_deleted: Joi.boolean().optional(),
    is_hidden: Joi.boolean().optional(),
    options: Joi.array().items(
        Joi.object({
          id: Joi.number().integer().positive().required(),
          value: Joi.string().required()
        })
      ).optional(),
    vertical: Joi.string().optional(),
    horizontal: Joi.string().optional()
})

const recipientsListSchema = Joi.object({
    contract_id: Joi.string().allow('').optional(),
    status: Joi.string().allow('').optional(),
    user_id: Joi.string().allow('').optional()
})

const recipientsSchema = Joi.object({
    contract_id: Joi.string().allow('').optional()
})

const updateRecipientSchema = Joi.object({
    id: Joi.string().required(),
    message_id: Joi.number().optional(),
    contract_id: Joi.string().optional(),
    user_id: Joi.string().optional(),
    status: Joi.string().optional(),
    signed_document_url: Joi.string().optional(),
})

const deleteRecipientsSchema = Joi.array().items(Joi.string());

const updateAutomationContract = Joi.object({
    contractIds: Joi.array().items(Joi.string()).required()
})

const saveTemplateSchema = Joi.object({
    user_id: Joi.string().required(),
    url: Joi.string().required(),
})

const getCustomerSchema = Joi.object({
    email: Joi.string().required()
})

const getContractSchema = Joi.object({
    contractId : Joi.string().required()
})

const dispatchViaEmailSchema = Joi.array().items(Joi.object({
        type: Joi.string().required(),
        subject: Joi.string().optional().allow(''),
        reply_access: Joi.boolean(),
        to: Joi.string().required(),
        html: Joi.string().optional().allow(''),
        from: {
            email: Joi.string().required(),
        },
        reply_to: Joi.string().optional().allow('')
    }))

    const conversationalFormStatusSchema = Joi.object({
        recipientId: Joi.string().required()
    })

    const conversationalFormResponseSchema = Joi.object({
        recipientId: Joi.string().required(),
        formResponse:  Joi.array().items(Joi.object({
            name: Joi.string().required(),
            isMask: Joi.boolean().optional(),
            value: Joi.string().optional().allow('')
        }))
    })
    
    const deleteIdsSchema = Joi.object({
        ids: Joi.array().items(Joi.string().required()).min(1).required()
    })
    
    const addSignatureSchema = Joi.object({
        email: Joi.string().email().required(),
        signature_name: Joi.string().optional().allow(''),
        type: Joi.string().valid('draw', 'upload', 'type').optional(),
        signature_url: Joi.string().uri().required(),
    });

    const getSignatureSchema = Joi.object({
        email: Joi.string().email().required()
    })

    const extendExpirySchema = Joi.object({
        contractId : Joi.string().required(),
        expiryIn: Joi.string().required()
    })

    
    const autoSaveTemplateSchema = Joi.object({
        id: Joi.string().uuid().required(),
        user_id: Joi.string().required(),
    }).unknown(true);
    
    const getOrganizationDetailsSchema = Joi.object({
        organizationEmail: Joi.string().required(),
        userId: Joi.string().required(),
    });
    
    const createOrUpdateOrganizationDetailsSchema = Joi.object({
        user_id: Joi.string().required(),
        organization_email: Joi.string().required(),
        organization_name: Joi.string().optional().allow(''),
        street: Joi.string().optional().allow(''),
        country: Joi.string().optional().allow(''),
        city: Joi.string().optional().allow(''),
        state: Joi.string().optional().allow(''),
        time_zone: Joi.string().optional().allow(''),
        zip_code: Joi.string().optional().allow(''),
        logo_url: Joi.string().optional().allow(''),
    });

    const addOrganizationEmailSchema = Joi.object({
        email: Joi.string().required(),
        fromName: Joi.string().required(),
        status: Joi.string().optional(),
        userId: Joi.string().required(),
    })

    const verifyOrganizationEmailSchema = Joi.object({
        email: Joi.string().required(),
        verificationCode: Joi.string().required(),
        userId: Joi.string().required(),
    })

    const OrganizationEmailSchema = Joi.object({
        email: Joi.string().required(),
    })

    const activeOrganizationEmailSchema = Joi.object({
        email: Joi.string().required(),
        userId: Joi.string().required(),
    })
    
    const deleteEmailReplyToSchema = Joi.object({
        email: Joi.string().required(),
        userId: Joi.string().required(),
    })
    
    const emailReplyToSchema = Joi.object({
        email: Joi.string().required(),
        userId: Joi.string().required(),
        allow_reply: Joi.boolean(),
        reply_to: Joi.string().email().optional().allow('')
    })

    const updateEmailReplyToSchema = Joi.object({
        email: Joi.string().required(),
        userId: Joi.string().required(),
        reply_to: Joi.string().required()
    })

    const tagSchema = Joi.object({
      fieldValue: Joi.string().required(),
      bgHex: Joi.string()
        .pattern(/^#([0-9A-Fa-f]{6})$/)
        .required(),
      textHex: Joi.string()
        .pattern(/^#([0-9A-Fa-f]{6})$/)
        .required(),
    });

    const addTagSchema = Joi.object({
      tags: Joi.alternatives()
        .try(tagSchema, Joi.array().items(tagSchema).min(1))
        .required(),
    });
    const contractFilterList = Joi.object({
    userId: Joi.string().required(),
    searchText: Joi.string().allow('').optional(),
    filterBy: Joi.string().required(),
    status: Joi.string().optional(),
    });

    const addLogSchema = Joi.object({
        contract_id: Joi.string().uuid().required(),
        recipient_id: Joi.string().uuid().required(),
        url: Joi.string().optional(),
        message: Joi.string().required()
    });

    const delegateSchema = Joi.object({
        name: Joi.string().required(),
        id: Joi.string().uuid().required(),
        email: Joi.string().email().required(),
        reason: Joi.string().required(),
    });

    const delegateUpdateSchema = Joi.object({
        id: Joi.string().uuid().required(),
        status: Joi.string().required(),
    })

    const expiryExtendSchema = Joi.object({
        contract_id: Joi.string().uuid().required(),
        recipient_id: Joi.string().uuid().required(),
        old_expiry: Joi.date().iso().required(),
        new_expiry: Joi.date().iso().required(),
        reason: Joi.string().required(),
        status: Joi.string().required(),

    });

    const expiryExtendUpdateSchema = Joi.object({
        id: Joi.string().uuid().required(),
        status: Joi.string().required(),
        user_accepted_expiry: Joi.date().iso().optional(),
    });

    const signingOrderContractsSchema = Joi.object({
        start_date: Joi.string().required(),
        end_date: Joi.string().required(),
        status: Joi.string().required(),
    });

    const VoidDetails = Joi.object({
        document_id: Joi.string().required(),
        document_name: Joi.string().optional(),
        void_reason: Joi.string().required(),
        previous_status: Joi.string().optional(),
        affected_recipients: Joi.any().optional()
    });

    const GerContract = Joi.object({
        contractId: Joi.string().required()
    });

    const viewerDetailsSchema = Joi.object({
        contract_id: Joi.string().required(),
        resipient_id: Joi.string().required(),
        viewer_email: Joi.string().email().required(),
        viewer_name: Joi.string().required(),
    });

    const documentSharedViewSchema = Joi.object({
        id: Joi.string().uuid().optional(),
        contract_id: Joi.string().required(),
        contract_name: Joi.string().optional().allow(null),
        user_id: Joi.string().optional().allow(null),
        recipient_id: Joi.string().uuid().optional().allow(null),
        recipient_email: Joi.string().optional().allow(null),
        viewer_emails: Joi.any().optional().allow(null),
        url: Joi.string().optional().allow(null),
        status: Joi.string().optional(),
        Timestamp: Joi.date().optional(),
        view_status: Joi.string().optional().allow(null),
        WidgetDetails: Joi.any().optional().allow(null),
    });

    const  documentHistorySchema = Joi.object({
        contract_id: Joi.string().uuid().required(),
        performed_by: Joi.string().optional(),
        event_title: Joi.string().optional(),
        event_message: Joi.string().optional(),
        timestamp: Joi.date().optional(),
        event_id: Joi.string().optional(),
        contract_status: Joi.string().optional(),
        user_id: Joi.string().optional().allow(null||""),
        longitude: Joi.number().optional().allow(null||""),
        latitude: Joi.number().optional().allow(null||""),
        email: Joi.string().optional().allow(null||""),
        timestamp: Joi.string().optional().allow(null||""),
        signed_document_url: Joi.string().optional().allow(null||""),
        reason: Joi.string().optional().allow(null || ''),
    }); 

    const recipientListUpdateSchema = Joi.object({
        first_name: Joi.string().optional(),
        last_name: Joi.string().optional(),
        email: Joi.string().email().optional(),
        phone: Joi.string().optional().allow('', null),
        image: Joi.string().optional().allow('', null),
        color: Joi.string().optional().allow('', null),
        insert_type: Joi.string().valid('manual', 'automatic').optional(),
    });

    const recipientListStoreSchema = Joi.array().items(
        Joi.object({
            first_name: Joi.string().required(),
            last_name: Joi.string().required(),
            email: Joi.string().required(),
            phone: Joi.string().optional().allow('', null),
            insert_type: Joi.string().valid('manual', 'automatic').required(),
            image: Joi.string().optional().allow('', null),
            is_delete: Joi.boolean().optional(),
            color: Joi.string().optional().allow('', null),
        })
    ).min(1).required();

    const recipientListAddSchema = Joi.object({
        first_name: Joi.string().required(),
        last_name: Joi.string().required(),
        email: Joi.string().email().required(),
        phone: Joi.string().optional().allow('', null),
        insert_type: Joi.string().valid('manual', 'automatic').required(),
    });

module.exports = {
  configSchema,
  contractSchema,
  idSchema,
  recipientSchema,
  deleteRecipientsSchema,
  sendMailSchema,
  uploadFileSchema,
  updateRecipientSchema,
  contractListSchema,
  customFieldSchema,
  recipientsListSchema,
  updateAutomationContract,
  getCustomerSchema,
  saveTemplateSchema,
  updateRecipientsAndContractSchema,
  dispatchViaEmailSchema,
  conversationalFormStatusSchema,
  conversationalFormResponseSchema,
  deleteIdsSchema,
  addSignatureSchema,
  getSignatureSchema,
  autoSaveTemplateSchema,
  getOrganizationDetailsSchema,
  createOrUpdateOrganizationDetailsSchema,
  addOrganizationEmailSchema,
  verifyOrganizationEmailSchema,
  OrganizationEmailSchema,
  activeOrganizationEmailSchema,
  emailReplyToSchema,
  updateEmailReplyToSchema,
  deleteEmailReplyToSchema,
  extendExpirySchema,
  addTagSchema,
  contractFilterList,
  addLogSchema,
  skipSignSchema,
  delegateSchema,
  delegateUpdateSchema,
  signedContractSchema,
  expiryExtendSchema,
  expiryExtendUpdateSchema,
  signingOrderContractsSchema,
  widgetDetailsUpdate,
  getContractSchema,
  VoidDetails,
  GerContract,
  viewerDetailsSchema,
  documentSharedViewSchema,
  documentHistorySchema,
  recipientsSchema,
  recipientListStoreSchema,
  recipientListUpdateSchema,
  recipientListAddSchema
};
