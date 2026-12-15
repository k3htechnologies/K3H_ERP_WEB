import baseClient from "@/core/config/baseClient"
import { TokenExpiredException } from "@/core/config/baseClientexceptions"
import type { AddUpdateSanctionLoanDetails, FilterWithPaginationLoanApplicationOverviewRequest, LoanApplicationOverviewListResponse, LoanApplicationOverviewSaveResponse } from "../models/LoanApplicationOverviewModel";
import { LoanApplicationsApi } from "@/features/loanApplications/api/LoanApplicationsApi";

export abstract class LoanApplicationOverviewDatasource {
    abstract pullLoanApplicationOverviewData(params: FilterWithPaginationLoanApplicationOverviewRequest, signal?: AbortSignal): Promise<LoanApplicationOverviewListResponse>;
    abstract addUpdateLoanApplicationOverview(data: AddUpdateSanctionLoanDetails): Promise<LoanApplicationOverviewSaveResponse>;
}

export class LoanApplicationOverviewDatasourceImpl implements LoanApplicationOverviewDatasource {

    private get k3hHttpClient() {
        return baseClient
    }

    async pullLoanApplicationOverviewData(params: FilterWithPaginationLoanApplicationOverviewRequest, signal?: AbortSignal): Promise<LoanApplicationOverviewListResponse> {
        try {
            const queryParams = new URLSearchParams({
                pageSize: (params.PageSize ?? 10).toString(),
                pageNumber: (params.PageNumber ?? 1).toString(),
            })
            if (params.LoanId?.trim()) queryParams.append('LoanId', params.LoanId?.trim());
            if (params.SortBy?.trim()) queryParams.append('SortBy', params.SortBy.trim());
            if (params.ExportType) queryParams.append('ExportType', params.ExportType);

            return await this.k3hHttpClient.getRequestWithAuthentication(`${LoanApplicationsApi.PULL_OVERVIEW}?${queryParams.toString()}`, { signal });

        } catch (error: any) {
            console.error('ERROR: PULL LOAN APPLICATION OVERVIEW DATA :', error);

            if (error === TokenExpiredException) {
                await this.pullLoanApplicationOverviewData(params);
            }
            throw error
        }
    }

    async addUpdateLoanApplicationOverview(params: AddUpdateSanctionLoanDetails): Promise<LoanApplicationOverviewSaveResponse> {

        try {
            const response = await this.k3hHttpClient.postRequestWithAuthentication(
                LoanApplicationsApi.ADD_UPDATE_OVERVIEW,
                params
            )

            return response
        } catch (error) {

            console.error('ERROR: ADD UPDATE LOAN APPLICATION SANCTION OVERVIEW:', error)

            if (error instanceof TokenExpiredException) {

                return await this.addUpdateLoanApplicationOverview(params);
            }
            throw error
        }
    }
}