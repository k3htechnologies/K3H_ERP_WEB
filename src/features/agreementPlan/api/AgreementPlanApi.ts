export const AgreementPlanApi = {

    PULL_AGREEMENT_PLAN: '/AgreementPlan/PullAgreementPlan',
    ADD_UPDATE_AGREEMENT_PLAN: '/AgreementPlan/AddUpdateAgreementPlan',
    BULK_UPLOAD_AGREEMENT_PLAN: '/AgreementPlan/BulkUploadAgreementPlan',
    DELETE_AGREEMENT_PLAN: '/AgreementPlan/DeleteAgreementPlan',

} as const

export type AgreementPlanApiKeys = keyof typeof AgreementPlanApi