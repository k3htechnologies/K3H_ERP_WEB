import type { Failure } from "@/core/api/FailureResponse";
import * as E from 'fp-ts/Either';
import type { AddUpdateSanctionLoanDetails, FilterWithPaginationLoanApplicationOverviewRequest, LoanApplicationOverviewListResponse } from '@/features/loanApplications/models/LoanApplicationOverviewModel';
import { LoanApplicationOverviewDatasourceImpl } from "@/features/loanApplications/datasources/LoanApplicationOverviewDatasource";

const LoanApplicationOverviewDatasource = new LoanApplicationOverviewDatasourceImpl();

export const loanApplicationService = {

    apiCallPullLoanApplicationOverviewService: async (params: FilterWithPaginationLoanApplicationOverviewRequest, options?: { signal?: AbortSignal }): Promise<E.Either<Failure, LoanApplicationOverviewListResponse>> => {

        try {

            return E.right(await LoanApplicationOverviewDatasource.pullLoanApplicationOverviewData(params, options?.signal));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },

    apiCallAddUpdateOverviewData: async (params: AddUpdateSanctionLoanDetails): Promise<E.Either<Failure, LoanApplicationOverviewListResponse>> => {
        try {

            return E.right(await LoanApplicationOverviewDatasource.addUpdateLoanApplicationOverview(params));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },
}