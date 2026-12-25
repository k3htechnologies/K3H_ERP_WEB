export const BanKListMasterApi = {
    PULL: '/BankListMaster/PullBankListMaster',
    ADD_UPDATE: '/BankListMaster/AddUpdateBankListMaster'
} as const

export type BanKListMasterApiKeys = keyof typeof BanKListMasterApi