import baseClient from '@/core/config/baseClient'
import { TokenExpiredException } from '@/core/config/baseClientexceptions'
import { CompOffApi } from '@/features/compOff/api/CompOffApi'
import type {
    FilterWithPaginationCompOff,
    AddUpdateCompOff,
    DeleteCompOffRequest,
    CompOffListResponse,
    CompOffSaveResponse,
    CompOffDeleteResponse,
    CompOffDatesResponse,
    FilterWithPaginationCompOffDatesRequest,
} from '@/features/compOff/models/compOffModel'
export abstract class CompOffDatasource {
    abstract pullCompOff(params: FilterWithPaginationCompOff, signal?: AbortSignal): Promise<CompOffListResponse>;
    abstract addUpdateCompOff(data: AddUpdateCompOff): Promise<CompOffSaveResponse>;
    abstract deleteCompOff(params: DeleteCompOffRequest): Promise<CompOffDeleteResponse>;
    abstract pullCompOffDates(params: FilterWithPaginationCompOffDatesRequest, signal?: AbortSignal): Promise<CompOffDatesResponse>;
}
export class CompOffDatasourceImpl implements CompOffDatasource {
    private get k3hHttpClient() {
        return baseClient
    }

    async pullCompOff(params: FilterWithPaginationCompOff, signal?: AbortSignal): Promise<CompOffListResponse> {

        try {
            const queryParams = new URLSearchParams({
                PageSize: (params.PageSize ?? 10).toString(),
                PageNumber: (params.PageNumber ?? 1).toString(),
                CompOffId: (params.CompOffId ?? 0).toString(),
            })

            if (params.Reason) queryParams.append('Reason', params.Reason.trim());
            if (params.EmployeeId) queryParams.append('EmployeeId', params.EmployeeId.toString());
            if (params.EmployeeName) queryParams.append('EmployeeName', params.EmployeeName.trim());
            if (params.StartDate) queryParams.append('StartDate', params.StartDate.trim());
            if (params.EndDate) queryParams.append('EndDate', params.EndDate.trim());
            if (params.IsReport) queryParams.append('IsReport', params.IsReport.toString());
            if (params.CanApprove) queryParams.append('CanApprove', params.CanApprove.toString())
            if (params.SortBy) queryParams.append('SortBy', params.SortBy.trim());
            if (params.ExportType) queryParams.append('ExportType', params.ExportType);

            const response = await this.k3hHttpClient.getRequestWithAuthentication(
                `${CompOffApi.PULL}?${queryParams.toString()}`, { signal }
            )

            return response;

        } catch (error: any) {

            console.error('ERROR: PULL COMP OFF :', error);

            if (error instanceof TokenExpiredException) {

                return await this.pullCompOff(params);
            }

            throw error
        }
    }

    async addUpdateCompOff(params: AddUpdateCompOff): Promise<CompOffSaveResponse> {

        try {
            const response = await this.k3hHttpClient.postRequestWithAuthentication(
                CompOffApi.ADD_UPDATE,
                params
            )

            return response;

        } catch (error) {

            console.error('ERROR: ADD UPDATE COMP OFF :', error)

            if (error instanceof TokenExpiredException) {

                return await this.addUpdateCompOff(params);
            }
            throw error
        }
    }

    async deleteCompOff(params: DeleteCompOffRequest): Promise<CompOffDeleteResponse> {

        try {
            const queryParams = new URLSearchParams({
                CompOffId: (params.CompOffId ?? 0).toString(),
                Uniquekey: (params.Uniquekey ?? "")
            });

            const response = await this.k3hHttpClient.deleteRequestWithAuthentication(
                `${CompOffApi.DELETE}?${queryParams.toString()}`
            )

            return response;

        } catch (error) {

            console.error('ERROR: DELETE COMP OFF :', error)

            if (error instanceof TokenExpiredException) {

                return await this.deleteCompOff(params);
            }
            throw error
        }
    }

    async pullCompOffDates(params: FilterWithPaginationCompOffDatesRequest, signal?: AbortSignal): Promise<CompOffDatesResponse> {

        try {
            const queryParams = new URLSearchParams({
                PageSize: params.PageSize.toString(),
                PageNumber: params.PageNumber.toString(),
            });

            if (params.EmployeeId) queryParams.append('EmployeeId', params.EmployeeId.toString());
            if (params.StartDate) queryParams.append('StartDate', params.StartDate.trim());
            if (params.EndDate) queryParams.append('EndDate', params.EndDate.trim());
            if (params.ExportType) queryParams.append('ExportType', params.ExportType);

            const response = await this.k3hHttpClient.getRequestWithAuthentication(
                `${CompOffApi.PULL_COMP_OFF_DATES}?${queryParams.toString()}`, { signal }
            )

            return response;

        } catch (error: any) {

            console.error('ERROR: PULL COMP OFF DATES :', error);

            if (error instanceof TokenExpiredException) {

                return await this.pullCompOffDates(params);
            }
            throw error
        }
    }
}