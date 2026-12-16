import type { ApiResponse } from "@/core/api/ApiResponse"

export interface CandidateInterviewData {
    CalendarDate?: string | null
    InterviewId?: number | null
    UniqueKey?: string | null
    CandidateId?: number | null
    CandidateName?: string | null
    DepartmentMasterId?: number | null
    JobOpeningMasterId?: number | null
    InterviewPanel?: string | null
    InterviewDate?: string | null
    InterviewTime?: string | null
    Stage?: string | null
    AttachmentUrl?: string | null
    InterviewPanelName?: string | null
    Photograph?: string | null
    ResumeURL?: string | null
    RoleName?: string | null
    Remarks?: string | null
    IsInterviewCompleted?: boolean | null
    Location?: string | null
    RoomId?: number | null
}

export interface AddUpdateCandidateInterviewRequest {
    InterviewId: number
    UniqueKey: string
    CandidateId: string
    JobOpeningMasterId: number
    Stage: string
    InterviewPanel: string
    InterviewDate: string
    InterviewTime: string
    RoomId?: number
    Location?: string
    Remarks: string
}

export type CandidateInterviewViewType = 'Week' | 'Month' | 'Day' | 'All'

export interface FilterWithPaginationCandidateInterviewRequest {
    PageSize: number
    PageNumber: number
    InterviewId?: number
    InterviewDate?: string
    Month?: number
    Year?: number
    Type?: CandidateInterviewViewType | string
    CandidateName?: string
    JobRoleName?: string
    Stage?: string
    InterviewerName?: string
    FromDate?: string
    ToDate?: string
    ExportType?: 'Excel' | 'PDF'
}

export type CandidateInterviewSaveResponse = ApiResponse<number>
export type CandidateInterviewListResponse = ApiResponse<CandidateInterviewData[]>

export interface AddUpdateInterviewerReviewRequest {
    CandidateId: number
    CandidateInterviewId?: number
    Recommend: number
    Recommendation: string
    Remark: string
}

export type AddUpdateInterviewerReviewResponse = ApiResponse<number>
