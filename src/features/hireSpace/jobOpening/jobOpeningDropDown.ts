import { JobRoleMasterService } from '@/features/hireSpace/JobRoleMaster/services/JobRoleMasterService';
import * as E from 'fp-ts/Either';
import { CandidateService } from './services/CandidateService';
import { JobOpeningService } from './services/JobOpeningService';

export const fetchJobOpeningDepartmentDropdown = async (params?: { isCheckPermission?: boolean }) => {
    try {
        const responseEither = await JobRoleMasterService.apiCallPullJobDepartment(params);

        if (E.isLeft(responseEither)) {
            return { totalNumberOfRecord: 0, itemList: [] as { id: string; label: string; count: number; totalRoles?: number; totalJobOpenings?: number }[] };
        }

        const apiResponse = responseEither.right;

        const itemList = (apiResponse?.Data || []).map((d: any) => ({
            id: String(d.DepartmentId),
            label: d.DepartmentName,
            count: d.TotalJobOpenings !== undefined ? d.TotalJobOpenings : d.TotalRoles,
            totalRoles: d.TotalRoles ?? 0,
            totalJobOpenings: d.TotalJobOpenings ?? 0,
        }));

        return {
            totalNumberOfRecord: apiResponse?.TotalNumberOfRecord ?? itemList.length,
            itemList
        };

    } catch {
        return { totalNumberOfRecord: 0, itemList: [] as { id: string; label: string; count: number; totalRoles?: number; totalJobOpenings?: number }[] };
    }
};

export const fetchJobOpeningJobTitleDropdown = async (
    pageNumber: number,
    params?: { value?: string; departmentId?: number },
) => {
    try {
        const responseEither = await JobRoleMasterService.apiCallPullJobRoleMaster({
            PageSize: 20,
            PageNumber: pageNumber,
            DepartmentId: params?.departmentId,
            JobRoleName: params?.value,
        });

        if (E.isLeft(responseEither)) {
            return { totalNumberOfRecord: 0, itemList: [] as { label: string; value: string }[] };
        }

        const apiResponse = responseEither.right;

        const itemList = (apiResponse?.Data || []).map((d) => ({
            label: d.RoleName,
            value: String(d.JobRoleId),
            RoleDescription: d.RoleDescription,
            RoleResponsibility: d.RoleResponsibility,
            JobRequirement: d.JobRequirement,
            RoleQualification: d.RoleQualification,
            RoleSkills: d.RoleSkills,
        }));

        return {
            totalNumberOfRecord: apiResponse?.TotalNumberOfRecord ?? itemList.length,
            itemList,
        };

    } catch {
        return { totalNumberOfRecord: 0, itemList: [] as { label: string; value: string }[] };
    }
};

export const fetchJobOpeningMasterDropdown = async (
    pageNumber: number,
    params?: { value?: string; departmentId?: number },
) => {
    try {
        const responseEither = await JobOpeningService.apiCallPullJobOpening({
            PageSize: 20,
            PageNumber: pageNumber,
            DepartmentMasterId: params?.departmentId,
            RoleName: params?.value,
            ShowAll: true,
            JobRoleStatus: true,
        });

        if (E.isLeft(responseEither)) {
            return { totalNumberOfRecord: 0, itemList: [] as { label: string; value: string }[] };
        }

        const apiResponse = responseEither.right;

        const itemList = (apiResponse?.Data || []).map((d) => ({
            label: d.JobRoleName || '',
            value: String(d.JobOpeningMasterId),
            JobRoleMasterId: d.JobRoleMasterId,
            DepartmentMasterId: d.DepartmentMasterId,
            DepartmentName: d.DepartmentName || '',
            JobRoleName: d.JobRoleName || '',
        }));

        return {
            totalNumberOfRecord: apiResponse?.TotalNumberOfRecord ?? itemList.length,
            itemList,
        };

    } catch {
        return { totalNumberOfRecord: 0, itemList: [] as { label: string; value: string }[] };
    }
};

export const fetchCandidateDropdown = async (
    _pageNumber: number,
    params?: {
        value?: string
        jobOpeningId?: number
        departmentId?: number
    },
) => {
    try {
        const responseEither = await CandidateService.apiCallPullCandidate({
            FullName: params?.value,
            JobOpeningId: params?.jobOpeningId,
            DepartmentId: params?.departmentId,
        });

        if (E.isLeft(responseEither)) {
            return { totalNumberOfRecord: 0, itemList: [] as { label: string; value: string }[] };
        }

        const apiResponse = responseEither.right;

        const itemList = (apiResponse?.Data || []).map((d) => ({
            label: d.FullName,
            value: String(d.CandidateId),
            CurrentRole: d.CurrentRole,
            Email: d.Email,
            ApplicationStatus: d.ApplicationStatus,
        }));

        return {
            totalNumberOfRecord: apiResponse?.TotalNumberOfRecord ?? itemList.length,
            itemList,
        };

    } catch {
        return { totalNumberOfRecord: 0, itemList: [] as { label: string; value: string }[] };
    }
};
