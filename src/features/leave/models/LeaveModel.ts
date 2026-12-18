import type { ApiResponse } from "@/core/api/ApiResponse"
import type { FileValue } from '@/ui/components/ImagePicker/MultiFilePicker'

export interface FilterWithPaginationLeaveRequest {
  PageSize: number
  PageNumber: number
  IsCheckPermission?: boolean
  LeaveId?: number
  LeaveTypeMasterId?: number
  LeaveType?: string
  StartDate?: string | null
  EndDate?: string | null
  Status?: string
  EmployeeId?: number
  EmployeeName?: string
  SortBy?: string
  IsReport?: boolean
  CanApprove?: boolean
  ExportType?: 'Excel' | 'PDF'
}

export interface LeaveData {
  LeaveId: number
  Uniquekey: string
  LeaveTypeMasterId: number | 0
  LeaveType: string | null
  LeaveTypeCode: string
  StartDate: string | null
  EndDate: string | null
  StartDateLeaveDuration: string
  EndDateLeaveDuration: string
  NoOfDays: number
  Reason: string
  Status: string | null
  LeaveDocumentURL: string
  CreatedById: number
  CreatedBy: string
  CreatedDate: string | null
  ModifiedById: number
  ModifiedBy: string
  ModifiedDate: string | null
  LastModifiedBy?: string
  LastModifiedDate?: string | null
  LeaveBalanceData: LeaveBalanceData[]
}

export interface LeaveBalanceData {
  LeaveId: number;
  LeaveName: string | null;
  AssignedLeave: number;
  UsedLeave: number;
}
export interface AddUpdateLeaveRequest {
  LeaveId?: number
  Uniquekey?: string
  LeaveTypeMasterId: number | 0
  StartDate?: string | null
  EndDate?: string | null
  StartDateLeaveDuration?: string
  EndDateLeaveDuration?: string
  Reason?: string
  LeaveDocumentFiles?: FileValue[]
  RemoveLeaveURL?: string | ''
}

export interface DeleteLeaveRequest {
  LeaveId: number
  Uniquekey: string
}

export interface FilterWithPaginationLeaveConfiguredRequest {
  PageSize: number
  PageNumber: number
  LeaveTypeMasterId?: number
  LeaveType?: string
}

export interface LeaveConfiguredData {
  LeaveTypeMasterId: number | 0
  LeaveType: string | null
}

export type LeaveListResponse = ApiResponse<LeaveData[]>
export type LeaveSaveResponse = ApiResponse<LeaveData[]>
export type LeaveDeleteResponse = ApiResponse<number>
export type LeaveConfiguredListResponse = ApiResponse<LeaveConfiguredData[]>