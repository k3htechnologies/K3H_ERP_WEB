import baseClient from "@/core/config/baseClient"
import { TokenExpiredException } from "@/core/config/baseClientexceptions"
import type { FilterWithPaginationLoanApplicationRequest, LoanApplicationResponseListResponse } from "@/features/loanApplications/models/LoanApplicationModel"
import { LoanApplicationsApi } from '@/features/loanApplications/api/LoanApplicationsApi'

export abstract class LoanApplicationDatasource {
    abstract pullLoanApplicationData(params: FilterWithPaginationLoanApplicationRequest, signal?: AbortSignal): Promise<LoanApplicationResponseListResponse>;
}

export class LoanApplicationDatasourceImpl implements LoanApplicationDatasource {

    private get k3hHttpClient() {
        return baseClient
    }

    async pullLoanApplicationData(params: FilterWithPaginationLoanApplicationRequest, signal?: AbortSignal): Promise<LoanApplicationResponseListResponse> {
        try {
            const queryParams = new URLSearchParams({
                pageSize: (params.PageSize ?? 10).toString(),
                pageNumber: (params.PageNumber ?? 1).toString(),
            })
            if (params.LoanId?.trim()) queryParams.append('LoanId', params.LoanId?.trim());
            if (params.EmployeeName?.trim()) queryParams.append('EmployeeName', params.EmployeeName?.trim());
            if (params.SortBy?.trim()) queryParams.append('SortBy', params.SortBy.trim());
            if (params.ExportType) queryParams.append('ExportType', params.ExportType);

            return await this.k3hHttpClient.getRequestWithAuthentication(`${LoanApplicationsApi.PULL}?${queryParams.toString()}`, { signal });

        } catch (error: any) {
            console.error('ERROR: PULL LOAN APPLICATION DATA :', error);

            if (error === TokenExpiredException) {
                await this.pullLoanApplicationData(params);
            }
            throw error
        }

    }

}
