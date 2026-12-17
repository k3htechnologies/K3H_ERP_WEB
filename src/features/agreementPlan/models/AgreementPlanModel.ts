import type { ApiResponse } from "@/core/api/ApiResponse";

export interface FilterWithPaginationAgreementPlanRequest {
  PageSize: number;
  PageNumber: number;
  IsCheckPermission?: boolean;
  ProjectId?: number;
  AgreementPlanId?: number;
  BuildingNumber?: string | "";
  Wing?: string | "";
  Floor?: string | "";
  Flat?: string | "";
  RERACarpetAreaSqFt?: number;
  FlatConfiguration?: string | "";
  FlatType?: string | "";
  FlatStatus?: string | "";
  SortBy?: string;
  ExportType?: "Excel" | "PDF";
}

export interface AgreementPlanData {
  AgreementPlanId: number;
  Uniquekey: string | null;
  ProjectId: number;
  BuildingNumber: string | "";
  Wing: string | "";
  Floor: string | "";
  Flat: string | "";
  InventoryFlatId: number | 0;
  RERACarpetAreaSqFt: number | 0;
  FlatConfiguration: string | "";
  FlatType: string | "";
  FlatStatus: string | "";
  AgreementPlanURL: string | "";
  AgreementPlanRemark: string | "";
  UploadedAgreementPlanCount: number | 0;
  ApprovalPendingAgreementPlanCount: number | 0;
  ApprovalStatus: string | "";
  IsApproval: boolean | false;
  IsMaster: number | 0;
  CreatedById: number | 0;
  CreatedBy: string | "";
  CreatedDate: string | null;
  ModifiedById: number | 0;
  ModifiedBy: string | "";
  ModifiedDate: string | null;
}


export interface AddUpdateAgreementPlanRequest {
  AgreementPlanId: number;
  Uniquekey: string | null;
  ProjectId: number;
  InventoryFlatId: number | 0;
  IsMaster: number | 0;
  AgreementPlanURL: (File | string)[] | null;
  RemoveAgreementPlanURL: string | "";
  AgreementPlanRemark: string | "";
}

export interface BulkUploadAgreementPlanRequest {
  ProjectId: number;
  AgreementPlanURL: (File | string)[] | null;
  RemoveAgreementPlanURL: string | "";
}

export interface DeleteAgreementPlanRequest {
  AgreementPlanId: number;
  UniqueKey: string;
  ProjectId: number;
}

export type AgreementPlanListResponse = ApiResponse<AgreementPlanData[]>;
export type AgreementPlanSaveResponse = ApiResponse<AgreementPlanData[]>;
export type AgreementPlanBulkUploadResponse = ApiResponse<string>;
export type AgreementPlanDeleteResponse = ApiResponse<number>;