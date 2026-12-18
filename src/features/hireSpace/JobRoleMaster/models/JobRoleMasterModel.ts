import type { ApiResponse } from "@/core/api/ApiResponse"

export interface FilterWithPaginationJobRoleMasterRequest {
    PageSize: number
    PageNumber: number
    JobRoleId?: number
    DepartmentId?: number
    JobRoleName?: string
    SortBy?: string
    ExportType?: 'Excel' | 'PDF'
}

export interface JobDepartmentData {
    RoleId: number
    DepartmentId: number
    DepartmentName: string
    TotalRoles: number
    TotalJobOpenings?: number
}

export interface JobRoleMasterData {
    AllRoles?: string
    JobRoleId: number
    UniqueKey: string
    DepartmentId: number
    DepartmentName?: string
    RoleName: string
    RoleDescription: string
    RoleQualification: string
    RoleResponsibility: string
    JobRequirement: string
    RoleSkills: string
    IsCopy?: string
    IsDisable?: boolean | null
    IsActive?: boolean
    Status?: string
    WorkMode?: string
    ExperienceYears?: string | null
    NumberOfOpenings?: number
    WorkLocation?: string
    EmploymentType?: string
    CreatedAt?: string
    CreatedBy?: string
    CreatedDate?: string
    ModifiedBy?: string
    ModifiedDate?: string
}

export interface AddUpdateJobRoleMasterRequest {
    JobRoleId: number
    UniqueKey: string
    DepartmentId: number
    RoleName: string
    RoleDescription: string
    RoleQualification: string
    RoleResponsibility: string
    JobRequirement: string
    RoleSkills: string
    IsCopy: string
}

export interface DeleteJobRoleMasterRequest {
    JobRoleId: number
    UniqueKey: string
}
export type JobDepartmentListResponse = ApiResponse<JobDepartmentData[]>
export type JobRoleMasterListResponse = ApiResponse<JobRoleMasterData[]>
export type JobRoleMasterSaveResponse = ApiResponse<JobRoleMasterData[]>
export type JobRoleMasterDeleteResponse = ApiResponse<number>
