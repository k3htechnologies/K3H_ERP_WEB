import type { ApiResponse } from "@/core/api/ApiResponse"

export interface FilterWithPaginationLoanApplicationRequest {
    PageSize: number
    PageNumber: number
    IsCheckPermission?: boolean
    EmployeeName?: string
    SortBy?: string
    LoanId?: string
    ExportType?: 'Excel' | 'PDF'
}

export interface LoanApplicationData {
    LoanId: string | null
    Uniquekey: string | null
    EmployeeName: string | null
    DeptDesignation: string | null
    DateOfJoining: string | null
    Tenure: string | null
    RequestedAmount: string | null
    AppliedDate: string | null
    LoanTenure: string | null
    Eligibility: string | null
    IsApproval: string | null
    Action: string | null

    Department: string | null
    EmployeeCode: string | null
    EmployeeTenure: string | null
    EmployeeStatus: string | null
    LoanReason: string | null
    RequestedLoanAmount: string | null
    IntrestRate: string | null
    RequestedTenure: string | null
    EstimatedMonthlyEMI: string | null
    RequestedFirstEMIStartDate: string | null
    SanctionAmount: string | null
    SanctionDate: string | null
    FirstEMIStartDate: string | null
    LastEMIStartDate: string | null
    ApprovedTenure: string | null
    MonthlyEMI: string | null
    BankName: string | null
    AccountNumber: string | null
    BankBranchName: string | null
    IFSCcode: string | null
    TotalSanctionedLoan: string | null
    TotalRepaid: string | null
    OutstandingBalance: string | null
    RemainingEMIs: string | null
    // Requests
    TotalModificationRequests: string | null
    PendingReview: string | null
    Approved: string | null
    Rejected: string | null
}

export type LoanApplicationResponseListResponse = ApiResponse<LoanApplicationData[]>;

