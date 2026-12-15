import type { ApiResponse } from "@/core/api/ApiResponse"

export interface FilterWithPaginationLoanApplicationOverviewRequest {
    PageSize: number
    PageNumber: number
    IsCheckPermission?: boolean
    SortBy?: string
    LoanId?: string
    ExportType?: 'Excel' | 'PDF'
}

export interface LoanApplicationOverviewData {
    LoanId: string | null
    EmployeeName: string | null
    Department: string | null
    EmployeeCode: string | null
    Designation: string | null
    EmployeeStatus: string | null
    DateOfJoining: string | null
    EmployeeTenure: string | null
    LoanReason: string | null
    RequestedLoanAmount: string | null
    InterestRate: string | null
    RequestedTenure: string | null
    EstimatedMonthlyApi: string | null
    AppliedDate: string | null
    RequstedFirstEMIStartDate: string | null

    // Sanction Loan Details
    SanctionAmount: string | null
    SanctionDate: string | null
    ApprovedTenure: string | null
    MonthlyEMI: string | null
    FirstEMIStartDate: string | null
    LastEMIStartDate: string | null
    Remark: string | null

    // Employee Bank Details
    BankName: string | null
    AccountNumber: string | null
    BankBranchName: string | null
    IFSCCode: string | null

    CreatedBy: string | ''
    CreatedDate: string | null
    ModifiedBy: string | ''
    ModifiedDate: string | null
}

export interface AddUpdateSanctionLoanDetails {
    RevisedLoanAmount: number | 0
    Uniquekey?: string | '';
    RevisedTenure: number | 0
    Remark: string | null
}

export type LoanApplicationOverviewListResponse = ApiResponse<LoanApplicationOverviewData[]>;
export type LoanApplicationOverviewSaveResponse = ApiResponse<LoanApplicationOverviewData[]>;


