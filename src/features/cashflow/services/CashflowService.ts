import type { Failure } from '@/core/api/FailureResponse';
import { CashflowDatasourceImpl } from '@/features/cashflow/datasources/CashflowDatasource'
import type {
    FilterWithPaginationCashflowRequest,
    CashflowListResponse,
    CashflowSaveResponse,
    CashflowDeleteResponse,
    AddUpdateCashflowRequest,
    DeleteCashflowRequest
} from '@/features/cashflow/models/CashflowModel';

import * as E from 'fp-ts/Either';

const cashflowDatasource = new CashflowDatasourceImpl();

export const cashflowService = {

    apiCallPullCashflow: async (params: FilterWithPaginationCashflowRequest, options?: { signal?: AbortSignal }): Promise<E.Either<Failure, CashflowListResponse>> => {
        try {

            return E.right(await cashflowDatasource.pullCashflow(params, options?.signal));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },

    apiCallAddUpdateCashflow: async (params: AddUpdateCashflowRequest): Promise<E.Either<Failure, CashflowSaveResponse>> => {
        try {

            return E.right(await cashflowDatasource.addUpdateCashflow(params));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },

    apiCallDeleteCashflow: async (params: DeleteCashflowRequest): Promise<E.Either<Failure, CashflowDeleteResponse>> => {
        try {

            return E.right(await cashflowDatasource.deleteCashflow(params));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },

}