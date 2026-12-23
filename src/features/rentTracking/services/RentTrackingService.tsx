import type { Failure } from '@/core/api/FailureResponse';
import { RentTrackingDatasourceImpl } from '@/features/rentTracking/datasources/RentTrackingDatasource';
import type { DeleteRentTrackingRequest, FilterWithPaginationRentTracking, RentTrackingDeleteResponse, RentTrackingListResponse } from '@/features/rentTracking/models/RentTrackingModel';


import * as E from 'fp-ts/Either';

const rentTrackingDatasource = new RentTrackingDatasourceImpl();

export const rentTrackingService = {

    apiCallPullRentTrackingDocument: async (params: FilterWithPaginationRentTracking, options?: { signal?: AbortSignal }): Promise<E.Either<Failure, RentTrackingListResponse>> => {
        try {

            return E.right(await rentTrackingDatasource.pullRentTrackingDocument(params, options?.signal));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },

    apiCallAddUpdateRentTrackingDocument: async (formData: FormData): Promise<E.Either<Failure, RentTrackingListResponse>> => {
        try {

            return E.right(await rentTrackingDatasource.addUpdateRentTrackingDocument(formData));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },


    apiCallDeleteRentTrackingDocument: async (params: DeleteRentTrackingRequest): Promise<E.Either<Failure, RentTrackingDeleteResponse>> => {
        try {

            return E.right(await rentTrackingDatasource.deleteRentTrackingDocument(params));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },



}

