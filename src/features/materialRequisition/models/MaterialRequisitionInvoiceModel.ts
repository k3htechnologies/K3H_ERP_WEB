import type { ApiResponse } from "@/core/api/ApiResponse"

export interface FilterWithPaginationMaterialRequisitionInvoice {
    PageSize: number
    PageNumber: number
    ProjectId?: number
    Uniquekey?: string
    MaterialRequisitionId?: number
    MaterialRequisitionInvoiceId?: number
    MaterialRequisitionGRNId?: number
    SortBy?: string
    ExportType?: "PDF" | "Excel"
}


export interface MaterialRequisitionInvoiceData {
    MaterialRequisitionInvoiceId: number | 0;
    Uniquekey: string | null;
    ProjectId: number | 0;
    MaterialRequisitionId: number | 0;
    InvoiceNumber: string | null;
    InvoiceDate: string | null;
    UploadInvoiceURL: string | null;
    RemoveUploadInvoiceURL: string | null;
    PerformaInvoiceURL: string | null;
    RemovePerformaInvoiceURL: string | null;
    MeasurementReportURL: string | null;
    RemoveMeasurementReportURL: string | null;
    InvoiceAmount: number | 0;
    InvoiceAmountPaidTillDate: number | 0;
    InvoiceTDSPaidTillDate: number | 0;
    InvoiceDueDate: string | null;
    // DEBIT NOTE
    DebitNoteNumber: string | null;
    DebitNoteDate: string | null;
    DebitNoteAmount: number | 0;
    DebitNoteURL: string | null;

    // CREDIT NOTE
    CreditNoteNumber: string | null;
    CreditNoteDate: string | null;
    CreditNoteAmount: number | 0;
    CreditNoteURL: string | null;

    // RETENTION
    RetentionAmount: number | 0;

    Remarks: string | null;
    ApprovalStatus: string;
    MaterialRequisitionGRNId: number | 0;
    IsApproval: boolean
    CreatedById: number;
    CreatedBy: string;
    CreatedDate: string;
    ModifiedById: number;
    ModifiedBy: string;
    ModifiedDate: string;

    VendorName: string;
    VendorCompanyName: string;
    VendorMobileNumber: string;
    VendorMobileNumberCountryCode: string;
    VendorGSTNumber: string;
    VendorId: number | 0,
    POSystemGeneratedCode: string | null;

    VendorBankListMasterId:number | 0
    VendorBankName: string;
    VendorAccountNumber: string;
    VendorIFSCCode: string;
    VendorCancelledChequeURL: string;
}

export interface AddUpdateMaterialRequisitionInvoice {
    MaterialRequisitionInvoiceId: number | 0;
    Uniquekey: string | null;
    ProjectId: number | 0;
    VendorId: number | 0;
    POSystemGeneratedCode: string | null;
    MaterialRequisitionId: number | 0;
    InvoiceNumber: string | null;
    InvoiceDate: string | null;
    UploadInvoiceURL: string | null;
    RemoveUploadInvoiceURL: string | null;
    PerformaInvoiceURL: string | null;
    RemovePerformaInvoiceURL: string | null;
    MeasurementReportURL: string | null;
    RemoveMeasurementReportURL: string | null;
    InvoiceAmount: number | 0;
    InvoiceDueDate: string | null;
    // DEBIT NOTE
    DebitNoteNumber: string | null;
    DebitNoteDate: string | null;
    DebitNoteAmount: number | 0;
    DebitNoteURL: string | null;
    RemoveDebitNoteURL: string | null;

    // CREDIT NOTE
    CreditNoteNumber: string | null;
    CreditNoteDate: string | null;
    CreditNoteAmount: number | 0;
    CreditNoteURL: string | null;
    RemoveCreditNoteURL: string | null;

    // RETENTION
    RetentionAmount: number | 0;
    Remarks: string | null;
    MaterialRequisitionGRNId: number | 0;
}

export interface DeleteMaterialRequisitionInvoice {
    MaterialRequisitionInvoiceId: number | 0;
    Uniquekey: string | null;
    MaterialRequisitionId: number | 0;
    ProjectId: number | 0;
}

export interface FilterWithPaginationMaterialRequisitionInvoiceSummary {
    MaterialRequisitionId?: number
    VendorId: number | 0,
}

export interface MaterialRequisitionInvoiceSummaryData {
    MaterialRequisitionId: number | 0;
    TotalInvoiceAmount: number | 0,
    TotalAmountPaid: number | 0,
    TotalTDSAmountPaid: number | 0,
    RemainingInvoiceAmount: number | 0,
    POAmount: number | 0,
    POPaidAmount: number | 0,
    POPendingAmount: number | 0
    TotalCreditNoteAmount: number | 0
    TotalDebitNoteAmount: number | 0
    TotalRetentionAmount: number | 0
    FinalVendor: string;
    FinalVendorCompanyName: string;
    FinalVendorMobileNumber: string;
    FinalVendorMobileNumberCountryCode: string;
    FinalVendorGSTNumber: string;

    FinalVendorBankName: string;
    FinalVendorAccountNumber: string;
    FinalVendorIFSCCode: string;
    FinalVendorCancelledChequeURL: string;
    
    VendorId: number | 0,
    PurchaseOrderURL: string,
    POSystemGeneratedCode: string
}

export type MaterialRequisitionInvoiceListResponse = ApiResponse<MaterialRequisitionInvoiceData[]>;
export type MaterialRequisitionInvoiceSaveResponse = ApiResponse<MaterialRequisitionInvoiceData>;
export type MaterialRequisitionInvoiceDeleteResponse = ApiResponse<number>;
export type MaterialRequisitionInvoiceSummaryListResponse = ApiResponse<MaterialRequisitionInvoiceSummaryData[]>;