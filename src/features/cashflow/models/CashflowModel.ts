import type { ApiResponse } from "@/core/api/ApiResponse"

export interface FilterWithPaginationCashflowRequest {
    PageSize: number
    PageNumber: number
    CashflowId?: number
    ProjectId?: number
    Uniquekey?: string
    CashflowOption?: string
    FromDate?: string
    ToDate?: string
    SortBy?: string
    ExportType?: "Excel" | "PDF"
}

export interface CashflowData {
    CashflowId: number | 0;
    Uniquekey: string | null;
    ProjectId: number | 0;
    CashflowOption: string | null;
    FromDate: string | null;
    ToDate: string | null;
    Remark: string | null;
    CashflowDetailData: CashflowDetailData[] | null;
    CreatedById: number | null;
    CreatedBy: string | null;
    CreatedDate: string | null;
    ModifiedById: number | null;
    ModifiedBy: string | null;
    ModifiedDate: string | null;
}

export interface CashflowDetailData {
    CashflowDetailId: number | 0;
    Uniquekey: string | null;
    CashflowId: number | 0;
    ProjectId: number | 0;
    Particulars: string | null;
    CashflowAmount: number | null;
}

export interface AddUpdateCashflowRequest {
    CashflowId: number | 0;
    Uniquekey: string | null;
    ProjectId: number | 0;
    CashflowOption: string | null;
    FromDate: string | null;
    ToDate: string | null;
    CashflowDetailJSON: string | null;
    Remark: string | null;
}

export interface DeleteCashflowRequest {
    CashflowId: number;
    Uniquekey: string | null;
    ProjectId: number;
}

export type CashflowListResponse = ApiResponse<CashflowData[]>;
export type CashflowSaveResponse = ApiResponse<CashflowData[]>;
export type CashflowDeleteResponse = ApiResponse<number>;