import type { ApiResponse } from "@/core/api/ApiResponse";

export interface FilterWithPaginationModuleApprovalReport {
    PageSize: number;
    PageNumber: number;
    EmployeeName?: string
    ExportType?: "Excel" | "PDF";
}

export interface ModuleApprovalReportData {
    EmployeeId: number | 0
    EmployeeName: string | null
    EmailId: string | null
    OfficeEmailId: string | null
    MobileNumber: string | null
    MyApprovalCount: number | 0
}

export type ModuleApprovalReportListResponse = ApiResponse<ModuleApprovalReportData[]>;