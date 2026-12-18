import baseClient from '@/core/config/baseClient'
import { TokenExpiredException } from '@/core/config/baseClientexceptions'
import { JobRoleMasterApi } from '@/features/hireSpace/JobRoleMaster/api/JobRoleMasterApi'
import type {
    FilterWithPaginationJobRoleMasterRequest,
    AddUpdateJobRoleMasterRequest,
    DeleteJobRoleMasterRequest,
    JobDepartmentListResponse,
    JobRoleMasterListResponse,
    JobRoleMasterSaveResponse,
    JobRoleMasterDeleteResponse
} from '@/features/hireSpace/JobRoleMaster/models/JobRoleMasterModel'

export abstract class JobRoleMasterDatasource {

    abstract pullJobDepartment(isCheckPermission?: boolean, signal?: AbortSignal): Promise<JobDepartmentListResponse>
    abstract pullJobRoleMaster(params: FilterWithPaginationJobRoleMasterRequest, signal?: AbortSignal): Promise<JobRoleMasterListResponse>
    abstract addUpdateJobRoleMaster(data: AddUpdateJobRoleMasterRequest): Promise<JobRoleMasterSaveResponse>
    abstract deleteJobRoleMaster(params: DeleteJobRoleMasterRequest): Promise<JobRoleMasterDeleteResponse>
}

export class JobRoleMasterDatasourceImpl implements JobRoleMasterDatasource {
    private get k3hHttpClient() {
        return baseClient
    }

    async pullJobDepartment(isCheckPermission?: boolean, signal?: AbortSignal): Promise<JobDepartmentListResponse> {
        try {
            const queryParams = new URLSearchParams()
            if (isCheckPermission !== undefined) {
                queryParams.append('IsCheckPermission', isCheckPermission.toString())
            }
            const queryString = queryParams.toString()
            const url = queryString
                ? `${JobRoleMasterApi.PULL_DEPARTMENTS}?${queryString}`
                : JobRoleMasterApi.PULL_DEPARTMENTS

            const response = await this.k3hHttpClient.getRequestWithAuthentication(
                url, { signal }
            )

            return response;
        } catch (error: any) {
            console.error('ERROR: PULL JOB DEPARTMENT :', error)

            if (error instanceof TokenExpiredException) {
                return await this.pullJobDepartment(isCheckPermission, signal)
            }
            throw error
        }
    }

    async pullJobRoleMaster(params: FilterWithPaginationJobRoleMasterRequest, signal?: AbortSignal): Promise<JobRoleMasterListResponse> {
        try {
            const queryParams = new URLSearchParams({
                pageSize: (params.PageSize ?? 10).toString(),
                pageNumber: (params.PageNumber ?? 1).toString(),
            })

            if (params.JobRoleId) queryParams.append('JobRoleId', params.JobRoleId.toString())
            if (params.DepartmentId) queryParams.append('DepartmentId', params.DepartmentId.toString())
            if (params.JobRoleName?.trim()) queryParams.append('JobRoleName', params.JobRoleName.trim())
            if (params.SortBy?.trim()) queryParams.append('SortBy', params.SortBy.trim())
            if (params.ExportType) queryParams.append('ExportType', params.ExportType)

            const response = await this.k3hHttpClient.getRequestWithAuthentication(
                `${JobRoleMasterApi.PULL}?${queryParams.toString()}`, { signal }
            )

            return response;

        } catch (error: any) {
            console.error('ERROR: PULL JOB ROLE MASTER :', error)

            if (error instanceof TokenExpiredException) {
                return await this.pullJobRoleMaster(params, signal)
            }
            throw error
        }
    }

    async addUpdateJobRoleMaster(params: AddUpdateJobRoleMasterRequest): Promise<JobRoleMasterSaveResponse> {
        try {
            const response = await this.k3hHttpClient.postRequestWithAuthentication(
                JobRoleMasterApi.ADD_UPDATE,
                params
            )

            return response;
        } catch (error) {
            console.error('ERROR: ADD UPDATE JOB ROLE MASTER :', error)

            if (error instanceof TokenExpiredException) {
                return await this.addUpdateJobRoleMaster(params)
            }
            throw error
        }
    }

    async deleteJobRoleMaster(params: DeleteJobRoleMasterRequest): Promise<JobRoleMasterDeleteResponse> {
        try {
            const queryParams = new URLSearchParams({
                JobRoleId: (params.JobRoleId ?? 0).toString(),
                UniqueKey: params.UniqueKey ?? '',
            })

            const response = await this.k3hHttpClient.deleteRequestWithAuthentication(
                `${JobRoleMasterApi.DELETE}?${queryParams.toString()}`
            )

            return response;
        } catch (error) {
            console.error('ERROR: DELETE JOB ROLE MASTER :', error)

            if (error instanceof TokenExpiredException) {
                return await this.deleteJobRoleMaster(params)
            }
            throw error
        }
    }
}
