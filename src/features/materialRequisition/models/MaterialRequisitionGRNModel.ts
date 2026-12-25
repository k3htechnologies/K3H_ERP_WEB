import type { ApiResponse } from "@/core/api/ApiResponse"

export interface FilterWithPaginationMaterialRequisitionGRN {
    ProjectId?: number
    Uniquekey?: string
    MaterialRequisitionId?: number
    MaterialRequisitionGRNId?: number
}

export interface FilterWithGenerateMaterialRequisitionGRNPDF {
    ProjectId?: number
    Uniquekey?: string
    MaterialRequisitionId?: number
    MaterialRequisitionGRNId?: number
    ExportType?: "PDF" | "Excel" | "MATERIAL REQUISITION GRN PDF"
}

export interface MaterialRequisitionGRNData {
    MaterialRequisitionGRNId: number | 0
    Uniquekey: string | null
    MaterialRequisitionId: number | 0
    SystemGeneratedCode: string | null
    ChallanNumber: string | ''
    VehicleNumber: string | null
    UploadChallanURL: string | null
    ProofOfDocumentURL: string | null
    Remarks: string | null
    VendorId: number | 0
    VendorName: string | null
    CompanyName: string | null
    POSystemGeneratedCode: string | null
    IsInvoiceCreated :boolean
    IsInvoicePaymentCompleted:boolean
    ApprovalStatus: string | null
    ProjectId: number | 0
    CreatedById: number;
    CreatedBy: string;
    CreatedDate: string;
    ModifiedById: number;
    ModifiedBy: string;
    ModifiedDate: string;
    MaterialRequisitionDetailGRNData: MaterialRequisitionDetailGRNData[]
}

export interface MaterialRequisitionDetailGRNData {
    MaterialRequisitionDetailGRNId: number | 0,
    Uniquekey: string | null,
    MaterialRequisitionGRNId: number | 0,
    MaterialRequisitionDetailId: number | 0,
    MaterialName: string | null,
    SubMaterialName: string | null,
    LevelId1: number,
    Level1Name: string | null
    LevelId2: number,
    Level2Name: string | null
    LevelId3: number,
    Level3Name: string | null
    LevelId4: number,
    Level4Name: string | null
    Level4SubMaterialUomCode: string | null
    Level4SubMaterialUom: string | null
    MaterialRequisitionType: string | null;
    MaterialQuantity: number | 0,
    UomCode: string | null,
    Uom: string | null,
    RequiredDate: string | null,
    TotalReceivedMaterialQuantity: number | 0,
    TotalReceivedQuantityByRequisition: number | 0,
    QualityAnalystRemark: string | null;
    CreatedById: number | 0,
    CreatedBy: string | null,
    CreatedDate: string | null,
    ModifiedById: number | 0,
    ModifiedBy: string | null,
    ModifiedDate: string | null,

    VendorCompanyName: string;
    VendorName: string;
    VendorId: number;
    MaterialRequisitionPurchaseOrderId: number;
}

export interface AddUpdateMaterialRequisitionGRNRequest {
    MaterialRequisitionGRNId: number | 0
    Uniquekey: string | null
    MaterialRequisitionId: number | 0
    ChallanNumber: string | ''
    VehicleNumber: string | null
    UploadChallanURL:(File | string)[] | null;
    RemoveUploadChallanURL: string | ''
    ProofOfDocumentURL: (File | string)[] | null;
    RemoveProofOfDocumentURL: string | '';
    Remarks: string
    ProjectId: number | 0
    VendorId: number | 0
    POSystemGeneratedCode: string | null
    MaterialRequisitionDetailGRNJSON: string
}

export interface MaterialRequisitionDetailGRN {
    MaterialMasterId: number;
    MaterialName: string;
    SubMaterialName: string;
    SubMaterialMasterId: number;
    LevelId1: number,
    Level1Name: string | null
    LevelId2: number,
    Level2Name: string | null
    LevelId3: number,
    Level3Name: string | null
    LevelId4: number,
    Level4Name: string | null
    Level4SubMaterialUomCode: string | null
    Level4SubMaterialUom: string | null
    MaterialRequisitionType: string | null;
    UomMasterId: number;
    UomCode: string;
    MaterialQuantity: number | 0;
    QualityAnalystRemark: string;
    MaterialRequisitionDetailGRNId: number | 0
    MaterialRequisitionDetailId: number | 0;
    TotalReceivedMaterialQuantity: number
    TotalReceivedQuantityByRequisition?: number
    IsTolerant?: boolean
    TolerancePercentage?: number

    ApprovalStatus?: string;
    VendorSystemGeneratedCode?: string;
    VendorCompanyName?: string;
    VendorName?: string;
    VendorId?: number;
    Amount?: number;
    PurchaseOrderURL: string;
    POSystemGeneratedCode: string;
    MaterialRequisitionPurchaseOrderId:number
    PurchaseOrderCreatedBy: Date;
    PurchaseOrderCreatedDate: Date;
    
}

export interface DeleteMaterialRequisitionGRN {
    MaterialRequisitionGRNId: number
    Uniquekey: string
    MaterialRequisitionId: number
    ProjectId: number
}

export interface FilterWithPaginationMaterialRequisitionGRNSummary {
    PageSize: number
    PageNumber: number
    MaterialRequisitionId?: number
    Uniquekey?: string
}

export interface MaterialRequisitionGRNSummaryData {
    MaterialRequisitionDetailId: number | 0
    Uniquekey: string | null
    MaterialMasterId: number | null
    MaterialName: string | null
    SubMaterialName: string | null
    MaterialQuantity: number | 0
    ChallanNumber: string | ''
    VehicleNumber: string | null
    UploadChallanURL: string | null
    CreatedDate: string;
}

export type MaterialRequisitionGRNListResponse = ApiResponse<MaterialRequisitionGRNData[]>;
export type MaterialRequisitionGRNSaveResponse = ApiResponse<MaterialRequisitionGRNData[]>;
export type MaterialRequisitionGRNDeleteResponse = ApiResponse<number>;
export type MaterialRequisitionGRNSummaryListResponse = ApiResponse<MaterialRequisitionGRNSummaryData[]>
export type GenerateMaterialRequisitionGRNPDFResponse = ApiResponse<MaterialRequisitionGRNData[]>;