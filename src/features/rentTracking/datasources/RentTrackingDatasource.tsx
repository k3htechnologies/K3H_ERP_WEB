
import baseClient from "@/core/config/baseClient";
import { TokenExpiredException } from "@/core/config/baseClientexceptions";
import type { DeleteRentTrackingRequest, FilterWithPaginationRentTracking, RentTrackingDeleteResponse, RentTrackingListResponse, RentTrackingSaveReponse } from "@/features/rentTracking/models/RentTrackingModel";
import { RentTrackingApi } from "@/features/rentTracking/api/RentTrackingApi";

export abstract class RentTrackingDatasource {
    abstract pullRentTrackingDocument(params: FilterWithPaginationRentTracking, signal?: AbortSignal): Promise<RentTrackingListResponse>;
}

export class RentTrackingDatasourceImpl implements RentTrackingDatasource {

    private get k3hHttpClient() {
        return baseClient;
    }

    async pullRentTrackingDocument(params: FilterWithPaginationRentTracking, signal?: AbortSignal): Promise<RentTrackingListResponse> {

        try {
            const queryParams = new URLSearchParams({
                PageSize: (params.PageSize ?? 10).toString(),
                PageNumber: (params.PageNumber ?? 1).toString(),
            });

            if (params.RentTrackingId) {
                queryParams.append("RentTrackingId", params.RentTrackingId.toString());
            }

            if (params.ProjectName?.trim()) { queryParams.append("ProjectName", params.ProjectName.trim()) }

            if (params.SortBy?.trim()) { queryParams.append("SortBy", params.SortBy.trim()) }

            if (params.ExportType) { queryParams.append("ExportType", params.ExportType) }

            return await this.k3hHttpClient.getRequestWithAuthentication(`${RentTrackingApi.PULL}?${queryParams.toString()}`, { signal });

        } catch (error) {

            if (error instanceof TokenExpiredException) {
                return await this.pullRentTrackingDocument(params, signal);
            }

            throw error;
        }

    }

    async addUpdateRentTrackingDocument(formData: FormData): Promise<RentTrackingSaveReponse> {
        try {

            const response = await this.k3hHttpClient.multipartRequestWithAuthentication(
                RentTrackingApi.ADD_UPDATE,
                formData
            )

            return response
        } catch (error) {

            console.error('ERROR: ADD UPDATE RENT TRACKING DATA :', error)

            if (error instanceof TokenExpiredException) {

                return await this.addUpdateRentTrackingDocument(formData);
            }
            throw error
        }
    }

    async deleteRentTrackingDocument(params: DeleteRentTrackingRequest): Promise<RentTrackingDeleteResponse> {
        try {
            const queryParams = new URLSearchParams({
                ApprovalDocumentId: (params.RentTrackingId ?? 0).toString(),
                Uniquekey: params.Uniquekey ?? '',
                projectId: (params.projectId ?? 0).toString(),
                ApprovalDocumentCategoryId: (params.RentTrackingRequestId ?? 0).toString(),

            })

            const response = await this.k3hHttpClient.deleteRequestWithAuthentication(
                `${RentTrackingApi.DELETE}?${queryParams.toString()}`
            )

            return response

        } catch (error) {

            console.error('ERROR: DELETE RENT TRACKUNG :', error)

            if (error instanceof TokenExpiredException) {

                return await this.deleteRentTrackingDocument(params);

            }
            throw error
        }
    }
}
