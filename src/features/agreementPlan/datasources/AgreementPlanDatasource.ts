import baseClient from '@/core/config/baseClient'
import { TokenExpiredException } from '@/core/config/baseClientexceptions'
import { AgreementPlanApi } from '@/features/agreementPlan/api/AgreementPlanApi'
import type { FilterWithPaginationAgreementPlanRequest, AgreementPlanListResponse, AgreementPlanSaveResponse, AgreementPlanBulkUploadResponse, DeleteAgreementPlanRequest, AgreementPlanDeleteResponse, } from '@/features/agreementPlan/models/AgreementPlanModel'

export abstract class AgreementPlanDatasource {
    abstract pullAgreementPlan(params: FilterWithPaginationAgreementPlanRequest): Promise<AgreementPlanListResponse>;
    abstract addUpdateAgreementPlan(formData: FormData): Promise<AgreementPlanSaveResponse>;
    abstract bulkUploadAgreementPlan(formData: FormData): Promise<AgreementPlanBulkUploadResponse>;
    abstract deleteAgreementPlan(params: DeleteAgreementPlanRequest): Promise<AgreementPlanDeleteResponse>;
}

export class AgreementPlanDatasourceImpl implements AgreementPlanDatasource {

    private get k3hHttpClient() {
        return baseClient
    }

    async pullAgreementPlan(params: FilterWithPaginationAgreementPlanRequest): Promise<AgreementPlanListResponse> {

        try {
            const queryParams = new URLSearchParams({
                PageSize: (params.PageSize ?? 10).toString(),
                PageNumber: (params.PageNumber ?? 1).toString(),
                IsCheckPermission: (params.IsCheckPermission ?? true).toString(),
            })

            if (params.ProjectId) queryParams.append('ProjectId', params.ProjectId.toString());
            if (params.AgreementPlanId) queryParams.append('AgreementPlanId', params.AgreementPlanId.toString());
            if (params.BuildingNumber?.trim()) queryParams.append('BuildingNumber', params.BuildingNumber.trim());
            if (params.Wing?.trim()) queryParams.append('Wing', params.Wing.trim());
            if (params.Floor?.trim()) queryParams.append('Floor', params.Floor.trim());
            if (params.Flat?.trim()) queryParams.append('Flat', params.Flat.trim());
            if (params.RERACarpetAreaSqFt) queryParams.append('RERACarpetAreaSqFt', params.RERACarpetAreaSqFt.toString());
            if (params.FlatConfiguration?.trim()) queryParams.append('FlatConfiguration', params.FlatConfiguration.trim());
            if (params.FlatType?.trim()) queryParams.append('FlatType', params.FlatType.trim());
            if (params.FlatStatus?.trim()) queryParams.append('FlatStatus', params.FlatStatus.trim());
            if (params.SortBy?.trim()) queryParams.append('SortBy', params.SortBy.trim());
            if (params.ExportType) queryParams.append('ExportType', params.ExportType);

            return await this.k3hHttpClient.getRequestWithAuthentication(`${AgreementPlanApi.PULL_AGREEMENT_PLAN}?${queryParams.toString()}`)

        } catch (error) {

            console.error('Error: Pull AGREEMENT PLAN:', error);

            if (error instanceof TokenExpiredException) {
                return await this.pullAgreementPlan(params);
            }

            throw error;
        }
    }

    async addUpdateAgreementPlan(formData: FormData): Promise<AgreementPlanSaveResponse> {

        try {
            return await this.k3hHttpClient.multipartRequestWithAuthentication(AgreementPlanApi.ADD_UPDATE_AGREEMENT_PLAN, formData)

        } catch (error) {

            console.error('Error: Add Update AGREEMENT PLAN:', error);

            if (error instanceof TokenExpiredException) {
                return await this.addUpdateAgreementPlan(formData);
            }

            throw error;
        }
    }

    async bulkUploadAgreementPlan(formData: FormData): Promise<AgreementPlanBulkUploadResponse> {

        try {

            return await this.k3hHttpClient.multipartRequestWithAuthentication(AgreementPlanApi.BULK_UPLOAD_AGREEMENT_PLAN, formData)

        } catch (error) {

            console.error('Error: Bulk Upload AGREEMENT PLAN:', error);

            if (error instanceof TokenExpiredException) {
                return await this.bulkUploadAgreementPlan(formData);
            }

            throw error;
        }
    }

    async deleteAgreementPlan(params: DeleteAgreementPlanRequest): Promise<AgreementPlanDeleteResponse> {

        try {

            const queryParams = new URLSearchParams({
                AgreementPlanId: (params.AgreementPlanId ?? 0).toString(),
                UniqueKey: params.UniqueKey ?? '',
                ProjectId: (params.ProjectId ?? 0).toString(),
            })

            return await this.k3hHttpClient.deleteRequestWithAuthentication(`${AgreementPlanApi.DELETE_AGREEMENT_PLAN}?${queryParams.toString()}`)


        } catch (error) {

            console.error('Error: Delete AGREEMENT PLAN:', error);

            if (error instanceof TokenExpiredException) {
                return await this.deleteAgreementPlan(params);
            }

            throw error;
        }
    }
}