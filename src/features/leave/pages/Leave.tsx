import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { usePagination } from '@/core/hooks/usePagination';
import { type FilterInfo, type SortInfo } from '@/ui/components/DataTable/DataTable';
import { runApiWithLoader } from '@/core/utils';
import * as E from 'fp-ts/Either';
import { useToast } from '@/core/hooks/useToast';
import type {
  AddUpdateLeaveRequest,
  FilterWithPaginationLeaveRequest,
  LeaveData,
} from '@/features/leave/models/LeaveModel';
import { LeaveService } from '@/features/leave/services/LeaveService';
import { handleExportFile } from '@/core/utils/exportFile';
import { Loader } from '@/core/utils/loader';
import { Modal } from '@/ui/components/Modal/Modal';
import { Button, Input, } from '@/ui/components/forms';
import { useMenuPermissions } from '@/features/menu/hooks/useMenuPermissions';
import { Circle } from 'lucide-react';
import type { DeleteLeaveRequest } from '@/features/leave/models/LeaveModel';
import TableActionToolbar from '@/ui/components/TableAction/TableActionToolbar';
import { updateFilter } from '@/core/utils/filterHelper';
import { formatDate_dd_MonthName_yy, formatDate_dd_mm_yyyy, convert_dd_mm_yyyy_To_Yyyy_mm_dd, formatDate_dd_MonthName_yy_hh_mm } from '@/core/utils/dateFormat';
import { DeleteDialog } from '@/ui/components/forms/DeleteDialog';
import DatePickerInput from '@/ui/components/forms/Datepicker';
import { getSortByParam } from '@/core/constants/sortingColumnDetails';
import LeaveCategories from '../utils/LeaveCategories';
import { fetchLeaveConfiguredDropdown } from '../utils/LeaveConfiguredDropdown';
import { createDropdownInitialValue } from '@/core/utils/createDropdownInitialValue';
import { SingleSelectDropdownWithPagination } from '@/ui/components/DropDown/SingleSelectDropdownWithPagination';
import { TextArea } from '@/ui/components/forms/Textarea';
import { MultiFilePicker } from '@/ui/components/ImagePicker/MultiFilePicker';
import Tabs from '@/ui/components/Tab/Tab';
import { LeaveCalendarHeader } from '../component/LeaveCalendarHeader';
import { getMonthDateRange } from '@/core/utils/comman';
import LeaveMonthView from '../component/LeaveMonthView';
import NoDataView from '@/ui/components/NoDataView/NoDataView';
import { FieldItem } from '@/ui/components/forms/FieldItem';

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

  const [leaveList, setLeaveList] = useState<LeaveData[]>([]);
  const [calendarLeaveList, setCalendarLeaveList] = useState<LeaveData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const { pagination, setPagination } = usePagination(20);
  const { addToast } = useToast();
  const [showFilterPopup, setShowFilterPopup] = useState(false);
  const [tempFilters, setTempFilters] = useState<FilterInfo>({});
  const [filters] = useState<FilterInfo>({});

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
  const [searchTerm] = useState("");
  const [activeTab, setActiveTab] = useState('Month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isViewModalOpen, setIViewModalOpen] = useState(false);
  const [viewLeaveDetails, setViewLeaveDetails] = useState<LeaveData | null>(null);
  const [editingLeaveData, setEditingLeaveData] = useState<LeaveData | null>(null);

  const DurationType = [
    { id: "Full Day", label: "Full Day" },
    { id: "Multiple Days", label: "Multiple Days" },
    { id: "Half Day", label: "Half Day" },
  ];

  const [duration, setDuration] = useState<"Full Day" | "Multiple Days" | "Half Day">("Full Day")

  useEffect(() => {
    loadLeaves(1, {})
  }, [])

  const loadLeaves = async (page: number, filterParams: FilterInfo, sortInfo?: SortInfo) => {

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const { fromDate, toDate } = getMonthDateRange(currentDate);

        const params: FilterWithPaginationLeaveRequest = {
          PageNumber: page,
          PageSize: pagination.pageSize,
          LeaveType: filterParams.LeaveType?.trim() || undefined,
          LeaveTypeMasterId: filterParams.LeaveTypeMasterId ? Number(filterParams.LeaveTypeMasterId) : undefined,
          StartDate: fromDate.toISOString(),
          EndDate: toDate.toISOString(),
          SortBy: getSortByParam(sortInfo ?? null, []),
          CanApprove: false,
          IsReport: false,
          IsCheckPermission: true
        };

        const response = await LeaveService.apiCallPullLeave(params);

        if (E.isRight(response)) {

          setLeaveList(response.right.Data);

          setPagination({
            currentPage: page,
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

  const loadCalendarLeaves = useCallback(async () => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const { fromDate, toDate } = getMonthDateRange(currentDate);

        const params: FilterWithPaginationLeaveRequest = {
          PageNumber: 1,
          PageSize: 1000,
          StartDate: fromDate.toISOString(),
          EndDate: toDate.toISOString(),
          CanApprove: false,
          IsReport: false,
          IsCheckPermission: true,
        };

        const response = await LeaveService.apiCallPullLeave(params);

        if (E.isRight(response)) {

          setCalendarLeaveList(response.right.Data || []);
        } else {
          addToast({ type: 'error', title: response.left.message });
        }
        return response
      },
      undefined,
      (error: any) => {
        addToast({ type: 'error', title: error.message });
      },
      undefined,
      'Loading Leave'
    );
  }, [currentDate, addToast]);

  useEffect(() => {
    loadCalendarLeaves();
  }, [loadCalendarLeaves]);

  useEffect(() => {
    if (isAddUpdateLeaveModalOpen) {
      if (editingLeaveData) {
        setFormData({
          LeaveId: editingLeaveData.LeaveId || 0,
          Uniquekey: editingLeaveData.Uniquekey || "",
          LeaveTypeMasterId: editingLeaveData.LeaveTypeMasterId || 0,
          Reason: editingLeaveData.Reason || "",
          StartDateLeaveDuration: editingLeaveData.StartDateLeaveDuration || "",
          EndDate: editingLeaveData.EndDate || "",
          StartDate: editingLeaveData.StartDate || "",
        });
        setLeaveDocumentURL(editingLeaveData.LeaveDocumentURL ?? "");
        setDropdownLabels({
          leaveTypeName: editingLeaveData.LeaveType || ""
        })
      } else {
        setFormData(initialFormState());
      }
      setErrors({});
    }
  }, [isAddUpdateLeaveModalOpen, editingLeaveData]);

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

          await loadLeaves(1, filters);

          addToast({ type: 'success', title: response.right.SuccessMessage?.[0] });

          setIsConfirmationDialogBoxOpen(false);
          setDeleteLeaveData(null);

        } else {
          addToast({ type: 'error', title: response.left.message });
          setIsConfirmationDialogBoxOpen(false);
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

  const handleFilterChange = (key: string, value: string) => {
    setTempFilters(prev => updateFilter(prev, key, value));
  };

  const handleAddLeaveModal = () => {
    setIsAddUpdateLeaveModalOpen(true);
    setEditingLeaveData(null)
  };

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

          setFormData(initialFormState());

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

  const handlePreviousMonth = useCallback(() => {
    setCurrentDate(prev =>
      new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );

    setSelectedDate(prev =>
      new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  }, []);

  const handleNextMonth = useCallback(() => {
    setCurrentDate(prev =>
      new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );

    setSelectedDate(prev =>
      new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  }, []);

  const handleDateChange = useCallback((date: Date) => {
    setSelectedDate(date);

    setCurrentDate(prev => {
      if (
        prev.getMonth() === date.getMonth() &&
        prev.getFullYear() === date.getFullYear()
      ) {
        return prev;
      }
      return date;
    });
  }, []);

  const handleEventClick = useCallback(
    (event: { start: string }) => {
      const [y, m, d] = event.start.split('T')[0].split('-').map(Number);
      handleDateChange(new Date(y, m - 1, d));
    },
    [handleDateChange]
  );

  const calendarEvents = useMemo(() => {
    return calendarLeaveList
      .map((leave) => {
        if (!leave.StartDate || !leave.EndDate) return null;

        const getCalendarDate = (value: string) => {
          const [year, month, day] = value.split('T')[0].split('-').map(Number);

          return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T00:00:00`;
        };

        const start = getCalendarDate(leave.StartDate);
        const end = getCalendarDate(leave.EndDate);

        return {
          id: String(leave.LeaveId),
          type: leave.LeaveType || '',
          title: leave.LeaveType || 'Leave',
          start,
          end,
          employeeName: '',
          employeeId: '',
          status: leave.Status || '',
        };
      })
      .filter((leave) => leave !== null);
  }, [calendarLeaveList]);

  const filteredCalendarEvents = calendarEvents;

  const handleEditLeaveDetails = useCallback((row: LeaveData) => {
    setEditingLeaveData(row);
    setIViewModalOpen(false);
    setIsAddUpdateLeaveModalOpen(true);
  }, []);

  const handleConfirmationDialogBoxOpen = useCallback((row: LeaveData) => {
    setDeleteLeaveData(row)
    setIsConfirmationDialogBoxOpen(true)
    setIViewModalOpen(false)
  }, []);

  const handleViewLeavesDetails = useCallback((row: LeaveData) => {
    setViewLeaveDetails(row)
    setIViewModalOpen(true)
  }, [])

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
      <Loader loading={isLoading} title={loadingMessage}>  <div></div> </Loader>

      <TableActionToolbar
        isShowSearchBar
        searchTerm={searchTerm}
        searchPlaceholder="Search By Leave Type"
        isShowFilterButton
        filters={filters}
        onOpenFilter={() => {
          setTempFilters(filters)
          setShowFilterPopup(true)
        }}

        isShowAddButton={canAction}
        addTitle="Add"
        onAdd={handleAddLeaveModal}

        isShowImportButton={canAction}
        isShowExportButton={canExport}
        onExportExcel={handleExportLeaveExcel}
        onExportPdf={handleExportLeavePdf}
        exportLoading={isLoading}
      />

      <div className="bg-[#16275E] rounded-xl border border-gray-100 space-y-4 p-4 mt-4 ">

        <div className="flex justify-between">
          <h4 className="text-white text-md">
            Leave Balance . {leaveList[0]?.StartDate && leaveList[0]?.EndDate ? formatDate_dd_MonthName_yy(leaveList[0]?.StartDate) + ' - ' + formatDate_dd_MonthName_yy(leaveList[0]?.EndDate) : ''}
          </h4>

          <p className="text-white text-md">
            {leaveList[0]?.LeaveType} <span className="text-white text-xs">Days Available</span>
          </p>
        </div>

        <div className="border-t border-gray-50"></div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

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

      <h3 className='text-gray-400 font-semibold pt-4 mb-2'>
        Leave Categories
      </h3>

      <LeaveCategories
        leaveData={leaveList}
        ishorizontalScroll={true}
      />

      <div className="grid grid-cols-12 gap-6 xl:gap-8 2xl:gap-10 mt-4">

        {/* Calendar Section */}
        <div className="col-span-12 xl:col-span-8 min-w-0">

          <div className="w-full min-w-0">

            <LeaveCalendarHeader
              displayedMonth={currentDate}
              activeTab={activeTab}
              onPreviousMonth={handlePreviousMonth}
              onNextMonth={handleNextMonth}
              onFilterChange={setActiveTab}
            />

            <div className="w-full overflow-x-auto thin-scroll">
              <div className="min-w-[750px]">
                <LeaveMonthView
                  currentDate={currentDate}
                  events={filteredCalendarEvents}
                  viewMode={activeTab as "Month" | "Week"}
                  onDateChange={handleDateChange}
                  onEventClick={handleEventClick}
                  getDateCardClassName={(_date, events) => {
                    if (events.some(ev => ev.status?.toLowerCase() === "approved")) {
                      return "bg-green-100 text-green-800";
                    }

                    if (events.some(ev => ev.status?.toLowerCase() === "pending")) {
                      return "bg-yellow-100 text-yellow-800";
                    }

                    if (events.some(ev => ev.status?.toLowerCase() === "rejected")) {
                      return "bg-red-100 text-red-800";
                    }

                    return "bg-white text-gray-900";
                  }}
                />
              </div>
            </div>

            {/* Calendar Status Legend */}
            <div className="w-full border-t border-gray-300 mt-4" />

            <div className="flex flex-wrap items-center gap-4 pt-2">

              <span className="flex items-center gap-2">
                <Circle size={10} className="fill-green-500 text-green-500" />
                Approved
              </span>

              <span className="flex items-center gap-2">
                <Circle size={10} className="fill-yellow-500 text-yellow-500" />
                Pending
              </span>

              <span className="flex items-center gap-2">
                <Circle size={10} className="fill-blue-500 text-blue-500" />
                Holiday
              </span>

            </div>

          </div>
        </div>

        {/* Recent Leave Application Section */}
        <div className="col-span-12 xl:col-span-4 min-w-0">

          <div className="rounded-lg bg-white shadow-sm border border-gray-100 p-3 min-h-[850px] h-full">

            {leaveList.length === 0 ? (
              <NoDataView message="No Leave Data found" />
            ) : (
              <div className="space-y-2">

                <h3 className="text-md font-semibold text-gray-500">
                  Recent Leave Application
                </h3>

                {leaveList.map((item) => (
                  <div
                    key={item.LeaveId}
                    className="w-full rounded-lg border border-gray-100 p-4 flex justify-between items-center gap-3 transition-all duration-200"
                  >

                    <div className="flex flex-col gap-2 min-w-0">

                      <span
                        className="text-sm text-[#0037B0] font-semibold cursor-pointer"
                        onClick={() => handleViewLeavesDetails(item)}
                      >
                        {item.LeaveType}
                      </span>

                      <span className="text-sm text-gray-500">
                        {item.StartDate && item.EndDate
                          ? `${formatDate_dd_MonthName_yy(item.StartDate)} - ${formatDate_dd_MonthName_yy(item.EndDate)}`
                          : "-"}
                      </span>

                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">

                      <span
                        className={`text-sm font-medium rounded-md py-1 px-2 ${item.Status === "Approved"
                          ? "bg-[#D1FAE5B2] text-[#065F46]"
                          : "bg-[#FFF3DF] text-[#F59E0B]"
                          }`}
                      >
                        {item.Status}
                      </span>

                      <span className="text-sm font-semibold text-gray-800">
                        {item.NoOfDays} Days
                      </span>

                    </div>

                  </div>
                ))}

              </div>
            )}

          </div>
        </div>

      </div>

      <Modal
        isOpen={showFilterPopup}
        onClose={() => setShowFilterPopup(false)}
        title="Filter - Leave"
        onSubmit={(e) => {
          e.preventDefault()
        }}
        saveText="Apply "
        cancelText="Clear"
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
        onClose={() => {
          setIsAddUpdateLeaveModalOpen(false)
          setEditingLeaveData(null)
        }}
        saveText={editingLeaveData ? "Update" : "Add"}
        cancelText="Clear"
        onCancel={() => {
          setIsAddUpdateLeaveModalOpen(false)
          setEditingLeaveData(null)
        }}
        onSubmit={handleSave}
        title={editingLeaveData ? "Update Leave" : "Add Leave"}
      >
        <div className="space-y-4">

          <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
            <SingleSelectDropdownWithPagination
              label="Leave Type"
              required
              title="Select Leave Type"
              size="lg"
              dataFetchCallBack={fetchLeaveConfiguredDropdown}
              onSelected={(item) => {
                if (!item) {
                  handleFieldChange("LeaveTypeMasterId", null);
                  return;
                }

                handleFieldChange("LeaveTypeMasterId", (item.value));
              }}
              initialValue={createDropdownInitialValue(formData.LeaveTypeMasterId, dropdownLabels.leaveTypeName)}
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

      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIViewModalOpen(false)}
        title="Leave Details"
        onCancel={() => {
          setIViewModalOpen(false)
        }}
        size="lg"
      >
        <div className="space-y-6">

          <FieldItem label="Leave Type" value={viewLeaveDetails?.LeaveType ?? ""} isRow />
          <FieldItem label="Leave Type Code" value={viewLeaveDetails?.LeaveTypeCode} isRow />
          <FieldItem label="Leave Duration" value={`${formatDate_dd_MonthName_yy(viewLeaveDetails?.StartDate ?? "")} - ${formatDate_dd_MonthName_yy(viewLeaveDetails?.EndDate ?? "")}`} isRow />          <FieldItem label="Applied Days" value={viewLeaveDetails?.NoOfDays} isRow />
          <FieldItem label="Reason" value={viewLeaveDetails?.Reason} isRow />

          <h4 className="text-lg font-semibold border-b border-gray-300 pb-2"> Action Details  </h4>

          <FieldItem label="Created By / Date" isRow={true} value={(viewLeaveDetails?.CreatedBy || "") + ' - ' + formatDate_dd_MonthName_yy_hh_mm(viewLeaveDetails?.CreatedDate || '')} />
        </div>

        <div className="flex justify-between items-center">
          {canAction && (
            <>
              <Button
                color='red'
                variant='solid'
                colorMode="light"
                size='md'
                onClick={() => {
                  if (viewLeaveDetails) {
                    handleConfirmationDialogBoxOpen(viewLeaveDetails)
                  }
                }}
              >
                Delete
              </Button>

              <Button
                color='blue'
                size='md'
                onClick={() => {
                  if (viewLeaveDetails) {
                    handleEditLeaveDetails(viewLeaveDetails)
                  }
                }}
              >
                Edit
              </Button>
            </>
          )}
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