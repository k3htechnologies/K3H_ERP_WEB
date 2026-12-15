import type { Failure } from "@/core/api/FailureResponse";
import * as E from 'fp-ts/Either';
import { LoanApplicationRepaymentScheduleDatasourceImpl } from '@/features/loanApplications/datasources/LoanApplicationRepaymentScheduleDatasource';
import type { FilterWithPaginationLoanApplicationPaymentScheduleRequest, LoanApplicationPaymentScheduleListResponse } from "@/features/loanApplications/models/LoanApplicationPaymentScheduleModel";

const LoanApplicationRepaymentScheduleDatasource = new LoanApplicationRepaymentScheduleDatasourceImpl();

export const loanApplicationRepaymentScheduleService = {

    apiCallPullLoanApplicationRepaymentSchedule: async (params: FilterWithPaginationLoanApplicationPaymentScheduleRequest, options?: { signal?: AbortSignal }): Promise<E.Either<Failure, LoanApplicationPaymentScheduleListResponse>> => {

        try {

            return E.right(await LoanApplicationRepaymentScheduleDatasource.pullLoanApplicationRepaymentScheduleData(params, options?.signal));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },

}


