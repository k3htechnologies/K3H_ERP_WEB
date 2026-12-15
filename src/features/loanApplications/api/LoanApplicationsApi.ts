export const LoanApplicationsApi = {

    PULL: '/PayrollLoanApplication/PullLoanApplication',
    PULL_OVERVIEW: '/PayrollLoanApplication/PullOverview',
    ADD_UPDATE_OVERVIEW: '/PayrollLoanApplication/AddUpdateOverview',
    PULL_PAYMENT_SCHEDULE: '/PayrollLoanApplication/PullPaymentSchedule',
    PULL_REQUESTS: '/PayrollLoanApplication/PullRequests'

} as const

export type LoanApplicationsApiKeys = keyof typeof LoanApplicationsApi