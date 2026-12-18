export const CandidateInterviewApi = {
    PULL: '/CandidateProcess/PullCandidateInterview',
    ADD_UPDATE: '/CandidateProcess/ScheduleInterview',
    PULL_TIMELINE: '/CandidateProcess/PullCandidateApplicationTimeline',
    PULL_STAGE: '/CandidateProcess/PullCandidateApplicationStage',
    ADD_UPDATE_INTERVIEWER_REVIEW: '/CandidateProcess/AddUpdateInterviewerReview',
} as const

export type CandidateInterviewApiKeys = keyof typeof CandidateInterviewApi
