import type { ApiResponse } from "@/core/api/ApiResponse";

export interface FilterWithPaginationLoanApplicationPaymentScheduleRequest {
    PageSize: number
    PageNumber: number
    IsCheckPermission?: boolean
    EmployeeName?: string
    SortBy?: string
    LoanId?: string
    ExportType?: 'Excel' | 'PDF'
}

export interface LoanApplicationPaymentScheduleData {
    TotalSanctionedLoan: string | null
    TotalRepaid: string | null
    OutstandingBalance: string | null
    RemainingEmis: number | 0
    EmiNo: string | null
    EmiMonth: string | null
    DueDate: string | null
    Scheduled: string | null
    PaidAmount: string | null
    PaymentDate: string | null
}

export type LoanApplicationPaymentScheduleListResponse = ApiResponse<LoanApplicationPaymentScheduleData[]>;