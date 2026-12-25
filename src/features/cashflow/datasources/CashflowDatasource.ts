import baseClient from '@/core/config/baseClient'
import { TokenExpiredException } from '@/core/config/baseClientexceptions'
import { CashflowApi } from '@/features/cashflow/api/CashflowApi'
import type {
    FilterWithPaginationCashflowRequest,
    CashflowListResponse,
    CashflowSaveResponse,
    CashflowDeleteResponse,
    AddUpdateCashflowRequest,
    DeleteCashflowRequest
} from '@/features/cashflow/models/CashflowModel'

export abstract class CashflowDatasource {

    abstract pullCashflow(params: FilterWithPaginationCashflowRequest, signal?: AbortSignal): Promise<CashflowListResponse>;
    abstract addUpdateCashflow(params: AddUpdateCashflowRequest): Promise<CashflowSaveResponse>;
    abstract deleteCashflow(params: DeleteCashflowRequest): Promise<CashflowDeleteResponse>;
}

export class CashflowDatasourceImpl implements CashflowDatasource {

    private get k3hHttpClient() {
        return baseClient
    }

    async pullCashflow(params: FilterWithPaginationCashflowRequest, signal?: AbortSignal): Promise<CashflowListResponse> {
        try {

            const queryParams = new URLSearchParams({
                PageSize: (params.PageSize ?? 10).toString(),
                PageNumber: (params.PageNumber ?? 1).toString(),
            })

            if (params.ProjectId) queryParams.append('ProjectId', params.ProjectId.toString());
            if (params.CashflowId) queryParams.append('CashflowId', params.CashflowId.toString());
            if (params.CashflowOption?.trim()) queryParams.append('CashflowOption', params.CashflowOption.trim());
            if (params.FromDate?.trim()) queryParams.append('FromDate', params.FromDate.trim());
            if (params.ToDate?.trim()) queryParams.append('ToDate', params.ToDate.trim());
            if (params.SortBy?.trim()) queryParams.append('SortBy', params.SortBy.trim());
            if (params.ExportType?.trim()) queryParams.append('ExportType', params.ExportType.trim());

            return await this.k3hHttpClient.getRequestWithAuthentication(`${CashflowApi.PULL}?${queryParams.toString()}`, { signal })


        } catch (error: any) {

            console.error('ERROR: PULL CASHFLOW :', error);

            if (error instanceof TokenExpiredException) {

                return await this.pullCashflow(params, signal);
            }

            throw error
        }
    }

    async addUpdateCashflow(params: AddUpdateCashflowRequest): Promise<CashflowSaveResponse> {
        try {

            return await this.k3hHttpClient.postRequestWithAuthentication(CashflowApi.ADD_UPDATE, params)


        } catch (error) {

            console.error('ERROR: ADD UPDATE CASHFLOW :', error);

            if (error instanceof TokenExpiredException) {

                return await this.addUpdateCashflow(params);
            }

            throw error
        }
    }

    async deleteCashflow(params: DeleteCashflowRequest): Promise<CashflowDeleteResponse> {
        try {

            const queryParams = new URLSearchParams({
                CashflowId: params.CashflowId.toString(),
                ProjectId: params.ProjectId.toString(),
            })

            if (params.Uniquekey?.trim()) queryParams.append('Uniquekey', params.Uniquekey.trim());

            return await this.k3hHttpClient.deleteRequestWithAuthentication(`${CashflowApi.DELETE}?${queryParams.toString()}`)

        } catch (error) {

            console.error('ERROR: DELETE CASHFLOW :', error);

            if (error instanceof TokenExpiredException) {

                return await this.deleteCashflow(params);
            }

            throw error
        }
    }

}