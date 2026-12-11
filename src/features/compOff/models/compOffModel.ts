import type { ApiResponse } from "@/core/api/ApiResponse";
export interface FilterWithPaginationCompOff {
  PageSize: number;
  PageNumber: number;
  CompOffId?: number;
  StartDate?: string;
  EndDate?: string;
  Reason?: string;
  Status?: string;
  EmployeeId?: number;
  EmployeeName?: string;
  IsReport?: boolean;
  CanApprove?: boolean
  ExportType?: "Excel" | "PDF";
  SortBy?: string;
}
export interface CompOffData {
  CompOffId: number | 0;
  Uniquekey: string | null;
  CompOffDate: string | null;
  WorkingDate: string | null;
  WorkedOnDay: string | null
  WorkingHours: string | null
  AvailableCompOff: string | null
  UsedCompOff: string | null
  EarnedCompOff: string | null
  PendingApprovalCompOff: string | null
  Month: string | null
  Reason: string | null;
  Status: string | null
  IsReport?: boolean;
  CreatedById: number | 0;
  CreatedBy: string | "";
  CreatedDate: string | null;
  ModifiedById: number | 0;
  ModifiedBy: string | "";
  ModifiedDate: string | null;
}
export interface AddUpdateCompOff {
  CompOffId?: number | 0;
  Uniquekey?: string | null;
  CompOffDate?: string | null;
  WorkingDate?: string | null;
  WorkedOnDay: string | null
  WorkingHours: string | null
  Reason?: string | null;
}
export interface DeleteCompOffRequest {
  CompOffId: number | 0;
  Uniquekey: string | null;
}
export interface FilterWithPaginationCompOffDatesRequest {
  PageSize: number;
  PageNumber: number;
  EmployeeId?: number;
  StartDate?: string;
  EndDate?: string;
  ExportType?: "Excel" | "PDF";
}
export interface CompOffDateItem {
  AttendanceDate: string;
}

export type CompOffListResponse = ApiResponse<CompOffData[]>;
export type CompOffSaveResponse = ApiResponse<CompOffData[]>;
export type CompOffDeleteResponse = ApiResponse<number>;
export type CompOffDatesResponse = ApiResponse<CompOffDateItem[]>;
