import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { usePagination } from '@/core/hooks/usePagination';
import { DataTable, type FilterInfo, type PaginationInfo, type SortInfo, type TableColumn } from '@/ui/components/DataTable/DataTable';
import { runApiWithLoader } from '@/core/utils';
import * as E from 'fp-ts/Either';
import { useToast } from '@/core/hooks/useToast';
import type {
  AddUpdateLeaveRequest,
  FilterWithPaginationLeaveRequest,
  LeaveData,
} from '@/features/leave/models/LeaveModel';
import { LeaveService } from '@/features/leave/services/LeaveService';
import TooltipText from '@/ui/components/Tooltip/TooltipText';
import { handleExportFile } from '@/core/utils/exportFile';
import { Loader } from '@/core/utils/loader';
import { Modal } from '@/ui/components/Modal/Modal';
import { Input, Button } from '@/ui/components/forms';
import { useMenuPermissions } from '@/features/menu/hooks/useMenuPermissions';
import { Trash2 } from 'lucide-react';
import type { DeleteLeaveRequest } from '@/features/leave/models/LeaveModel';
import { useDebouncedCallback } from '@/core/hooks/useDebouncedCallback';
import TableActionToolbar from '@/ui/components/TableAction/TableActionToolbar';
import CustomizeColumnsModal from '@/ui/components/CustomizeColumns/CustomizeColumnsModal';
import { useNavigate } from 'react-router-dom';
import { updateFilter } from '@/core/utils/filterHelper';
import { formatDate_dd_MonthName_yy, formatDate_dd_mm_yyyy, convert_dd_mm_yyyy_To_Yyyy_mm_dd } from '@/core/utils/dateFormat';
import { LocalStorageHelper } from '@/core/utils/localStorageHelper';
import { useLeaveListState } from '@/features/leave/context/LeaveListStateContext';
import { DeleteDialog } from '@/ui/components/forms/DeleteDialog';
import DatePickerInput from '@/ui/components/forms/Datepicker';
import { getSortByParam } from '@/core/constants/sortingColumnDetails';
import { DataTableWithOutBorder } from '@/ui/components/DataTable/DataTableWithoutBorder';
import LeaveCategories from '../utils/LeaveCategories';
import { fetchLeaveConfiguredDropdown } from '../utils/LeaveConfiguredDropdown';
import { createDropdownInitialValue } from '@/core/utils/createDropdownInitialValue';
import { SingleSelectDropdownWithPagination } from '@/ui/components/DropDown/SingleSelectDropdownWithPagination';
import { TextArea } from '@/ui/components/forms/Textarea';
import { MultiFilePicker } from '@/ui/components/ImagePicker/MultiFilePicker';
import Tabs from '@/ui/components/Tab/Tab';

const initialFormState = (): AddUpdateLeaveRequest => ({
  LeaveId: 0,
  Uniquekey: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
  LeaveTypeMasterId: 0,
  StartDate: null,
  EndDate: null,
  StartDateLeaveDuration: '',
  EndDateLeaveDuration: '',
  Reason: '',
  LeaveDocumentFiles: [],
  RemoveLeaveURL: '',
});

export const Leave: React.FC = () => {
  //#region STATE
  const [leaveList, setLeaveList] = useState<LeaveData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const navigate = useNavigate();

  const { pagination, setPagination } = usePagination(20);

  const { addToast } = useToast();

  const [showFilterPopup, setShowFilterPopup] = useState(false);

  const [tempFilters, setTempFilters] = useState<FilterInfo>({});

  const [isShowCustomizeLeaveColumnsModal, setIsShowCustomizeLeaveColumnsModal] = useState(false);

  const [isConfirmationDialogBoxOpen, setIsConfirmationDialogBoxOpen] = useState(false)

  const [deleteLeaveData, setDeleteLeaveData] = useState<LeaveData | null>(null)

  const { canAction, canExport } = useMenuPermissions()
  const [isAddUpdateLeaveModalOpen, setIsAddUpdateLeaveModalOpen] = useState(false);
  const [formData, setFormData] = useState<AddUpdateLeaveRequest>(() => initialFormState());
  const [dropdownLabels, setDropdownLabels] = useState<{ leaveTypeName?: string }>({});
  const [errors, setErrors] = useState<{ [k: string]: string }>({});
  const [leaveDocumentFiles, setLeaveDocumentFiles] = useState<(File | string)[]>([]);
  const [removedLeaveUrls, setRemovedLeaveUrls] = useState<string[]>([]);
  const [leaveDocumentURL, setLeaveDocumentURL] = useState<string>("");

  const DurationType = [
    { id: "Full Day", label: "Full Day" },
    { id: "Multiple Days", label: "Multiple Days" },
    { id: "Half Day", label: "Half Day" },
  ];

  const [duration, setDuration] = useState<"Full Day" | "Multiple Days" | "Half Day">("Full Day")

  //#endregion

  //#region LEAVE LIST STATE CONTEXT
  const { listState, updateListState, resetFilters, clearLeaveContext } = useLeaveListState();

  const { page, filters, sortInfo, searchTerm } = listState;
  //#endregion

  //#region VIEW LEAVE DETAILS
  const handleViewLeaveDetails = useCallback((row: LeaveData) => {
    updateListState({ leaveId: row.LeaveId });
    navigate('/leave/view');
  }, [navigate, updateListState]);

  //#endregion

  //#region DELETE LEAVE
  const handleConfirmationDialogBoxOpen = useCallback((row: LeaveData) => {
    setDeleteLeaveData(row);
    setIsConfirmationDialogBoxOpen(true);
  }, []);

  //#endregion

  //#region TABLE COLUMN
  const leaveColumns = useMemo<TableColumn[]>(
    () => [
      {
        key: 'LeaveType',
        label: 'Leave Type',
        width: '20',
        sortable: false,
        align: 'left',
        render: (value, row) => (
          <div className="flex items-center justify-start">
            <TooltipText
              text={value || '-'}
              maxWidth="250px"
              tooltipThreshold={25}
              onClick={() => handleViewLeaveDetails(row)}
            />
          </div>
        )
      },
      {
        key: 'StartDate',
        label: 'Date Range',
        width: '15',
        sortable: false,
        align: 'center',
        render: (value, row) => formatDate_dd_MonthName_yy(value) + ' - ' + formatDate_dd_MonthName_yy(row.EndDate) || '-'
      },
      {
        key: 'NoOfDays',
        label: 'Duration',
        width: '15',
        sortable: false,
        align: 'center',
        render: (value) => value || '-'
      },
      {
        key: 'Reason',
        label: 'Reason / Notes',
        width: '15',
        sortable: false,
        align: 'left',
        render: (value) => (
          <TooltipText
            text={value || '-'}
            maxWidth="350px"
            tooltipThreshold={35}
          />
        )
      },
      {
        key: 'Status',
        label: 'Status',
        width: '15',
        sortable: false,
        align: 'center',
        render: (value) => value || '-'
      },
      {
        key: 'actions',
        label: 'Actions',
        width: '12',
        align: 'center',
        render: (_value, row) => (
          canAction ? (
            <div className="flex items-center justify-center gap-2">
              <Button
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  handleConfirmationDialogBoxOpen(row)
                }}
                color='transparent'
                isborderRadius
                size='sm'
                style={{
                  color: 'red',
                  padding: '4px 8px'
                }}
                title="Delete Leave"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ) : null
        )
      },
    ],
    [canAction, handleViewLeaveDetails, handleConfirmationDialogBoxOpen]
  );

  //#endregion

  //#region DATA LOAD LEAVE

  const loadLeaves = async (pageNum: number, filterParams: FilterInfo, sortInfo?: SortInfo) => {

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const params: FilterWithPaginationLeaveRequest = {
          PageNumber: pageNum,
          PageSize: pagination.pageSize,
          LeaveType: filterParams.LeaveType?.trim() || undefined,
          LeaveTypeMasterId: filterParams.LeaveTypeMasterId ? Number(filterParams.LeaveTypeMasterId) : undefined,
          StartDate: filterParams.StartDate?.trim() || undefined,
          EndDate: filterParams.EndDate?.trim() || undefined,
          SortBy: getSortByParam(sortInfo ?? null, []),
          CanApprove: false,
          IsReport: false,
          IsCheckPermission: true
        };

        const response = await LeaveService.apiCallPullLeave(params);

        if (E.isRight(response)) {

          setLeaveList(response.right.Data);

          setPagination({
            currentPage: pageNum,
            totalRecords: response.right.TotalNumberOfRecord,
            totalPages: Math.ceil(response.right.TotalNumberOfRecord / pagination.pageSize)
          });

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
      'Loading Leave'
    );
  };

  //#endregion

  //#region INIT
  useEffect(() => {

    clearLeaveContext();

    if (searchTerm && searchTerm.trim()) {

      loadLeaves(page, { LeaveType: searchTerm.trim() }, sortInfo);

    } else {

      loadLeaves(page, filters, sortInfo);

    }
  }, [page, filters, sortInfo, searchTerm, clearLeaveContext]);


  useEffect(() => {

    setPagination({ currentPage: page });

  }, [page]);

  useEffect(() => {

    setTempFilters(filters);

  }, [filters]);

  //#endregion

  //#region SEARCH LEAVE FILTER

  const debouncedSearch = useDebouncedCallback((value: string, isSerach: boolean = true) => {

    let filterParams: FilterInfo = {};

    if (value.trim() === '') {

      updateListState({ searchTerm: '', filters: {}, page: 1 });

      return;
    }

    if (isSerach) {

      filterParams = { LeaveType: value.trim() };
    }

    updateListState({ searchTerm: value, filters: filterParams, page: 1 });

  }, 350);

  const searchLeaves = (searchValue: string) => {

    updateListState({ searchTerm: searchValue });

    debouncedSearch(searchValue, false);
  };

  //#endregion

  //#region CLEAR SEARCH LEAVE
  const clearSearchLeaves = () => {
    debouncedSearch.cancel?.();
    resetFilters();
    setTempFilters({});
  };

  //#endregion

  //#region  EXCEL EXPORT TO EXCEL | PDF
  const handleExportLeaves = async (exportType: 'Excel' | 'PDF') => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const params: FilterWithPaginationLeaveRequest = {
          PageNumber: 1,
          PageSize: pagination.totalRecords,
          LeaveType: filters.LeaveType?.trim() || undefined,
          LeaveTypeMasterId: filters.LeaveTypeMasterId ? Number(filters.LeaveTypeMasterId) : undefined,
          StartDate: filters.StartDate?.trim() || undefined,
          EndDate: filters.EndDate?.trim() || undefined,
          SortBy: getSortByParam(sortInfo ?? null, []),
          IsReport: false,
          CanApprove: false,
          ExportType: exportType
        };

        const response = await LeaveService.apiCallPullLeave(params);
        handleExportFile(response, exportType, 'Leave', addToast);
        return response;
      },
      undefined,
      (error: any) => {
        addToast({ type: 'error', title: error.message });
      },
      undefined,
      'Preparing Export'
    );
  };

  const handleExportLeaveExcel = () => handleExportLeaves('Excel');
  const handleExportLeavePdf = () => handleExportLeaves('PDF');
  //#endregion

  //#region HANDLE PAGE CHANGE EVENT

  const handlePageChange = useCallback((page: number) => {
    updateListState({ page });
  }, [updateListState]);

  //#endregion

  //#region TABLE SORT COLUMN
  const handleSortColumn = (sortInfo: SortInfo) => {

    updateListState({ sortInfo, page: 1 });

  }
  //#endregion

  const leavePaginationInfo: PaginationInfo = useMemo(
    () => ({
      currentPage: pagination.currentPage,
      totalPages: pagination.totalPages,
      totalRecords: pagination.totalRecords,
      pageSize: pagination.pageSize,
      onPageChange: handlePageChange
    }),
    [pagination.currentPage, pagination.totalPages, pagination.totalRecords, pagination.pageSize, handlePageChange]
  )

  const leaveListForTable = useMemo(() => leaveList, [leaveList]);

  //#endregion

  //#region DELETE LEAVE
  const handleDeleteLeave = async () => {
    setIsConfirmationDialogBoxOpen(false);

    if (!deleteLeaveData) return;

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const payload: DeleteLeaveRequest = {
          LeaveId: deleteLeaveData.LeaveId,
          Uniquekey: deleteLeaveData.Uniquekey,
        };

        const response = await LeaveService.apiCallDeleteLeave(payload);

        if (E.isRight(response)) {

          const newTotalRecords = pagination.totalRecords - 1;

          const newTotalPages = Math.max(1, Math.ceil(newTotalRecords / pagination.pageSize));

          let pageToShow = pagination.currentPage;

          if (pagination.currentPage > newTotalPages) {
            pageToShow = newTotalPages;
          }

          else if (leaveList.length === 1 && pagination.currentPage > 1) {
            pageToShow = pagination.currentPage - 1;
          }

          setPagination({
            currentPage: pageToShow,
            totalRecords: newTotalRecords,
            totalPages: newTotalPages
          });

          await loadLeaves(pageToShow, filters, sortInfo);

          addToast({ type: 'success', title: response.right.SuccessMessage?.[0] });

          setIsConfirmationDialogBoxOpen(false);

          setDeleteLeaveData(null);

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
      'Deleting Leave'
    );
  };
  //#endregion

  // //#region CUSTOMIZE COLUMNS

  // const requiredLeaveColumnKeys: string[] = ['LeaveType', 'actions'];

  // const [selectedLeaveColumnKeys, setSelectedLeaveColumnKeys] = useState<string[]>([]);

  // useEffect(() => {

  //   if (leaveColumns.length === 0) return;

  //   try {
  //     const saved = LocalStorageHelper.getLeaveTableColumns();
  //     if (saved) {
  //       const parsed: string[] = JSON.parse(saved);
  //       const filtered = parsed.filter(k =>
  //         leaveColumns.some(col => col.key === k)
  //       );
  //       const final = Array.from(
  //         new Set([
  //           ...filtered,
  //           ...requiredLeaveColumnKeys,
  //         ])
  //       );
  //       setSelectedLeaveColumnKeys(final);
  //       return;
  //     }
  //   } catch { }

  //   const allKeys = leaveColumns.map(c => c.key);
  //   const final = Array.from(
  //     new Set([...allKeys, ...requiredLeaveColumnKeys])
  //   );
  //   setSelectedLeaveColumnKeys(final);
  // }, [leaveColumns]);

  // const visibleLeaveColumns = useMemo(
  //   () => leaveColumns.filter(col =>
  //     selectedLeaveColumnKeys.includes(col.key)
  //   ),
  //   [leaveColumns, selectedLeaveColumnKeys]
  // );
  // //#endregion

  //#region FILTER HELPERS
  const applyFilters = () => {
    updateListState({ filters: tempFilters, page: 1 });
    setShowFilterPopup(false);
  };

  const clearFilters = () => {
    resetFilters();
    setTempFilters({});
    setShowFilterPopup(false);
  };
  //#endregion

  //#region  HANDLE CHANGE EVENT
  const handleFilterChange = (key: string, value: string) => {
    setTempFilters(prev => updateFilter(prev, key, value));
  };
  //#endregion

  //#region ADD LEAVE THEN NAVIGATE
  const handleAddLeaveModal = () => {
    setIsAddUpdateLeaveModalOpen(true);
  };
  //#endregion

  const handleFieldChange = (field: keyof AddUpdateLeaveRequest, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };


  const validateLeaveForm = (): {
    isValid: boolean;
    errors: { [key: string]: string };

  } => {

    const newErrors: { [k: string]: string } = {};
    if (!formData.LeaveTypeMasterId) newErrors.LeaveTypeMasterId = 'Leave Type is required';
    const finalStart = formData.StartDate;
    const finalEnd = formData.EndDate;
    if (!finalStart) newErrors.StartDate = 'Start Date is required';
    if (!finalEnd) newErrors.EndDate = 'End Date is required';
    if (!formData.StartDateLeaveDuration) newErrors.StartDateLeaveDuration = 'Start duration required';
    if (!formData.Reason || formData.Reason.trim() === '') newErrors.Reason = 'Reason is required';
    if (formData.StartDate === formData.EndDate && formData.StartDateLeaveDuration === 'HalfSecond' && formData.EndDateLeaveDuration === 'HalfFirst') newErrors.EndDateLeaveDuration = 'Invalid half-day combination';

    return {
      isValid: Object.keys(newErrors).length === 0,
      errors: newErrors
    };
  };

  const buildLeaveFormData = (): FormData => {
    const form = new FormData();
    form.append('LeaveId', String(formData.LeaveId ?? 0));
    form.append('Uniquekey', formData.Uniquekey ?? '');
    form.append('LeaveTypeMasterId', String(formData.LeaveTypeMasterId ?? 0));
    form.append('StartDate', formData.StartDate ?? '');
    form.append('EndDate', formData.EndDate ?? '');
    form.append('StartDateLeaveDuration', formData.StartDateLeaveDuration ?? '');
    form.append('EndDateLeaveDuration', formData.EndDateLeaveDuration ?? '');
    form.append('Reason', formData.Reason ?? '');

    leaveDocumentFiles.forEach((file) => {
      if (file instanceof File) {
        form.append('LeaveDocumentURL', file);
      }
    });

    const existingUrls = leaveDocumentFiles
      .filter((file): file is string => typeof file === 'string' && file.trim().length > 0)
      .join(',');

    if (existingUrls) {
      form.append('LeaveDocumentURL', existingUrls);
    }

    form.append('RemoveLeaveURL', removedLeaveUrls.join(','));

    return form;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    setErrors({});

    const validation = validateLeaveForm();

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const payload = buildLeaveFormData();

        const response = await LeaveService.apiCallAddUpdateLeave(payload);

        if (E.isRight(response)) {

          setIsAddUpdateLeaveModalOpen(false);

          const isAdd = formData.LeaveId === 0;

          if (isAdd) {

            const newRecord = response.right.Data?.[0] as LeaveData;
            setLeaveList(prevData => [newRecord, ...prevData]);

            setPagination({
              currentPage: pagination.currentPage,
              totalRecords: pagination.totalRecords + 1,
              totalPages: Math.ceil((pagination.totalRecords + 1) / pagination.pageSize)
            });
            addToast({ type: 'success', title: response.right.SuccessMessage[0] })

          }
          else {
            const updatedRecord = response.right.Data[0] as LeaveData;

            setLeaveList(prevData =>
              prevData.map(item =>
                item.LeaveId === formData.LeaveId
                  ? updatedRecord
                  : item
              )
            )
            addToast({ type: 'success', title: response.right.SuccessMessage[0] })
          }
          setFormData(initialFormState())
        } else {

          addToast({ type: "error", title: response.left?.message });
        }

        return response;
      },
      undefined,
      (error: any) => {
        addToast({ type: 'error', title: error.message })
      },
      undefined,
      ' Leave Added Successfully'
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
      <Loader loading={isLoading} title={loadingMessage}>  <div></div> </Loader>

      <TableActionToolbar
        isShowSearchBar
        searchTerm={searchTerm}
        searchPlaceholder="Search By Leave Type"
        onSearchChange={
          searchLeaves
        }
        onClearSearch={clearSearchLeaves}
        isShowFilterButton
        filters={filters}
        onOpenFilter={() => {
          setTempFilters(filters)
          setShowFilterPopup(true)
        }}
        isShowCustomizeButton
        onCustomize={() => setIsShowCustomizeLeaveColumnsModal(true)}

        // ADD
        isShowAddButton={canAction}
        addTitle="Add"
        onAdd={handleAddLeaveModal}

        // IMPORT 
        isShowImportButton={canAction}

        // EXPORT
        isShowExportButton={canExport}
        onExportExcel={handleExportLeaveExcel}
        onExportPdf={handleExportLeavePdf}
        exportLoading={isLoading}
      />

      <div className="bg-white rounded-lg border border-gray-100  space-y-4 p-4 h-[220px] " style={{ boxShadow: "0px 1px 2px rgba(0,0,0,0.05)" }}>
        <DataTableWithOutBorder
          data={leaveListForTable}
          columns={leaveColumns}
          emptyMessage="No leave found"
          fixedHeight={true}
          recordsPerPage={20}
          className="flex-1"
          sortInfo={sortInfo}
          onSort={handleSortColumn}
        />
      </div>

      <div className="bg-[#16275E] rounded-xl border border-gray-100  space-y-4 p-4 mt-4 ">

        <div className="flex justify-between">
          <h4 className="text-white text-md">
            Leave Balance . {leaveList[0]?.StartDate && leaveList[0]?.EndDate ? formatDate_dd_MonthName_yy(leaveList[0]?.StartDate) + ' - ' + formatDate_dd_MonthName_yy(leaveList[0]?.EndDate) : ''}
          </h4>

          <p className="text-white text-md">
            {leaveList[0]?.LeaveType} <span className="text-white text-xs">Days Available</span>
          </p>
        </div>

        <div className="border-t border-gray-50"></div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pt-3">

          <div className="bg-[#FFFFFF0D] rounded-2xl shadow-sm p-5" >

            <div className="flex justify-between">
              <span className="text-white text-md">
                Total Granted
              </span>

              <p className="text-white text-md">
                {leaveList[0]?.LeaveTypeCode || 0} days
              </p>
            </div>

          </div>

          <div className="bg-[#FFFFFF0D] rounded-2xl shadow-sm p-5" >

            <div className="flex justify-between">
              <span className="text-white text-md">
                Consumed
              </span>

              <p className="text-white text-md">
                {leaveList[0]?.LeaveTypeCode || 0} days
              </p>
            </div>

          </div>

          <div className="bg-[#FFFFFF0D] rounded-2xl shadow-sm p-5" >

            <div className="flex justify-between">
              <span className="text-white text-md">
                Upcoming Planned
              </span>

              <p className="text-white text-md">
                {leaveList[0]?.LeaveTypeCode || 0} days
              </p>
            </div>

          </div>

        </div>

      </div>

      <h3 className='text-gray-400 font-semibold pt-4'>
        Leave Categories
      </h3>

      <LeaveCategories
        leaveData={leaveList[0]?.LeaveBalanceData || []}
      />

      {/* <CustomizeColumnsModal
        isOpen={isShowCustomizeLeaveColumnsModal}
        onClose={() => setIsShowCustomizeLeaveColumnsModal(false)}
        onApply={(keys) => {
          const withRequired = Array.from(
            new Set([...keys, ...requiredLeaveColumnKeys])
          );
          setSelectedLeaveColumnKeys(withRequired);
          try {

            LocalStorageHelper.storeLeaveTableColumns(JSON.stringify(withRequired));
          } catch { }
        }}
        columns={leaveColumns}
        selectedKeys={selectedLeaveColumnKeys}
        requiredKeys={requiredLeaveColumnKeys}
        title="Customize Table Columns"
      /> */}

      <Modal
        isOpen={showFilterPopup}
        onClose={() => setShowFilterPopup(false)}
        title="Filter - Leave"
        onSubmit={(e) => {
          e.preventDefault()
          applyFilters()
        }}
        saveText="Apply "
        cancelText="Clear"
        onCancel={() => clearFilters()}

        size="small-half"
      >
        <div className="space-y-6">
          <div className="space-y-4">

            <div>
              <Input
                label='Leave Type'
                type="text"
                value={tempFilters.LeaveType || ''}
                onChange={(e) => handleFilterChange('LeaveType', e.target.value)}
                placeholder="Enter Leave Type"
              />
            </div>

            <div>
              <DatePickerInput
                label='Start Date'
                value={tempFilters.StartDate ? formatDate_dd_mm_yyyy(tempFilters.StartDate) : ''}
                onChange={(val) => handleFilterChange('StartDate', convert_dd_mm_yyyy_To_Yyyy_mm_dd(val) || '')}
              />
            </div>

            <div>
              <DatePickerInput
                label='End Date'
                value={tempFilters.EndDate ? formatDate_dd_mm_yyyy(tempFilters.EndDate) : ''}
                onChange={(val) => handleFilterChange('EndDate', convert_dd_mm_yyyy_To_Yyyy_mm_dd(val) || '')}
              />
            </div>

          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isAddUpdateLeaveModalOpen}
        onClose={() => setIsAddUpdateLeaveModalOpen(false)}
        saveText="Apply "
        cancelText="Clear"
        onCancel={() => setIsAddUpdateLeaveModalOpen(false)}
        onSubmit={handleSave}
        title="Apply For Leave"
      >
        <div className="space-y-4">

          <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
            <SingleSelectDropdownWithPagination
              label="Leave Type"
              title="Select Leave Type"
              size="md"
              required
              dataFetchCallBack={async (pageNumber: number, params?: { value?: string }) =>
                fetchLeaveConfiguredDropdown(pageNumber, params)
              }
              onSelected={(item) => {
                setFormData((prev) => ({ ...prev, LeaveTypeMasterId: Number(item?.value) }));
                setDropdownLabels((prev) => ({ ...prev, leaveTypeName: item?.label }));
              }}
              initialValue={createDropdownInitialValue(
                formData.LeaveTypeMasterId ? String(formData.LeaveTypeMasterId) : null,
                dropdownLabels.leaveTypeName,
              )}
              error={errors.LeaveTypeMasterId}
            />
          </div>

          <p className="text-sm font-medium text-gray-500 text-montserrat">Duration</p>
          <Tabs
            tabs={DurationType}
            defaultActive={duration}
            islarge={true}
            istoggleTab={true}
            onTabChange={(tab) => {
              setDuration(tab.id as any);
              if (tab.id !== "Full Day") {
              }
            }}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div>
              <DatePickerInput
                label="Start Date"
                value={formatDate_dd_mm_yyyy(formData.StartDate)}
                onChange={(val) => handleFieldChange('StartDate', convert_dd_mm_yyyy_To_Yyyy_mm_dd(val))}
                required
                error={errors.StartDate}
              />
            </div>

            <div>
              <DatePickerInput
                label="End Date"
                value={formatDate_dd_mm_yyyy(formData.EndDate)}
                onChange={(val) => handleFieldChange('EndDate', convert_dd_mm_yyyy_To_Yyyy_mm_dd(val))}
                required
                error={errors.EndDate}
              />
            </div>
          </div>

          <div className="bg-[#DCE1FF66] rounded-lg shadow-sm p-5" >

            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-500 text-montserrat">
                Total Requested
              </span>

              <p className="text-sm font-medium text-gray-500 text-montserrat">
                {formData.Reason}Days
              </p>
            </div>

            <div className="border-t border-gray-400 mt-2 mb-2"></div>

            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-500 text-montserrat">
                Remaining after request:
              </span>

              <p className="text-sm font-medium text-gray-500 text-montserrat">
                {formData.Reason}Days
              </p>

            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
            <div>
              <MultiFilePicker
                label="Leave Documents"
                placeholder="Select files"
                value={leaveDocumentFiles}
                onChange={setLeaveDocumentFiles}
                availableFilesURL={leaveDocumentURL ?? ""}
                allowedTypes={["image/jpeg", "image/png", "application/pdf"]}
                maxFiles={5}
                onRemoveExisting={(url) => {
                  setRemovedLeaveUrls((prev) => [...prev, url]);
                }}
              />
            </div>

            <div>
              <TextArea
                label="Reason"
                required
                value={formData.Reason || ''}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setFormData((prev) => ({ ...prev, Reason: e.target.value }))
                }
                error={errors.Reason}
                placeholder="Enter reason"
                rows={3}
              />
            </div>


          </div>

        </div>

      </Modal>

      <DeleteDialog
        isOpen={isConfirmationDialogBoxOpen}
        onClose={() => {
          setIsConfirmationDialogBoxOpen(false)
          setDeleteLeaveData(null)
        }}
        onConfirm={handleDeleteLeave}
        loading={isLoading}
        pageName='leave'
      />

    </div>
  )
}

export default Leave