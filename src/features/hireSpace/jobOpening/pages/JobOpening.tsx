import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as E from 'fp-ts/Either';
import { Briefcase, Clock3, Edit, MapPin, Trash2 } from 'lucide-react';

import {
  ACTIVE_INACTIVE_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  EXPERIENCE_RANGE_OPTIONS,
  WORK_MODE_OPTIONS,
} from '@/core/constants';
import { useDebouncedCallback } from '@/core/hooks/useDebouncedCallback';
import { usePagination } from '@/core/hooks/usePagination';
import { useToast } from '@/core/hooks/useToast';
import { runApiWithLoader } from '@/core/utils';
import { formatDate_dd_MonthName_yy_hh_mm } from '@/core/utils/dateFormat';
import { handleExportFile } from '@/core/utils/exportFile';
import { updateFilter } from '@/core/utils/filterHelper';
import { Loader } from '@/core/utils/loader';
import { fetchJobOpeningDepartmentDropdown } from '@/features/hireSpace/jobOpening/jobOpeningDropDown';
import { getExperienceRangeLabel } from '@/features/hireSpace/jobOpening/utils/jobOpeningUtils';
import { useJobOpeningListState } from '@/features/hireSpace/jobOpening/context/JobOpeningListStateContext';
import type {
  DeleteJobOpeningRequest,
  FilterWithPaginationJobOpeningRequest,
  JobOpeningData,
} from '@/features/hireSpace/jobOpening/models/JobOpeningModel';
import { JobOpeningService } from '@/features/hireSpace/jobOpening/services/JobOpeningService';
import { useMenuPermissions } from '@/features/menu/hooks/useMenuPermissions';
import type { FilterInfo } from '@/ui/components/DataTable/DataTable';
import { SinglePageSelection } from '@/ui/components/DropDown/SinglePageSelection';
import { Modal } from '@/ui/components/Modal/Modal';
import NoDataView from '@/ui/components/NoDataView/NoDataView';
import TableActionToolbar from '@/ui/components/TableAction/TableActionToolbar';
import Tabs, { type TabItem } from '@/ui/components/Tab/Tab';
import TooltipText from '@/ui/components/Tooltip/TooltipText';
import { Button, Input } from '@/ui/components/forms';
import { DeleteDialog } from '@/ui/components/forms/DeleteDialog';

interface DepartmentTabItem extends TabItem {
  totalRoles?: number;
}

const formatAuditByDate = (name?: string | null, date?: string | null): string =>
  [name?.trim(), formatDate_dd_MonthName_yy_hh_mm(date || '')].filter(Boolean).join(' - ') || '-';

export const JobOpening: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { pagination, setPagination } = usePagination(20);
  const { canAction, canExport } = useMenuPermissions('/jobOpenings');
  const { listState, updateListState } = useJobOpeningListState();
  const { searchTerm, filters, departmentId, departmentName } = listState;

  const [departmentTabList, setDepartmentTabList] = useState<DepartmentTabItem[]>([]);
  const [jobOpeningList, setJobOpeningList] = useState<JobOpeningData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [isFetchingMoreJobOpening, setIsFetchingMoreJobOpening] = useState(false);
  const [showFilterPopup, setShowFilterPopup] = useState(false);
  const [tempFilters, setTempFilters] = useState<FilterInfo>({});
  const [isConfirmationDialogBoxOpen, setIsConfirmationDialogBoxOpen] = useState(false);
  const [deleteJobOpeningDetailsData, setDeleteJobOpeningDetailsData] = useState<JobOpeningData | null>(null);

  const loadJobOpening = async (pageNumber: number, filterParams: FilterInfo, searchtext?: string) => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const isAllDepartments = departmentId === 0;
        const jobRoleStatus =
          filterParams.Status === 'Active'
            ? true
            : filterParams.Status === 'Inactive'
              ? false
              : undefined;

        const params: FilterWithPaginationJobOpeningRequest = {
          PageNumber: pageNumber,
          PageSize: pagination.pageSize,
          DepartmentMasterId: isAllDepartments ? undefined : departmentId,
          ShowAll: jobRoleStatus !== undefined ? false : true,
          WorkMode: filterParams.WorkMode,
          EmploymentType: filterParams.EmploymentType,
          RoleName: searchtext || filterParams.RoleName,
          ExperienceYears: filterParams.ExperienceYears,
          JobRoleStatus: jobRoleStatus,
        };

        const response = await JobOpeningService.apiCallPullJobOpening(params);

        if (E.isRight(response)) {
          setJobOpeningList((prev) =>
            pageNumber === 1
              ? response.right.Data
              : [...prev, ...response.right.Data],
          );

          setPagination({
            currentPage: pageNumber,
            totalRecords: response.right.TotalNumberOfRecord,
            totalPages: Math.ceil(response.right.TotalNumberOfRecord / pagination.pageSize),
          });
        } else {
          addToast({ type: 'error', title: response.left.message });
        }

        return response;
      },
      undefined,
      (error: any) => addToast({ type: 'error', title: error.message }),
      undefined,
      'Loading Job Openings',
    );
  };

  const loadDepartments = async () => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const response = await fetchJobOpeningDepartmentDropdown();

        const totalCount = response.itemList.reduce(
          (sum, dept) => sum + (dept.totalJobOpenings ?? 0),
          0,
        );
        const totalRolesCount = response.itemList.reduce(
          (sum, dept) => sum + (dept.totalRoles ?? 0),
          0,
        );

        setDepartmentTabList([
          { id: '0', label: 'All Openings', count: totalCount, totalRoles: totalRolesCount },
          ...response.itemList.map((dept) => ({
            id: dept.id,
            label: dept.label,
            count: dept.totalJobOpenings ?? 0,
            totalRoles: dept.totalRoles ?? 0,
          })),
        ]);

        if (!departmentName) {
          const currentDept = response.itemList.find((d) => Number(d.id) === departmentId);
          updateListState({
            departmentName: departmentId === 0 ? 'All Openings' : (currentDept?.label || 'All Openings'),
          });
        }

        return response;
      },
      undefined,
      (error: any) => addToast({ type: 'error', title: error.message }),
      undefined,
      'Loading Departments',
    );
  };

  const handleJobOpeningListScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const threshold = 60;

    if (el.scrollHeight - el.scrollTop <= el.clientHeight + threshold) {
      if (pagination.currentPage < pagination.totalPages && !isFetchingMoreJobOpening) {
        const nextPage = pagination.currentPage + 1;

        setIsFetchingMoreJobOpening(true);
        loadJobOpening(nextPage, filters, searchTerm.trim()).finally(() =>
          setIsFetchingMoreJobOpening(false),
        );
      }
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  useEffect(() => {
    loadJobOpening(1, filters, searchTerm.trim());
  }, [departmentId, filters]);

  const debouncedSearch = useDebouncedCallback((value: string) => {
    searchJobOpening(value);
  }, 350);

  useEffect(() => {
    return () => {
      debouncedSearch.cancel?.();
    };
  }, [debouncedSearch]);

  const searchJobOpening = async (searchValue: string) => {
    updateListState({ searchTerm: searchValue });
    await loadJobOpening(1, filters, searchValue.trim());
  };

  const clearSearchJobOpening = () => {
    debouncedSearch.cancel?.();
    updateListState({ searchTerm: '', filters: {} });
    setTempFilters({});
    loadJobOpening(1, {});
  };

  const handleViewJobOpening = (jobOpening: JobOpeningData) => {
    if (!jobOpening.TotalApplications) {
      addToast({ type: 'error', title: 'No application is present' });
      return;
    }

    updateListState({
      departmentId: jobOpening.DepartmentMasterId,
      departmentName: jobOpening.DepartmentName || '',
      jobOpeningMasterId: jobOpening.JobOpeningMasterId,
      jobRoleMasterId: jobOpening.JobRoleMasterId,
      jobRoleName: jobOpening.JobRoleName || '',
    });
    navigate('/jobOpenings/JobApplicationDetails');
  };

  const handleAddJobOpening = () => {
    const selectedDepartment = departmentTabList.find((tab) => Number(tab.id) === departmentId);
    if (selectedDepartment && (selectedDepartment.totalRoles ?? 0) === 0) {
      return;
    }

    updateListState({
      departmentId,
      departmentName: selectedDepartment?.label || departmentName || 'All Openings',
      totalApplications: 0,
    });
    navigate('/jobOpenings/add');
  };

  const handleEditJobOpening = (jobOpening: JobOpeningData) => {
    updateListState({
      totalApplications: jobOpening.TotalApplications ?? 0,
    });
    navigate(`/jobOpenings/add/${jobOpening.JobOpeningMasterId}`);
  };

  const handleDepartmentChange = (tab: TabItem) => {
    const nextDepartmentId = Number(tab.id);
    if (nextDepartmentId === departmentId) return;

    setJobOpeningList([]);
    updateListState({
      departmentId: nextDepartmentId,
      departmentName: tab.label,
    });
  };

  const handleConfirmationDialogBoxOpen = (jobOpening: JobOpeningData) => {
    setDeleteJobOpeningDetailsData(jobOpening);
    setIsConfirmationDialogBoxOpen(true);
  };

  const applyFilters = () => {
    updateListState({ filters: tempFilters });
    loadJobOpening(1, tempFilters);
    setShowFilterPopup(false);
  };

  const clearFilters = () => {
    setTempFilters({});
    updateListState({ filters: {} });
    loadJobOpening(1, {});
  };

  const handleFilterChange = (key: string, value: string) => {
    setTempFilters((prev) => updateFilter(prev, key, value));
  };

  const handleDeleteJobOpening = async () => {
    if (!deleteJobOpeningDetailsData) return;

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const params: DeleteJobOpeningRequest = {
          JobOpeningMasterId: deleteJobOpeningDetailsData.JobOpeningMasterId,
          UniqueKey: deleteJobOpeningDetailsData.UniqueKey,
        };

        const response = await JobOpeningService.apiCallDeleteJobOpening(params);

        if (E.isRight(response)) {
          setJobOpeningList((prevData) =>
            prevData.filter((item) => item.JobOpeningMasterId !== deleteJobOpeningDetailsData.JobOpeningMasterId),
          );

          setPagination({
            currentPage: pagination.currentPage,
            totalRecords: pagination.totalRecords - 1,
            totalPages: Math.ceil((pagination.totalRecords - 1) / pagination.pageSize),
          });

          addToast({ type: 'success', title: response.right.SuccessMessage[0] });
          setIsConfirmationDialogBoxOpen(false);
          setDeleteJobOpeningDetailsData(null);
          await loadDepartments();
        } else {
          addToast({ type: 'error', title: response.left.message });
          setIsConfirmationDialogBoxOpen(false);
        }

        return response;
      },
      undefined,
      (error: any) => {
        addToast({ type: 'error', title: error.message });
        setIsConfirmationDialogBoxOpen(false);
      },
      undefined,
      'Delete Job Opening',
    );
  };

  const handleExportJobOpening = async (exportType: 'Excel' | 'PDF') => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const isAllDepartments = departmentId === 0;
        const jobRoleStatus =
          filters.Status === 'Active'
            ? true
            : filters.Status === 'Inactive'
              ? false
              : undefined;

        const params: FilterWithPaginationJobOpeningRequest = {
          PageNumber: 1,
          PageSize: pagination.totalRecords,
          DepartmentMasterId: isAllDepartments ? undefined : departmentId,
          ShowAll: jobRoleStatus !== undefined ? false : isAllDepartments ? true : undefined,
          WorkMode: filters.WorkMode,
          EmploymentType: filters.EmploymentType,
          RoleName: searchTerm.trim() || filters.RoleName,
          ExportType: exportType,
          ExperienceYears: filters.ExperienceYears,
          JobRoleStatus: jobRoleStatus,
        };

        const response = await JobOpeningService.apiCallPullJobOpening(params);

        handleExportFile(response, exportType, 'Job Opening', addToast);
        return response;
      },
      undefined,
      (error: any) => addToast({ type: 'error', title: error.message }),
      undefined,
      'Exporting Job Openings',
    );
  };

  const selectedDepartment = departmentTabList.find((tab) => Number(tab.id) === departmentId);
  const isAddButtonVisible =
    canAction && (selectedDepartment ? (selectedDepartment.totalRoles ?? 0) > 0 : true);

  return (
    <div className="bg-[#F9FAFB] rounded-lg shadow-sm border border-gray-200 p-5">
      <Loader loading={isLoading} title={loadingMessage}>
        <div />
      </Loader>

      <TableActionToolbar
        searchTerm={searchTerm}
        searchPlaceholder="Search By Job Opening"
        onSearchChange={(v) => {
          updateListState({ searchTerm: v });
          debouncedSearch(v);
        }}
        onClearSearch={clearSearchJobOpening}
        filters={filters}
        onOpenFilter={() => {
          setTempFilters(filters);
          setShowFilterPopup(true);
        }}
        addTitle="Add"
        onAdd={handleAddJobOpening}
        isShowAddButton={isAddButtonVisible}
        isShowExportButton={canExport && jobOpeningList.length !== 0}
        onExportExcel={() => handleExportJobOpening('Excel')}
        onExportPdf={() => handleExportJobOpening('PDF')}
        exportLoading={isLoading}
      />

      {departmentTabList.length === 0 && !isLoading ? (
        <div className="flex min-h-[350px] items-center justify-center">
          <NoDataView message="No Departments Found" />
        </div>
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-4">
          <div className="bg-white min-w-0 lg:col-span-1">
            <aside className="flex h-full flex-col rounded-lg border border-gray-200 p-4">
              <h2 className="shrink-0 pb-3 text-base font-semibold text-gray-900">Department</h2>
              <Tabs
                tabs={departmentTabList}
                defaultActive={String(departmentId)}
                isvertical
                onTabChange={handleDepartmentChange}
              />
            </aside>
          </div>

          <div className="min-w-0 lg:col-span-3">
            <div className="flex h-full flex-col bg-white p-5 rounded-md border border-gray-200">
              <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-gray-900">
                    {departmentName || 'All Openings'}
                  </h2>
                </div>
              </div>
              <div
                className={`thin-scroll min-h-0 flex-1 overflow-y-auto pr-1 ${jobOpeningList.length === 0 && !isLoading
                  ? 'flex items-center justify-center'
                  : 'space-y-3'
                  }`}
                onScroll={handleJobOpeningListScroll}
                style={{ maxHeight: '65vh', minHeight: '300px' }}
              >
                {jobOpeningList.length === 0 && !isLoading ? (
                  <NoDataView message="No Job Openings Found" />
                ) : (
                  jobOpeningList.map((jobOpening) => {
                    return (
                      <div
                        key={jobOpening.JobOpeningMasterId}
                        className="rounded-lg border border-gray-200 bg-white p-4 mb-4 transition hover:shadow"
                      >
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 flex-1 items-center gap-2">
                              <div className="min-w-0 w-fit max-w-[560px]">
                                <TooltipText
                                  text={jobOpening.JobRoleName}
                                  maxWidth="560px"
                                  tooltipThreshold={48}
                                  onClick={() => handleViewJobOpening(jobOpening)}
                                />
                              </div>
                              <span className="inline-block shrink-0 rounded-full bg-blue-100 px-2 py-1 text-xs font-medium whitespace-nowrap text-blue-800">
                                {jobOpening.DepartmentName}
                              </span>
                              <span
                                className={`inline-block shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap uppercase ${jobOpening.JobRoleStatus
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-gray-100 text-gray-600'
                                  }`}
                              >
                                {jobOpening.JobRoleStatus ? 'Active' : 'Inactive'}
                              </span>
                            </div>

                            {canAction && (
                              <div className="flex shrink-0 items-center gap-1">
                                <Button
                                  color="transparent"
                                  size="sm"
                                  isborderRadius
                                  title="Edit"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditJobOpening(jobOpening);
                                  }}
                                >
                                  <Edit className="h-4 w-4 text-blue-700" />
                                </Button>
                                <Button
                                  color="transparent"
                                  size="sm"
                                  isborderRadius
                                  title="Delete"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleConfirmationDialogBoxOpen(jobOpening);
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              </div>
                            )}
                          </div>

                          <p className="text-sm text-gray-600">
                            Total Openings : <span className="font-bold"> {jobOpening.NumberOfOpenings}</span>
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                              <span className="flex items-center gap-2">
                                <Briefcase className="h-4 w-4 shrink-0 text-gray-400" />
                                {getExperienceRangeLabel(jobOpening.ExperienceYears) + " Years"}
                              </span>
                              <span className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 shrink-0 text-gray-400" />
                                {jobOpening.WorkMode}
                              </span>
                              <span className="flex items-center gap-2">
                                <Clock3 className="h-4 w-4 shrink-0 text-gray-400" />
                                {jobOpening.EmploymentType}
                              </span>
                            </div>

                            <Button
                              color="transparent"
                              size="sm"
                              isborderRadius
                              title="Total Applications"
                              className="font-medium text-blue-600 hover:text-blue-700"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewJobOpening(jobOpening);
                              }}
                            >
                              Total Applications : {jobOpening.TotalApplications}
                            </Button>
                          </div>

                          <div className="mt-1 space-y-1 border-t border-gray-200 pt-2.5 text-sm text-gray-600">
                            <p>
                              Created By / Date :{' '}
                              <span className="font-medium text-gray-800">
                                {formatAuditByDate(
                                  jobOpening.CreatedBy,
                                  jobOpening.CreatedDate || jobOpening.CreatedAt,
                                )}
                              </span>
                            </p>

                            <p>
                              Modified By / Date :{' '}
                              <span className="font-medium text-gray-800">
                                {formatAuditByDate(jobOpening.ModifiedBy, jobOpening.ModifiedDate)}
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                {isFetchingMoreJobOpening && (
                  <div className="py-3 text-center text-gray-400 text-sm">Loading more...</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter Modal */}
      <Modal
        isOpen={showFilterPopup}
        onClose={() => setShowFilterPopup(false)}
        title="Filter - Job Openings"
        saveText="Apply"
        onSubmit={() => applyFilters()}
        cancelText="Clear"
        onCancel={() => clearFilters()}
        size="small-half"
      >
        <div className="space-y-6">
          <Input
            label="Role Name"
            placeholder="Enter Role Name"
            value={tempFilters.RoleName || ''}
            onChange={(event) => handleFilterChange('RoleName', event.target.value)}
          />

          <SinglePageSelection
            label="Work Mode"
            placeholder="Select Work Mode"
            value={tempFilters.WorkMode || ''}

            options={WORK_MODE_OPTIONS.map((opt) => ({
              label: opt.name,
              value: opt.id,
            }))}
            onChange={(value) => handleFilterChange('WorkMode', String(value))}
          />

          <SinglePageSelection
            label="Employment Type"
            placeholder="Select Employment Type"
            value={tempFilters.EmploymentType || ''}

            options={EMPLOYMENT_TYPE_OPTIONS.map((opt) => ({
              label: opt.name,
              value: opt.id,
            }))}
            onChange={(value) => handleFilterChange('EmploymentType', String(value))}
          />

          <SinglePageSelection
            label="Experience"
            placeholder="Select Experience"
            value={tempFilters.ExperienceYears || ''}

            options={EXPERIENCE_RANGE_OPTIONS.map((opt) => ({
              label: opt.name,
              value: opt.id,
            }))}
            onChange={(value) => handleFilterChange('ExperienceYears', String(value))}
          />

          <SinglePageSelection
            label="Status"
            placeholder="Select Status"
            value={tempFilters.Status || ''}

            options={ACTIVE_INACTIVE_OPTIONS.map((opt) => ({
              label: opt.name,
              value: opt.id,
            }))}
            onChange={(value) => handleFilterChange('Status', String(value))}
          />
        </div>
      </Modal>

      <DeleteDialog
        isOpen={isConfirmationDialogBoxOpen}
        onClose={() => {
          setIsConfirmationDialogBoxOpen(false);
          setDeleteJobOpeningDetailsData(null);
        }}
        onConfirm={handleDeleteJobOpening}
        loading={isLoading}
        pageName="Job Opening"
      />
    </div>
  );
};

export default JobOpening;
