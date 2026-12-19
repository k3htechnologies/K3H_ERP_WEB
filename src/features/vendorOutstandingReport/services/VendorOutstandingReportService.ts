import type { Failure } from "@/core/api/FailureResponse";
import * as E from 'fp-ts/Either';
import type { FilterWithPaginationVendorOutstandingReport, VendorOutstandingReportListResponse } from "@/features/vendorOutstandingReport/models/VendorOutstandingReportModel";
import { VendorOutstandingReportDatasourceImpl } from "@/features/vendorOutstandingReport/datasources/VendorOutstandingReportDataSource";

const vendorOutstandingReportDatasource = new VendorOutstandingReportDatasourceImpl

export const vendorOutstandingReportService = {
   
    apiCallPullVendorOutstandingReport: async (params: FilterWithPaginationVendorOutstandingReport, options?: { signal?: AbortSignal }): Promise<E.Either<Failure, VendorOutstandingReportListResponse>> => {
        try {
    
            return E.right(await vendorOutstandingReportDatasource.pullVendorOutstandingReport(params, options?.signal));
    
        } catch (error: any) {
    
            return E.left({ message: error.message, code: error.code });
    
        }
    },

}