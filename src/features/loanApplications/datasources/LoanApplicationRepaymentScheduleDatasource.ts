import baseClient from "@/core/config/baseClient"
import { TokenExpiredException } from "@/core/config/baseClientexceptions"
import type { FilterWithPaginationLoanApplicationPaymentScheduleRequest, LoanApplicationPaymentScheduleListResponse } from '@/features/loanApplications/models/LoanApplicationPaymentScheduleModel'
import { LoanApplicationsApi } from '@/features/loanApplications/api/LoanApplicationsApi'

export abstract class LoanApplicationRepaymentScheduleDatasource {
    abstract pullLoanApplicationRepaymentScheduleData(params: FilterWithPaginationLoanApplicationPaymentScheduleRequest, signal?: AbortSignal): Promise<LoanApplicationPaymentScheduleListResponse>;
}

export class LoanApplicationRepaymentScheduleDatasourceImpl implements LoanApplicationRepaymentScheduleDatasource {

    private get k3hHttpClient() {
        return baseClient
    }

    async pullLoanApplicationRepaymentScheduleData(params: FilterWithPaginationLoanApplicationPaymentScheduleRequest, signal?: AbortSignal): Promise<LoanApplicationPaymentScheduleListResponse> {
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
            console.error('ERROR: PULL LOAN APPLICATION REPAYMENT SCHEDULE DATA :', error);

            if (error === TokenExpiredException) {
                await this.pullLoanApplicationRepaymentScheduleData(params);
            }
            throw error
        }

    }
}
