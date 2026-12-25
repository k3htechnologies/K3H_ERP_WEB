export const CashflowApi = {
    PULL: '/Cashflow/PullCashflow',
    ADD_UPDATE: '/Cashflow/AddUpdateCashflow',
    DELETE: '/Cashflow/DeleteCashflow'
} as const

export type CashflowApiKeys = keyof typeof CashflowApi