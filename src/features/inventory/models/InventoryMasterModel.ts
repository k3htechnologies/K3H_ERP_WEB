import type { ApiResponse } from "@/core/api/ApiResponse";
import type { ParkingData } from "@/features/parking/models/ParkingModel";

export interface FilterProjectInventoryExistsRequest {
    ProjectId: number
}

export interface FilterInventoryRequest {
    ProjectId: number
    ExportType?: 'Excel' | 'PDF' | 'SAMPLE'
}

export interface InventoryData {
    InventoryBuildingId: number;
    Uniquekey: string;
    ProjectId: number;
    BuildingNumber: string;
    NoOfBasement: number;
    NoOfPodium: number;
    NoOfWings: number;
    CreatedById: number;
    CreatedBy: string;
    CreatedDate: string;
    ModifiedById: number;
    ModifiedBy: string;
    ModifiedDate: null;
    InventoryFlatFloorBasementPodiumWingData: InventoryFlatFloorBasementPodiumWingData[];
}

export interface InventoryFlatFloorBasementPodiumWingData {
    InventoryFlatFloorBasementPodiumWingId: number;
    Uniquekey: string;
    InventoryBuildingId: number;
    MaxNoOfFlatPerFloor: number;
    NoOfFloorExcludingPodium: number;
    Wing: string;
    IsApproval: boolean;
    ApprovalStatus: string;
    InventoryFloorData: InventoryFloorData[];
}

export interface InventoryFloorData {
    InventoryFloorId: number;
    Uniquekey: string;
    InventoryBuildingId: number;
    InventoryFlatFloorBasementPodiumWingId: number;
    Floor: string;
    SlabHeight: number;
    ParkingCount: number;
    DrawingCount: number;
    InventoryFlatData: InventoryFlatData[];
}

export interface InventoryFlatData {
    InventoryFlatId: number;
    Uniquekey: string;
    InventoryBuildingId: number;
    BuildingNumber: string;
    InventoryFlatFloorBasementPodiumWingId: number;
    Wing: string;
    InventoryFloorId: number;
    Floor: string;
    Flat: string;
    RERACarpetAreaSqFt: number;
    FlatType: string;
    FlatConfiguration: string;
    FlatStatus: 'Alloted' | "Available" | "Booked" | "Blocked" | "Hold";
    FlatFacing: string;
    Note: string;
    AgreementPlanURL?: string;
    CreatedById: number;
    CreatedBy: string;
    CreatedDate: string;
    ModifiedById: number;
    ModifiedBy: string;
    ModifiedDate: string;

    InventoryFlatSpecificationData: InventoryFlatSpecificationData[];
    OwnerName: string;
    BookingId: number;
    BookingCreatedById: number;
    BookingCreatedBy: string;
    BookingCreatedDate: string | null
    BookingApprovalStatus?: string | null

    TenantId?: number;   
    TenantSystemGeneratedCode?:string;
    TenantBuildingId?: number;
    TenantBuildingName?: string;
    AdjustPurchaseAreaSqFt?: number;
    TenantInventoryAndAdjustPurchaseAreaDetailsId?:number;
    ParkingId?:string
    ParkingData?: ParkingData[]; 
}

export interface InventoryFlatSpecificationData {
    InventoryFlatSpecificationId: number;
    Uniquekey: string;
    InventoryBuildingId: number;
    InventoryFlatFloorBasementPodiumWingId: number;
    InventoryFloorId: number;
    InventoryFlatId: number;
    FlatLayout: string;
    FlatLayoutAreaSqFt: number;
    FlatLayoutLengthSqFt: number;
    FlatLayoutWidthSqFt: number;
    Note: string;
}

export interface AddInventoryFlatSpecificationData {
    InventoryFlatSpecificationId: number;
    Uniquekey: string;
    FlatLayout: string;
    FlatLayoutAreaSqFt: number;
    FlatLayoutLengthSqFt: number;
    FlatLayoutWidthSqFt: number;
    Note: string;
}

export interface AddInventoryRequest {
    ProjectId?: number
    InventoryJSON?: string
}

export interface DeleteInventoryRequest {
    ProjectId?: number
}

export interface UpdateInventoryFloorRequest {
    ProjectId?: number
    InventoryBuildingId?: number
    InventoryFoorId?: number
    SlabHeight?: number
}

export interface UpdateInventoryFlatRequest {
    ProjectId?: number
    InventoryBuildingId?: number
    InventoryFlatFloorBasementPodiumWingId?: number
    InventoryFlatId?: number
    Flat?: string
    FlatType?: string
    RERACarpetAreaSqFt?: number
    FlatConfiguration?: string
    FlatStatus?: string
    FlatFacing?: string
    InventoryFlatSpecificationJSON?: string
    IsSameInventoryFlatSpecificationForSameRERACarpetAreaSqFt:boolean;
}

export interface UpdateInventoryWingRequest {
    ProjectId?: number
    InventoryBuildingId?: number
    InventoryFlatFloorBasementPodiumWingId?: number
    Wing?: string
    OldWing?: string
}

export interface DeleteInventoryBuildingRequest {
    ProjectId?: number
    InventoryBuildingId?: number
}

export interface DeleteInventoryWingRequest {
    ProjectId?: number
    InventoryBuildingId?: number
    InventoryFlatFloorBasementPodiumWingId?: number
}

export interface DeleteInventoryFloorRequest {
    ProjectId?: number
    InventoryBuildingId?: number
    InventoryFlatFloorBasementPodiumWingId?: number
    InventoryFloorId?: number
}

export interface DeleteInventoryFlatRequest {
    ProjectId?: number
    InventoryBuildingId?: number
    InventoryFlatFloorBasementPodiumWingId?: number
    InventoryFloorId?: number
    InventoryFlatId?: number
}

export interface AddInventoryBuildingRequest {
    ProjectId?: number
    InventoryJSON?: string
}

export interface AddInventoryWingRequest {
    ProjectId?: number
    InventoryBuildingId?: number
    MaxNoOfFlatPerFloor?: number
    NoOfFloorExcludingPodium?: number
    Wing?: string
}

export interface AddInventoryFloorRequest {
    ProjectId?: number
    InventoryBuildingId?: number
    InventoryFlatFloorBasementPodiumWingId?: number
}

export interface AddInventoryFlatRequest {
    ProjectId?: number
    InventoryBuildingId?: number
    InventoryFlatFloorBasementPodiumWingId?: number
    InventoryFloorId?: number
    Flat?: string
    FlatType?: string
    RERACarpetAreaSqFt?: number
    FlatConfiguration?: string
    FlatStatus?: string
    FlatFacing?: string
    InventoryFlatSpecificationJSON?: string
    IsSameInventoryFlatSpecificationForSameRERACarpetAreaSqFt:boolean;
}

export interface AddUpdateInventoryFloorParkingCountRequest {
    ProjectId?: number
    InventoryBuildingId?: number
    InventoryFlatFloorBasementPodiumWingId?: number
    InventoryFloorId?: number
    ParkingCount?: number
}

export interface FilterPaginatedFlatsRequest {
    PageSize: number
    PageNumber: number
    ProjectId: number
    InventoryFlatId?: number
    BuildingNumber?: string
    Wing?: string
    Floor?: string
    Flat?: string
    RERACarpetAreaSqFt?: number
    FlatType?: string
    FlatConfiguration?: string
    FlatFacing?: string
    FlatStatus?: string
    DisplayInventoryFlatId?: string
    IsAcessOnlyLienToSociety?:boolean
    IsAllotedBookingDone?: boolean
    ApprovalStatus?: string
}

export interface FilterPaginatedFloorRequest {
    PageSize: number
    PageNumber: number
    ProjectId: number
    InventoryFloorId?: number
    BuildingNumber?: string
    Wing?: string
    Floor?: string
    ApprovalStatus?: string
    BuildingNumberWingFloor?: string
}

export interface PaginationInventoryFloorData {
    InventoryFloorId: number;
    BuildingNumber: string;
    Wing: string;
    Floor: string;
}


export interface FilterWithPaginationProjectInventoryStructureRequest {
    ProjectId?: number
    InventoryBuildingId?: number
    Wing?: string
    FlatConfiguration?: string
    SortBy?: string
    ExportType?: 'Excel' | 'PDF'
}

export interface ProjectInventoryStructureData {
    inventoryBuildingId: number | 0
    BuildingNumber: string | null
    InventoryFlatFloorBasementPodiumWingId: number | 0
    Wing: string | null
    Floor: string | null
    CreatedById: number | 0
    CreatedBy: string | ''
    CreatedDate: string | null
    ModifiedById: number | 0
    ModifiedBy: string | ''
    ModifiedDate: string | null
    LastModifiedBy: string | ''
    LastModifiedDate: string | null
}

export type ProjectInventoryExistsResponse = ApiResponse<boolean>;
export type InventoryListReponse = ApiResponse<InventoryData[]>
export type AddInventoryResponse = ApiResponse<InventoryData[]>
export type InventoryDeleteResponse = ApiResponse<number>;
export type UpdateInventoryFloorResponse = ApiResponse<InventoryFloorData[]>
export type UpdateInventoryFlatResponse = ApiResponse<InventoryFlatData[]>
export type UpdateInventoryWingResponse = ApiResponse<InventoryData[]>
export type InventoryBuildingDeleteResponse = ApiResponse<number>;
export type InventoryWingDeleteResponse = ApiResponse<number>;
export type InventoryFloorDeleteResponse = ApiResponse<number>;
export type InventoryFlatDeleteResponse = ApiResponse<number>;
export type AddInventoryBuildingResponse = ApiResponse<InventoryData[]>
export type AddInventoryWingResponse = ApiResponse<InventoryData[]>
export type AddInventoryFloorResponse = ApiResponse<InventoryData[]>
export type AddInventoryFlatResponse = ApiResponse<InventoryFlatData[]>
export type AddUpdateInventoryFloorParkingCountResponse = ApiResponse<string>;
export type FilterPaginatedFlatsResponse = ApiResponse<InventoryFlatData[]>;
export type FilterPaginatedFloorResponse = ApiResponse<PaginationInventoryFloorData[]>;
export type ProjectInventoryStructureListResponse = ApiResponse<ProjectInventoryStructureData[]>;


