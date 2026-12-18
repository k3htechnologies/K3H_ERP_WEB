import type { ApiResponse } from "@/core/api/ApiResponse";
export interface FilterWithPaginationAttendanceRequest {
  PageSize: number;
  PageNumber: number;
  AttendanceId?: number;
  StartDate?: string | null;
  EndDate?: string | null;
  IsReport?: boolean;
  CanApprove?: boolean;
  EmployeeName?: string;
  DepartmentName?: string;
  CompanyName?: string;
  ExportType?: "Excel" | "PDF";
  SortBy?: string;
}
export interface AttendanceData {
  EmployeeId: number;
  FullName: string;
  AttendanceId: number | null;
  AttendanceDate: string;
  PunchIn: string | null;
  PunchOut: string | null;
  PunchInAddress: string | null;
  PunchOutAddress: string;
  WorkingHours: string;
  AttendanceStatus: string;
  StartLatitude: number | null;
  StartLongitude: number | null;
  EndLatitude: number | null;
  EndLongitude: number | null;
  Polyline: string | null;
  Distance: number | null;
  IsLate: string | null
  EmployeeCode: string | null
  Department: string | null
  Designation: string | null
  Company: string | null
  CreatedById: number | null;
  CreatedBy: string | null;
  CreatedDate: string | null;
  ModifiedById: number | null;
  ModifiedBy: string | null;
  ModifiedDate: string | null;
}
export interface AddUpdateAttendance {
  AttendanceId: number | 0;
  Uniquekey: string | null;
  PunchAddress: string | null;
  StartLatitude: number | 0
  StartLongitude: number | 0
  EndLatitude: number | 0
  EndLongitude: number | 0
  Polyline: string | null
  Distance: number | 0
}
export interface AttendanceRegularizationData {
  AttendanceRegularizationId: number;
  Uniquekey: string;
  AttendanceDate: string;
  PunchIn?: string | null;
  PunchOut?: string | null;
  Reason: string;
  Status?: string | null;
  CreatedById?: number | null;
  CreatedBy?: string | null;
  CreatedDate?: string | null;
  ModifiedById?: number | null;
  ModifiedBy?: string | null;
  ModifiedDate?: string | null;
}
export interface AddUpdateAttendanceRegularization {
  AttendanceRegularizationId: number | null;
  Uniquekey: string | null;
  AttendanceDate: string | null;
  PunchIn: string | null;
  PunchOut: string | null;
  Reason: string | null;
}
export interface FilterWithPaginationAttendanceRegularizationRequest {
  PageSize: number;
  PageNumber: number;
  AttendanceRegularizationId?: number;
  StartDate?: string | null;
  EndDate?: string | null;
  EmployeeName?: string;
  DepartmentName?: string
  CompanyName?: string
  Status?: boolean;
  IsReport?: boolean;
  CanApprove?: boolean;
  SortBy?: string;
  ExportType?: "Excel" | "PDF";
}

export type AttendanceListResponse = ApiResponse<AttendanceData[]>;
export type AttendanceSaveResponse = ApiResponse<AttendanceData[]>;
export type AttendanceRegularizationListResponse = ApiResponse<AttendanceRegularizationData[]>;
export type AttendanceRegularizationSaveResponse = ApiResponse<AttendanceRegularizationData[]>;
