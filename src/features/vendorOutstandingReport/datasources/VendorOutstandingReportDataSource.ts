import baseClient from "@/core/config/baseClient";
import { TokenExpiredException } from "@/core/config/baseClientexceptions";
import { VendorOutstandingReportApi } from "@/features/vendorOutstandingReport/api/VendorOutstandingReportApi";
import type { FilterWithPaginationVendorOutstandingReport, VendorOutstandingReportListResponse } from "@/features/vendorOutstandingReport/models/VendorOutstandingReportModel";

export abstract class VendorOutstandingReportDatasource {
    abstract pullVendorOutstandingReport(params: FilterWithPaginationVendorOutstandingReport, signal?: AbortSignal): Promise<VendorOutstandingReportListResponse>;
    
}

export class VendorOutstandingReportDatasourceImpl implements VendorOutstandingReportDatasource {
    
    private get k3hHttpClient() {
        return baseClient;
    }

    async pullVendorOutstandingReport(params: FilterWithPaginationVendorOutstandingReport, signal?: AbortSignal): Promise<VendorOutstandingReportListResponse> {
        try {
            const queryParams = new URLSearchParams({
                PageSize: (params.PageSize ?? 10).toString(),
                PageNumber: (params.PageNumber ?? 1).toString(),
            })

            if (params.ProjectId) queryParams.append("ProjectId", params.ProjectId.toString());
            if (params.SystemGeneratedCode) queryParams.append("SystemGeneratedCode", params.SystemGeneratedCode.trim());
            if (params.FromDate) queryParams.append("FromDate", params.FromDate.trim());
            if (params.ToDate) queryParams.append("ToDate", params.ToDate.trim());
            if (params.ProjectName?.trim()) queryParams.append('ProjectName', params.ProjectName.trim());
            if (params.VendorName?.trim()) queryParams.append('VendorName', params.VendorName.trim()); 
            if (params.CompanyName?.trim()) queryParams.append('CompanyName', params.CompanyName.trim()); 
            if (params.ExportType) queryParams.append("ExportType", params.ExportType);
            if (params.SortBy?.trim()) queryParams.append('SortBy', params.SortBy.trim());

            return await this.k3hHttpClient.getRequestWithAuthentication(`${VendorOutstandingReportApi.PULL}?${queryParams.toString()}`, { signal })
            
        } catch (error: any) {

            console.error('ERROR: PULL VENDOR OUTSTANDING REPORT :', error);

            if (error instanceof TokenExpiredException) {

                return await this.pullVendorOutstandingReport(params);
            }

            throw error
        }
    }
    
}