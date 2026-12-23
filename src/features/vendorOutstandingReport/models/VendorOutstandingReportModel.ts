import type { ApiResponse } from "@/core/api/ApiResponse"

export interface FilterWithPaginationVendorOutstandingReport {
    PageSize: number;
    PageNumber: number;
    ProjectId?: number;
    SystemGeneratedCode?: string;
    FromDate?: string;
    ToDate?: string;
    VendorName?: string;
    CompanyName?: string;
    ProjectName?: string;
    ExportType?: 'Excel' | 'PDF';
    SortBy?: string;
}

export interface VendorOutstandingReportData {
    ProjectId: number | 0;
    SystemGeneratedCode: string | null;
    FromDate: string | null;
    ToDate: string | null;
    PaidAmount: number;
    TotalTDSAmountPaid: number;
    TotalPoAmount: number;
    TotalInvoiceAmount: number;
    PurchaseOrderURL: string;
    POSystemGeneratedCode: string
    FinalVendor: string
    POCreatedDate: string;
    TotalCreditNoteAmount: number;
    TotalDebitNoteAmount: number;
    TotalRetentionAmount: number;
    CompanyName: string;
    MaterialRequisitionId: number;
    ProjectName: string;


}



export type VendorOutstandingReportListResponse = ApiResponse<VendorOutstandingReportData[]>;