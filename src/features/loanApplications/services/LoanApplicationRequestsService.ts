import type { Failure } from "@/core/api/FailureResponse";
import * as E from 'fp-ts/Either';
import { LoanApplicationRequestsDatasourceImpl } from '@/features/loanApplications/datasources/LoanApplicationRequestsDatasource'
import type { FilterWithPaginationLoanApplicationRequests, LoanApplicationRequestListResponse } from '@/features/loanApplications/models/LoanApplicationRequestsModel'

const LoanApplicationRequestsDatasource = new LoanApplicationRequestsDatasourceImpl();

export const loanApplicationRequestsService = {

    apiCallPullLoanApplicationService: async (params: FilterWithPaginationLoanApplicationRequests, options?: { signal?: AbortSignal }): Promise<E.Either<Failure, LoanApplicationRequestListResponse>> => {

        try {

            return E.right(await LoanApplicationRequestsDatasource.pullLoanApplicationRequestsData(params, options?.signal));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },

}