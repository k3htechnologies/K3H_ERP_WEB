import type { ApiResponse } from "@/core/api/ApiResponse"

export interface CandidateApplicationStageData {
    Stage?: string | null
    TotalApplications?: number | null
}

export interface FilterWithPaginationCandidateApplicationStageRequest {
    DepartmentId?: number
    JobOpeningId?: number
}

export interface CandidateRoundDetailData {
    CandidateInterviewId?: number | null
    CandidateId?: number | null
    InterviewStage?: string | null
    InterviewerName?: string | null
    IsReviewSubmitted?: boolean | null
    CanSubmitReview?: boolean | null
    Recommend?: number | null
    Recommendation?: string | null
    Remark?: string | null
    InterviewReviewBy?: string | null
    InterviewReviewDate?: string | null
    InterviewDate?: string | null
    InterviewTime?: string | null
}

export interface CandidateData {
    CandidateId: number
    UniqueKey: string
    FullName: string
    Email?: string | null
    MobileNo?: string | null
    Photograph?: string | null
    ResumeUrl?: string | null
    Skills?: string | null
    Address?: string | null
    JobOpeningMasterId?: number | null
    SourceId?: string | number | null
    HighestQualification?: string | null
    IsReviewSubmitted?: boolean | null
    CanSubmitReview?: boolean | null
    UniversityInstitution?: string | null
    GraduationYear?: number | null
    PercentageCgpa?: number | null
    CurrentCompany?: string | null
    CurrentRole?: string | null
    YearsOfExperience?: number | null
    ReasonForChange?: string | null
    CurrentSalary?: string | number | null
    ExpectedSalary?: string | number | null
    NoticePeriod?: number | null
    ApplicationStatus?: string | null
    JobRoleName?: string | null
    DepartmentName?: string | null
    IsKeepHistory?: boolean | null
    CandidateRoundDetails?: CandidateRoundDetailData[] | null
    Recommend?: number | null
    Recommendation?: string | null
    Remark?: string | null
    InterviewReviewBy?: string | null
    InterviewReviewDate?: string | null
    InterviewerName?: string | null
    InterviewDate?: string | null
    InterviewTime?: string | null
    IsActive?: boolean | null
    IsDeleted?: boolean | null
    CreatedById?: number | null
    CreatedDate?: string | null
    ModifiedById?: number | null
    ModifiedDate?: string | null
    DeletedById?: number | null
    DeletedDate?: string | null
}

export interface CandidateRemarkData {
    CandidateRemarkId: number
    UniqueKey: string
    CandidateId: number
    Remark: string
    ApplicantStatus: string
    IsActive: boolean
    IsDeleted: boolean | null
    CreatedById: number
    CreatedBy?: string | null
    CreatedDate: string
    ModifiedById: number
    ModifiedDate: string | null
    CreatedByDesignationName: string | null
}

export interface CandidateApplicationTimelineData {
    Stage?: string | null
    CandidateId?: number
    CreatedDate?: string | null
    CreatedById?: number | null
    CreatedBy?: string | null
    ApplicantStatus?: string | null
    ModifiedDate?: string | null
}

export interface FilterWithPaginationCandidateRequest {
    ApplicationStatus?: string
    CandidateId?: number
    FullName?: string
    DepartmentId?: number
    JobRoleMasterId?: number
    CareerId?: number
    JobOpeningId?: number
    IsCheckPermission?: boolean
    KeepHistory?: boolean
    Stage?: string
}

export interface AddUpdateCandidateRemarkRequest {
    CandidateRemarkId: number
    UniqueKey: string
    CandidateId: number
    Remark: string
    ApplicantStatus: string
}

export interface FilterWithPaginationCandidateRemarkRequest {
    CandidateRemarkId: number
    CandidateId: number
}

export interface AddUpdateCandidateStageRequest {
    CandidateId: number
    UniqueKey: string
    ApplicantStatus: string
}

export interface FilterWithPaginationCandidateApplicationTimelineRequest {
    CandidateId: number
}

export type CandidateListResponse = ApiResponse<CandidateData[]>
export type CandidateRemarkSaveResponse = ApiResponse<number>
export type CandidateRemarkListResponse = ApiResponse<CandidateRemarkData[]>
export type CandidateStageSaveResponse = ApiResponse<number>
export type CandidateApplicationTimelineListResponse = ApiResponse<CandidateApplicationTimelineData[]>
export type CandidateApplicationStageListResponse = ApiResponse<CandidateApplicationStageData[]>
