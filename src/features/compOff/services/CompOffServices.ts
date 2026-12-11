import type { Failure } from '@/core/api/FailureResponse';
import type {
    FilterWithPaginationCompOff,
    AddUpdateCompOff,
    DeleteCompOffRequest,
    CompOffListResponse,
    CompOffSaveResponse,
    CompOffDeleteResponse,
    CompOffDatesResponse,
    FilterWithPaginationCompOffDatesRequest,
} from '@/features/compOff/models/compOffModel';

import * as E from 'fp-ts/Either';
import { CompOffDatasourceImpl } from '../datasources/CompOffDatasources';

const compOffDatasource = new CompOffDatasourceImpl();

export const compOffService = {

    apiCallPullCompOff: async (params: FilterWithPaginationCompOff, options?: { signal?: AbortSignal }): Promise<E.Either<Failure, CompOffListResponse>> => {

        try {
            return E.right(await compOffDatasource.pullCompOff(params, options?.signal));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },

    apiCallAddUpdateCompOff: async (params: AddUpdateCompOff): Promise<E.Either<Failure, CompOffSaveResponse>> => {

        try {

            return E.right(await compOffDatasource.addUpdateCompOff(params));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },

    apiCallDeleteCompOff: async (params: DeleteCompOffRequest): Promise<E.Either<Failure, CompOffDeleteResponse>> => {

        try {

            return E.right(await compOffDatasource.deleteCompOff(params));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },

    apiCallPullCompOffDates: async (params: FilterWithPaginationCompOffDatesRequest, options?: { signal?: AbortSignal }): Promise<E.Either<Failure, CompOffDatesResponse>> => {

        try {

            return E.right(await compOffDatasource.pullCompOffDates(params, options?.signal));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },
}
