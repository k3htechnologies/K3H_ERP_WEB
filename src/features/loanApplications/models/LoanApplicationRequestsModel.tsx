import type { ApiResponse } from "@/core/api/ApiResponse"

export interface FilterWithPaginationLoanApplicationRequests {
    PageSize: number
    PageNumber: number
    IsCheckPermission?: boolean
    EmployeeName?: string
    SortBy?: string
    LoanId?: string
    ExportType?: 'Excel' | 'PDF'
}

export interface LoanApplicationRequestsData {
    TotalModificationRequest: string | null
    PendingReview: string | null
    Approved: string | null
    Rejected: string | null
    RequestId: string | null
    Type: string | null
    RequestModification: string | null
    RequestedDate: string | null
    Remarks: string | null
    Status: string | null
}



export type LoanApplicationRequestListResponse = ApiResponse<LoanApplicationRequestsData[]>;