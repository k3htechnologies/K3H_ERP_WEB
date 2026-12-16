import type { Failure } from '@/core/api/FailureResponse'
import { CandidateInterviewDatasourceImpl } from '@/features/hireSpace/jobOpening/datasources/CandidateInterviewDatasource'
import type {
    FilterWithPaginationCandidateInterviewRequest,
    CandidateInterviewListResponse,
    CandidateInterviewSaveResponse,
    AddUpdateCandidateInterviewRequest,
    AddUpdateInterviewerReviewRequest,
    AddUpdateInterviewerReviewResponse,
} from '@/features/hireSpace/jobOpening/models/CandidateInterviewModel'
import type {
    CandidateApplicationStageListResponse,
    CandidateApplicationTimelineListResponse,
    FilterWithPaginationCandidateApplicationStageRequest,
    FilterWithPaginationCandidateApplicationTimelineRequest,
} from '@/features/hireSpace/jobOpening/models/CandidateModel'
import * as E from 'fp-ts/Either'

const candidateInterviewDatasource = new CandidateInterviewDatasourceImpl()

export const CandidateInterviewService = {

    apiCallPullCandidateInterview: async (params: FilterWithPaginationCandidateInterviewRequest, options?: { signal?: AbortSignal }): Promise<E.Either<Failure, CandidateInterviewListResponse>> => {
        try {

            return E.right(await candidateInterviewDatasource.pullCandidateInterview(params, options?.signal))

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code })

        }
    },

    apiCallAddUpdateCandidateInterview: async (params: AddUpdateCandidateInterviewRequest): Promise<E.Either<Failure, CandidateInterviewSaveResponse>> => {
        try {

            return E.right(await candidateInterviewDatasource.addUpdateCandidateInterview(params))

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code })

        }
    },

    apiCallPullCandidateApplicationStage: async (
        params: FilterWithPaginationCandidateApplicationStageRequest,
        options?: { signal?: AbortSignal },
    ): Promise<E.Either<Failure, CandidateApplicationStageListResponse>> => {
        try {

            return E.right(await candidateInterviewDatasource.pullCandidateApplicationStage(params, options?.signal))

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code })

        }
    },

    apiCallPullCandidateApplicationTimeline: async (
        params: FilterWithPaginationCandidateApplicationTimelineRequest,
        options?: { signal?: AbortSignal },
    ): Promise<E.Either<Failure, CandidateApplicationTimelineListResponse>> => {
        try {

            return E.right(await candidateInterviewDatasource.pullCandidateApplicationTimeline(params, options?.signal))

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code })

        }
    },

    apiCallAddUpdateInterviewerReview: async (
        params: AddUpdateInterviewerReviewRequest
    ): Promise<E.Either<Failure, AddUpdateInterviewerReviewResponse>> => {
        try {
            return E.right(await candidateInterviewDatasource.addUpdateInterviewerReview(params))
        } catch (error: any) {
            return E.left({ message: error.message, code: error.code })
        }
    },
}
