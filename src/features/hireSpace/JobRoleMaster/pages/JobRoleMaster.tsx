import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as E from 'fp-ts/Either';
import { ClipboardCheck, Edit, FileText, ListChecks, Plus, Trash2 } from 'lucide-react';

import { useDebouncedCallback } from '@/core/hooks/useDebouncedCallback';
import { usePagination } from '@/core/hooks/usePagination';
import { useToast } from '@/core/hooks/useToast';
import { runApiWithLoader } from '@/core/utils';
import { formatDate_dd_MonthName_yy_hh_mm } from '@/core/utils/dateFormat';
import { Loader } from '@/core/utils/loader';
import { SkillBadges } from '@/features/hireSpace/jobOpening/components';
import { fetchJobOpeningDepartmentDropdown } from '@/features/hireSpace/jobOpening/jobOpeningDropDown';
import { useJobRoleMasterListState } from '@/features/hireSpace/JobRoleMaster/context/JobRoleMasterListStateContext';
import type {
  AddUpdateJobRoleMasterRequest,
  DeleteJobRoleMasterRequest,
  FilterWithPaginationJobRoleMasterRequest,
  JobRoleMasterData,
} from '@/features/hireSpace/JobRoleMaster/models/JobRoleMasterModel';
import { JobRoleMasterService } from '@/features/hireSpace/JobRoleMaster/services/JobRoleMasterService';
import { useMenuPermissions } from '@/features/menu/hooks/useMenuPermissions';
import NoDataView from '@/ui/components/NoDataView/NoDataView';
import TableActionToolbar from '@/ui/components/TableAction/TableActionToolbar';
import Tabs, { type TabItem } from '@/ui/components/Tab/Tab';
import TooltipText from '@/ui/components/Tooltip/TooltipText';
import { Button } from '@/ui/components/forms';
import { DeleteDialog } from '@/ui/components/forms/DeleteDialog';
import { FieldItem } from '@/ui/components/forms/FieldItem';
import HeaderActionBar from '@/ui/components/forms/HeaderActionBar';

export const JobRoleMaster: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { pagination, setPagination } = usePagination(20);
  const { canAction } = useMenuPermissions('/jobRoleMaster');
  const { listState, updateListState } = useJobRoleMasterListState();
  const { searchTerm, departmentId, departmentName } = listState;

  const [departmentTabList, setDepartmentTabList] = useState<TabItem[]>([]);
  const [jobRoleMasterList, setJobRoleMasterList] = useState<JobRoleMasterData[]>([]);
  const [selectedJobRole, setSelectedJobRole] = useState<JobRoleMasterData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [isFetchingMoreJobRoleMaster, setIsFetchingMoreJobRoleMaster] = useState(false);
  const [isConfirmationDialogBoxOpen, setIsConfirmationDialogBoxOpen] = useState(false);
  const [deleteJobRoleMasterDetailsData, setDeleteJobRoleMasterDetailsData] = useState<JobRoleMasterData | null>(null);
  const [isDuplicateDialogOpen, setIsDuplicateDialogOpen] = useState(false);

  const loadJobRoleMaster = async (pageNumber: number, roleName?: string) => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const params: FilterWithPaginationJobRoleMasterRequest = {
          PageNumber: pageNumber,
          PageSize: pagination.pageSize,
          DepartmentId: departmentId,
          JobRoleName: roleName,
        };

        const response = await JobRoleMasterService.apiCallPullJobRoleMaster(params);

        if (E.isRight(response)) {
          setJobRoleMasterList((prev) =>
            pageNumber === 1 ? response.right.Data : [...prev, ...response.right.Data],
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
      'Loading Job Role Master',
    );
  };

  const loadDepartments = async () => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const response = await fetchJobOpeningDepartmentDropdown();

        const totalRoles = response.itemList.reduce(
          (sum, dept) => sum + (dept.totalRoles ?? 0),
          0,
        );

        setDepartmentTabList([
          { id: '0', label: 'All Roles', count: totalRoles },
          ...response.itemList.map((dept) => ({
            id: dept.id,
            label: dept.label,
            count: dept.totalRoles ?? 0,
          })),
        ]);

        if (!departmentName) {
          const currentDept = response.itemList.find((d) => Number(d.id) === departmentId);
          updateListState({
            departmentName: departmentId === 0 ? 'All Roles' : (currentDept?.label || 'All Roles'),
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

  const handleJobRoleMasterListScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const threshold = 60;

    if (el.scrollHeight - el.scrollTop <= el.clientHeight + threshold) {
      if (pagination.currentPage < pagination.totalPages && !isFetchingMoreJobRoleMaster) {
        const nextPage = pagination.currentPage + 1;

        setIsFetchingMoreJobRoleMaster(true);
        loadJobRoleMaster(nextPage, searchTerm.trim()).finally(() =>
          setIsFetchingMoreJobRoleMaster(false),
        );
      }
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  useEffect(() => {
    loadJobRoleMaster(1, searchTerm.trim());
  }, [departmentId]);

  const debouncedSearch = useDebouncedCallback((value: string) => {
    searchJobRoleMaster(value);
  }, 350);

  useEffect(() => {
    return () => {
      debouncedSearch.cancel?.();
    };
  }, [debouncedSearch]);

  const searchJobRoleMaster = async (searchValue: string) => {
    updateListState({ searchTerm: searchValue });
    await loadJobRoleMaster(1, searchValue.trim());
  };

  const clearSearchJobRoleMaster = () => {
    debouncedSearch.cancel?.();
    updateListState({ searchTerm: '' });
    loadJobRoleMaster(1);
  };

  const handleBackToListJobRoleMaster = () => {
    setSelectedJobRole(null);
  };

  const handleViewJobRoleMaster = (jobRole: JobRoleMasterData) => {
    setSelectedJobRole(jobRole);
  };

  const handleEditJobRoleMaster = (jobRole: JobRoleMasterData) => {
    navigate(`/jobRoleMaster/add/${jobRole.JobRoleId}`);
  };

  const handleDepartmentChange = (tab: TabItem) => {
    const nextDepartmentId = Number(tab.id);

    setSelectedJobRole(null);

    if (nextDepartmentId === departmentId) {
      return;
    }

    setJobRoleMasterList([]);
    updateListState({
      departmentId: nextDepartmentId,
      departmentName: tab.label,
    });
  };

  const handleAddJobRole = () => {
    navigate('/jobRoleMaster/add');
  };

  const handleConfirmationDialogBoxOpen = (jobRole: JobRoleMasterData) => {
    setDeleteJobRoleMasterDetailsData(jobRole);
    setIsConfirmationDialogBoxOpen(true);
  };

  const handleDeleteJobRoleMaster = async () => {
    if (!deleteJobRoleMasterDetailsData) return;

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const params: DeleteJobRoleMasterRequest = {
          JobRoleId: deleteJobRoleMasterDetailsData.JobRoleId,
          UniqueKey: deleteJobRoleMasterDetailsData.UniqueKey,
        };

        const response = await JobRoleMasterService.apiCallDeleteJobRoleMaster(params);

        if (E.isRight(response)) {
          if (selectedJobRole?.JobRoleId === deleteJobRoleMasterDetailsData.JobRoleId) {
            setSelectedJobRole(null);
          }

          setJobRoleMasterList((prev) =>
            prev.filter((item) => item.JobRoleId !== deleteJobRoleMasterDetailsData.JobRoleId),
          );

          setPagination({
            currentPage: pagination.currentPage,
            totalRecords: pagination.totalRecords - 1,
            totalPages: Math.ceil((pagination.totalRecords - 1) / pagination.pageSize),
          });

          addToast({ type: 'success', title: response.right.SuccessMessage[0] });
          setIsConfirmationDialogBoxOpen(false);
          setDeleteJobRoleMasterDetailsData(null);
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
      'Delete Job Role',
    );
  };

  const handleDuplicateJobRoleMaster = async (jobRole: JobRoleMasterData) => {
    setIsDuplicateDialogOpen(false);

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const params: AddUpdateJobRoleMasterRequest = {
          JobRoleId: 0,
          UniqueKey: jobRole.UniqueKey || '3fa85f64-5717-4562-b3fc-2c963f66afa6',
          DepartmentId: jobRole.DepartmentId,
          RoleName: jobRole.RoleName,
          RoleDescription: jobRole.RoleDescription,
          RoleQualification: jobRole.RoleQualification,
          RoleResponsibility: jobRole.RoleResponsibility,
          JobRequirement: jobRole.JobRequirement,
          RoleSkills: jobRole.RoleSkills,
          IsCopy: '1',
        };

        const response = await JobRoleMasterService.apiCallAddUpdateJobRoleMaster(params);

        if (E.isRight(response)) {
          addToast({ type: 'success', title: response.right.SuccessMessage[0] });
          setSelectedJobRole(null);
          await loadJobRoleMaster(1);
          await loadDepartments();
        } else {
          addToast({ type: 'error', title: response.left.message });
        }

        return response;
      },
      undefined,
      (error: any) => {
        addToast({ type: 'error', title: error.message });
      },
      undefined,
      'Duplicate Job Role',
    );
  };

  return (
    <div className="bg-[#F9FAFB] rounded-lg shadow-sm border border-gray-200 p-5">
      <Loader loading={isLoading} title={loadingMessage}>
        <div />
      </Loader>

      {selectedJobRole ? (
        <div className="space-y-4">
          <HeaderActionBar
            titleText="Job Role : "
            subTitleText={departmentName || 'All Roles'}
            subSubTitleText={selectedJobRole.RoleName}
            cancelText="Back"
            onCancel={handleBackToListJobRoleMaster}
            canAction={canAction && !selectedJobRole.IsDisable}
            EditText="Edit"
            onEdit={() => handleEditJobRoleMaster(selectedJobRole)}
            isLoading={isLoading}
          />

          <div
            className="thin-scroll min-h-0 flex-1 overflow-y-auto pr-1"
            style={{ maxHeight: '75vh' }}
          >
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
              <div className="min-w-0 lg:col-span-2 space-y-5">
                <section className="min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-white">
                  <div className="border-b border-gray-200 px-4 py-4 sm:px-5 sm:py-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50">
                        <ListChecks className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="min-w-0 flex-1 mt-1.5">
                        <FieldItem label="Description" value={selectedJobRole.RoleDescription} />
                      </div>
                    </div>
                  </div>

                  <div className="border-b border-gray-200 px-4 py-4 sm:px-5 sm:py-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-50">
                        <ClipboardCheck className="h-4 w-4 text-purple-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <FieldItem label="Responsibilities" value={selectedJobRole.RoleResponsibility} />
                      </div>
                    </div>
                  </div>

                  <div className="px-4 py-4 sm:px-5 sm:py-5">
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-50">
                        <FileText className="h-4 w-4 text-orange-500" />
                      </div>
                      <h3 className="text-sm font-medium text-gray-500">Requirements &amp; Qualifications</h3>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FieldItem label="Requirements" value={selectedJobRole.JobRequirement} />
                      <FieldItem label="Qualifications" value={selectedJobRole.RoleQualification} />
                    </div>
                  </div>
                </section>

                <section className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5">
                  <h3 className="mb-4 text-sm font-semibold text-gray-900">Action Details</h3>

                  <div className="grid grid-cols-1 gap-4 border-b border-[#135bec2e] pb-4 sm:grid-cols-2">
                    <FieldItem label="Created By" value={selectedJobRole.CreatedBy || '-'} />
                    <FieldItem
                      label="Created Date"
                      value={
                        selectedJobRole.CreatedDate
                          ? formatDate_dd_MonthName_yy_hh_mm(selectedJobRole.CreatedDate) || '-'
                          : '-'
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2">
                    <FieldItem label="Modified By" value={selectedJobRole.ModifiedBy || '-'} />
                    <FieldItem
                      label="Modified Date"
                      value={
                        selectedJobRole.ModifiedDate
                          ? formatDate_dd_MonthName_yy_hh_mm(selectedJobRole.ModifiedDate) || '-'
                          : '-'
                      }
                    />
                  </div>
                </section>
              </div>

              <div className="min-w-0 lg:col-span-1">
                <aside className="flex min-w-0 w-full flex-col gap-4">
                  <div className="overflow-hidden rounded-lg border border-gray-200 bg-white p-4 sm:p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-gray-900">Skills</h3>
                    </div>

                    <SkillBadges skills={selectedJobRole.RoleSkills} />
                  </div>

                  <div className="rounded-lg bg-gray-700 px-4 py-4 text-center text-white">
                    <p className="mb-3 text-xs leading-4 text-gray-400">
                      Need to duplicate this role ?
                    </p>
                    <Button
                      onClick={() => setIsDuplicateDialogOpen(true)}
                      loading={isLoading}
                      loadingText="Duplicating..."
                      color="black"
                      colorMode="light"
                      size="sm"
                      fullWidth
                    >
                      Duplicate Job Role
                    </Button>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          <TableActionToolbar
            isShowSearchBar
            searchTerm={searchTerm}
            searchPlaceholder="Search By Job Role"
            onSearchChange={(v) => {
              updateListState({ searchTerm: v });
              debouncedSearch(v);
            }}
            onClearSearch={clearSearchJobRoleMaster}
            isShowFilterButton={false}
            isShowCustomizeButton={false}
            isShowAddButton={false}
            isShowExportButton={false}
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
                  <div className="mb-3 flex shrink-0 items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-gray-900">
                        {departmentName || 'All Roles'}
                      </h2>
                    </div>
                    {canAction && (
                      <Button
                        onClick={handleAddJobRole}
                        color="blue"
                        size="sm"
                        title="Add Role"
                        leftIcon={<Plus className="h-4 w-4" />}
                      >
                        Add Role
                      </Button>
                    )}
                  </div>

                  {jobRoleMasterList.length === 0 && !isLoading ? (
                    <div className="flex flex-1 items-center justify-center min-h-[350px]">
                      <NoDataView message="No Job Roles Found" />
                    </div>
                  ) : (
                    <div
                      className="thin-scroll min-h-0 flex-1 space-y-3 overflow-y-auto pr-1"
                      onScroll={handleJobRoleMasterListScroll}
                      style={{ maxHeight: '65vh' }}
                    >
                      {jobRoleMasterList.map((jobRole) => {
                        const isDisabled = Boolean(jobRole.IsDisable);

                        return (
                          <div
                            key={jobRole.JobRoleId}
                            className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 px-4 py-3"
                          >
                            <div className="min-w-0 flex-1">
                              <TooltipText
                                text={jobRole.RoleName}
                                maxWidth="560px"
                                tooltipThreshold={48}
                                onClick={() => handleViewJobRoleMaster(jobRole)}
                              />
                            </div>

                            {canAction && (
                              <div className="flex shrink-0 items-center gap-2">
                                <Button
                                  color="transparent"
                                  size="sm"
                                  isborderRadius
                                  title="Edit"
                                  disabled={isDisabled}
                                  onClick={() => {
                                    if (isDisabled) return;
                                    handleEditJobRoleMaster(jobRole);
                                  }}
                                  style={{
                                    cursor: isDisabled ? 'not-allowed' : 'pointer',
                                    opacity: isDisabled ? 0.5 : 1,
                                  }}
                                >
                                  <Edit className={`h-4 w-4 ${isDisabled ? 'text-gray-400' : 'text-blue-700'}`} />
                                </Button>
                                <Button
                                  color="transparent"
                                  size="sm"
                                  isborderRadius
                                  title="Delete"
                                  disabled={isDisabled}
                                  onClick={() => {
                                    if (isDisabled) return;
                                    handleConfirmationDialogBoxOpen(jobRole);
                                  }}
                                  style={{
                                    cursor: isDisabled ? 'not-allowed' : 'pointer',
                                    opacity: isDisabled ? 0.5 : 1,
                                  }}
                                >
                                  <Trash2 className={`h-4 w-4 ${isDisabled ? 'text-gray-400' : 'text-red-500'}`} />
                                </Button>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {isFetchingMoreJobRoleMaster && (
                        <div className="py-3 text-center text-gray-400 text-sm">Loading more...</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <DeleteDialog
        isOpen={isConfirmationDialogBoxOpen}
        onClose={() => {
          setIsConfirmationDialogBoxOpen(false);
          setDeleteJobRoleMasterDetailsData(null);
        }}
        onConfirm={handleDeleteJobRoleMaster}
        loading={isLoading}
        pageName="Job Role"
      />

      <DeleteDialog
        isOpen={isDuplicateDialogOpen}
        onClose={() => setIsDuplicateDialogOpen(false)}
        onConfirm={() => handleDuplicateJobRoleMaster(selectedJobRole!)}
        loading={isLoading}
        title="Do you want to Create duplicate Job Role ?"
        message={`This will create a copy of '${selectedJobRole?.RoleName}' in the same Department.`}
        confirmText="Duplicate"
        variant="generate"
      />
    </div>
  );
};

export default JobRoleMaster;
