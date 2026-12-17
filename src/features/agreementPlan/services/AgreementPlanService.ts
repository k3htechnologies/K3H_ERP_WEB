import type { Failure } from '@/core/api/FailureResponse';
import { AgreementPlanDatasourceImpl } from '@/features/agreementPlan/datasources/AgreementPlanDatasource';
import type { FilterWithPaginationAgreementPlanRequest, AgreementPlanListResponse, AgreementPlanSaveResponse, AgreementPlanBulkUploadResponse, DeleteAgreementPlanRequest, AgreementPlanDeleteResponse } from '@/features/agreementPlan/models/AgreementPlanModel';
import * as E from 'fp-ts/Either';

const agreementPlanDatasource = new AgreementPlanDatasourceImpl();

export const agreementPlanService = {

    apiCallPullAgreementPlan: async (params: FilterWithPaginationAgreementPlanRequest): Promise<E.Either<Failure, AgreementPlanListResponse>> => {

        try {

            return E.right(await agreementPlanDatasource.pullAgreementPlan(params));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },

    apiCallAddUpdateAgreementPlan: async (formData: FormData): Promise<E.Either<Failure, AgreementPlanSaveResponse>> => {
        try {

            return E.right(await agreementPlanDatasource.addUpdateAgreementPlan(formData));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },

    apiCallBulkUploadAgreementPlan: async (formData: FormData): Promise<E.Either<Failure, AgreementPlanBulkUploadResponse>> => {
        try {

            return E.right(await agreementPlanDatasource.bulkUploadAgreementPlan(formData));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },

    apiCallDeleteAgreementPlan: async (params: DeleteAgreementPlanRequest): Promise<E.Either<Failure, AgreementPlanDeleteResponse>> => {
        try {

            return E.right(await agreementPlanDatasource.deleteAgreementPlan(params));

        } catch (error: any) {

            return E.left({ message: error.message, code: error.code });

        }
    },

}