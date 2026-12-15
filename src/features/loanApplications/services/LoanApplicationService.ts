import type { Failure } from "@/core/api/FailureResponse";
import * as E from 'fp-ts/Either';
import { LoanApplicationDatasourceImpl } from '@/features/loanApplications/datasources/LoanApplicationDatasource';
import type { FilterWithPaginationLoanApplicationRequest, LoanApplicationResponseListResponse } from "@/features/loanApplications/models/LoanApplicationModel";

const LoanApplicationDatasource = new LoanApplicationDatasourceImpl();

export const loanApplicationService = {

    apiCallPullLoanApplicationService: async (params: FilterWithPaginationLoanApplicationRequest, options?: { signal?: AbortSignal }): Promise<E.Either<Failure, LoanApplicationResponseListResponse>> => {

        try {

            return E.right(await LoanApplicationDatasource.pullLoanApplicationData(params, options?.signal));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },

}