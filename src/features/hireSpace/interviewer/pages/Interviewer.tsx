import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as E from 'fp-ts/Either';

import { INTERVIEW_STAGE_OPTIONS } from '@/core/constants/staticData';
import { useDebouncedCallback } from '@/core/hooks/useDebouncedCallback';
import { usePagination } from '@/core/hooks/usePagination';
import { useToast } from '@/core/hooks/useToast';
import { runApiWithLoader } from '@/core/utils';
import { getCurrentTime } from '@/core/utils/comman';
import { createDropdownInitialValue } from '@/core/utils/createDropdownInitialValue';
import {
  convert_dd_mm_yyyy_To_Yyyy_mm_dd,
  convert_hh_mm_ss_to_hh_mm,
  convert_yy_mm_dd_tt_mm_To_Yyyy_mm_dd,
  formatDate_dd_MonthName_yy,
  formatDate_dd_mm_yyyy,
  formatDate_yyyy_mm_dd,
  isToday,
} from '@/core/utils/dateFormat';
import { handleExportFile } from '@/core/utils/exportFile';
import { updateFilter } from '@/core/utils/filterHelper';
import { getNameInitials } from '@/core/utils/getNameInitials';
import { Loader } from '@/core/utils/loader';
import { fetchEmployeeMasterDropdown } from '@/features/employeeMaster/employeeMasterDropDown';
import {
  InterviewCalendar,
  InterviewDetailsPanel,
  ScheduleInterviewModal,
  type InterviewCalendarView,
} from '@/features/hireSpace/jobOpening/components';
import { fetchJobOpeningJobTitleDropdown } from '@/features/hireSpace/jobOpening/jobOpeningDropDown';
import type {
  CandidateInterviewData,
  FilterWithPaginationCandidateInterviewRequest,
} from '@/features/hireSpace/jobOpening/models/CandidateInterviewModel';
import { CandidateInterviewService } from '@/features/hireSpace/jobOpening/services/CandidateInterviewService';
import { getCalendarViewDateRange } from '@/features/hireSpace/jobOpening/utils/jobOpeningUtils';
import { getInterviewStatusColor } from '@/features/hireSpace/jobOpening/utils/Status';
import { useMenuPermissions } from '@/features/menu/hooks/useMenuPermissions';
import { useInterviewerListState } from '@/features/hireSpace/interviewer/context/InterviewerListStateContext';
import type { CalendarEvent } from '@/ui/components/Calender/CalendarEvent';
import { DataTable, type FilterInfo, type PaginationInfo, type TableColumn } from '@/ui/components/DataTable/DataTable';
import { SinglePageSelection } from '@/ui/components/DropDown/SinglePageSelection';
import SingleSelectDropdownWithPagination from '@/ui/components/DropDown/SingleSelectDropdownWithPagination';
import { Modal } from '@/ui/components/Modal/Modal';
import { Input } from '@/ui/components/forms';
import DatePickerInput from '@/ui/components/forms/Datepicker';
import FieldInfoTooltip from '@/ui/components/forms/FieldInfoTooltip';
import TableActionToolbar from '@/ui/components/TableAction/TableActionToolbar';
import Tabs, { type TabItem } from '@/ui/components/Tab/Tab';

type InterviewerViewTab = 'candidates' | 'calendar';

const INTERVIEWER_TABS: TabItem[] = [
  { id: 'candidates', label: 'Candidates' },
  { id: 'calendar', label: 'Calendar' },
];

const EMPTY_FILTERS: FilterInfo = {};

const formatDateTime = (date?: string | null, time?: string | null): string => {
  if (!date) return '-';
  const dateStr = formatDate_dd_MonthName_yy(date);
  const timeStr = convert_hh_mm_ss_to_hh_mm(time || undefined);
  return timeStr ? `${dateStr} • ${timeStr}` : dateStr;
};

export const Interviewer: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { pagination, setPagination } = usePagination(20);
  const { canAction, canExport } = useMenuPermissions('/InterviewManagement');
  const { canAction: canJobOpeningAction, canExport: canJobOpeningExport } = useMenuPermissions('/jobOpenings');
  const { listState, updateListState } = useInterviewerListState();

  const canManageInterview = canAction || canJobOpeningAction;
  const canExportInterview = canExport || canJobOpeningExport;
  const { searchTerm, activeTab, page = 1 } = listState;

  const [interviews, setInterviews] = useState<CandidateInterviewData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [calendarView, setCalendarView] = useState<InterviewCalendarView>('month');
  const [editCandidateInterviewData, setEditCandidateInterviewData] = useState<CandidateInterviewData | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [calendarFilters, setCalendarFilters] = useState<FilterInfo>({});
  const [tempFilters, setTempFilters] = useState<FilterInfo>({});
  const [showFilterPopup, setShowFilterPopup] = useState(false);

  const filters = activeTab === 'calendar' ? calendarFilters : (listState.filters ?? EMPTY_FILTERS);
  const isCalendarTab = activeTab === 'calendar';
  const todayKey = formatDate_yyyy_mm_dd(new Date());

  const scheduleFetchKey = useMemo(() => {
    if (calendarView === 'day') {
      return `day-${formatDate_yyyy_mm_dd(selectedDate)}`;
    }
    if (calendarView === 'week') {
      const { startDate } = getCalendarViewDateRange(selectedDate, 'week');
      return `week-${formatDate_yyyy_mm_dd(startDate)}`;
    }
    return `month-${selectedDate.getFullYear()}-${selectedDate.getMonth()}`;
  }, [calendarView, selectedDate]);

  const loadInterviews = async (
    pageNumber: number,
    filterParams: FilterInfo,
    searchText?: string,
  ) => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const trimmedSearch = searchText?.trim() || '';
        const hasFilters = Object.values(filterParams).some(Boolean) || Boolean(trimmedSearch);
        const weekDateRange =
          isCalendarTab && calendarView === 'week'
            ? getCalendarViewDateRange(selectedDate, 'week')
            : null;

        const params: FilterWithPaginationCandidateInterviewRequest = {
          PageNumber: isCalendarTab ? 1 : pageNumber,
          PageSize: isCalendarTab ? 1000 : pagination.pageSize,
          CandidateName: filterParams.CandidateName || trimmedSearch,
          JobRoleName: filterParams.JobRoleName,
          Stage: filterParams.Stage,
          InterviewerName: filterParams.InterviewerName,
          FromDate: weekDateRange
            ? formatDate_yyyy_mm_dd(weekDateRange.startDate)
            : filterParams.FromDate,
          ToDate: weekDateRange
            ? formatDate_yyyy_mm_dd(weekDateRange.endDate)
            : filterParams.ToDate,
          Type: isCalendarTab
            ? (calendarView === 'week' ? 'Week' : calendarView === 'day' ? 'Day' : 'Month')
            : hasFilters
              ? undefined
              : 'All',
          InterviewDate:
            isCalendarTab && calendarView === 'day'
              ? formatDate_yyyy_mm_dd(selectedDate)
              : undefined,
          Month: isCalendarTab ? selectedDate.getMonth() + 1 : undefined,
          Year: isCalendarTab ? selectedDate.getFullYear() : undefined,
        };

        const response = await CandidateInterviewService.apiCallPullCandidateInterview(params);
        if (E.isRight(response)) {
          setInterviews(response.right.Data || []);
          if (!isCalendarTab) {
            setPagination({
              currentPage: pageNumber,
              totalRecords: response.right.TotalNumberOfRecord,
              totalPages: Math.ceil(response.right.TotalNumberOfRecord / pagination.pageSize),
            });
          }
        } else {
          addToast({ type: 'error', title: response.left.message });
        }
        return response;
      },
      undefined,
      (error: any) => addToast({ type: 'error', title: error.message }),
      undefined,
      'Loading Interviews',
    );
  };

  useEffect(() => {
    setPagination({ currentPage: page });
    loadInterviews(page, filters, searchTerm.trim());
  }, [page, activeTab, filters, scheduleFetchKey]);

  const debouncedSearch = useDebouncedCallback((value: string) => {
    searchInterviews(value);
  }, 350);

  useEffect(() => {
    return () => {
      debouncedSearch.cancel?.();
    };
  }, [debouncedSearch]);

  const searchInterviews = async (searchValue: string) => {
    if (page !== 1) {
      updateListState({ searchTerm: searchValue, page: 1 });
      return;
    }
    updateListState({ searchTerm: searchValue });
    await loadInterviews(1, filters, searchValue.trim());
  };

  const handleSearchChange = (value: string) => {
    updateListState({ searchTerm: value });
    debouncedSearch(value);
  };

  const handleClearSearch = () => {
    debouncedSearch.cancel?.();
    if (page !== 1) {
      updateListState({ searchTerm: '', page: 1 });
      return;
    }
    updateListState({ searchTerm: '' });
    loadInterviews(1, filters, '');
  };

  const handleFilterChange = (key: string, value: unknown) => {
    setTempFilters((prev) => updateFilter(prev, key, value));
  };

  const applyFilters = () => {
    const nextFilters = { ...tempFilters };
    if (isCalendarTab) {
      setCalendarFilters(nextFilters);
      updateListState({ page: 1 });
    } else {
      updateListState({ filters: nextFilters, page: 1 });
    }
    setShowFilterPopup(false);
  };

  const clearFilters = () => {
    setTempFilters({});
    if (isCalendarTab) {
      setCalendarFilters({});
      updateListState({ page: 1 });
    } else {
      updateListState({ filters: {}, page: 1 });
    }
    setShowFilterPopup(false);
  };

  const handleExport = async (exportType: 'Excel' | 'PDF') => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const trimmedSearch = searchTerm.trim();
        const hasFilters = Object.values(filters).some(Boolean) || Boolean(trimmedSearch);
        const weekDateRange =
          isCalendarTab && calendarView === 'week'
            ? getCalendarViewDateRange(selectedDate, 'week')
            : null;

        const params: FilterWithPaginationCandidateInterviewRequest = {
          PageNumber: 1,
          PageSize: 1000,
          CandidateName: filters.CandidateName || trimmedSearch,
          JobRoleName: filters.JobRoleName,
          Stage: filters.Stage,
          InterviewerName: filters.InterviewerName,
          FromDate: weekDateRange
            ? formatDate_yyyy_mm_dd(weekDateRange.startDate)
            : filters.FromDate,
          ToDate: weekDateRange
            ? formatDate_yyyy_mm_dd(weekDateRange.endDate)
            : filters.ToDate,
          Type: isCalendarTab
            ? (calendarView === 'week' ? 'Week' : calendarView === 'day' ? 'Day' : 'Month')
            : hasFilters
              ? undefined
              : 'All',
          InterviewDate: isCalendarTab ? formatDate_yyyy_mm_dd(selectedDate) : undefined,
          Month: isCalendarTab ? selectedDate.getMonth() + 1 : undefined,
          Year: isCalendarTab ? selectedDate.getFullYear() : undefined,
          ExportType: exportType,
        };

        const response = await CandidateInterviewService.apiCallPullCandidateInterview(params);

        handleExportFile(response, exportType, 'Candidate Interviews', addToast);
        return response;
      },
      undefined,
      (error: any) => addToast({ type: 'error', title: error.message }),
      undefined,
      'Exporting Candidate Interviews',
    );
  };

  const handleCandidateClick = (record: CandidateInterviewData) => {
    updateListState({ selectedInterview: record });
    navigate('/InterviewManagement/evaluation');
  };

  const handleAddCandidateInterviewModal = () => {
    setEditCandidateInterviewData(null);
    setIsEditModalOpen(true);
  };

  const handleEditCandidateInterview = (row: CandidateInterviewData) => {
    setEditCandidateInterviewData(row);
    setIsEditModalOpen(true);
  };

  const handleEventClick = (calendarEvent: CalendarEvent) => {
    const item = interviews.find((interview) => interview.InterviewId === Number(calendarEvent.id));
    if (item) handleEditCandidateInterview(item);
  };

  const handlePageChange = (newPage: number) => {
    updateListState({ page: newPage });
  };

  const renderCandidateCell = (record: CandidateInterviewData) => {
    const name = record?.CandidateName || '-';
    return (
      <div className="flex items-center gap-3">
        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-xs font-semibold text-blue-700">
          {getNameInitials(name)}
          {record?.Photograph && (
            <img
              src={record.Photograph}
              alt={name}
              className="absolute inset-0 h-full w-full object-cover"
              onError={(e) => (e.currentTarget.style.display = 'none')}
            />
          )}
        </span>
        <span
          className="font-medium text-blue-600 hover:underline cursor-pointer"
          onClick={() => handleCandidateClick(record)}
        >
          {name}
        </span>
      </div>
    );
  };

  const candidateColumns: TableColumn[] = useMemo(
    () => [
      {
        key: 'CandidateName',
        label: 'Candidate',
        render: (_value, record: CandidateInterviewData) => renderCandidateCell(record),
      },
      {
        key: 'RoleName',
        label: 'Job Role',
        render: (value) => <span className="text-gray-800">{value || '-'}</span>,
      },
      {
        key: 'InterviewPanelName',
        label: 'Interview Panel',
        render: (value) => <span className="text-gray-700">{value || '-'}</span>,
      },
      {
        key: 'Stage',
        label: 'Stage',
        render: (value) => <span className="text-gray-700">{value || '-'}</span>,
      },
      {
        key: 'InterviewDate',
        label: 'Schedule Date & Time',
        render: (_value, record: CandidateInterviewData) => (
          <span className="font-medium text-gray-800">
            {formatDateTime(record?.InterviewDate, record?.InterviewTime)}
          </span>
        ),
      },
      {
        key: 'Location',
        label: 'Meeting Room',
        render: (value) => <span className="text-gray-600">{value || '-'}</span>,
      },
      {
        key: 'Remarks',
        label: 'Remark',
        render: (value) =>
          value?.trim() ? <FieldInfoTooltip value={value} /> : <span className="text-gray-400">-</span>,
      },
    ],
    [],
  );

  const pipelineColumns: TableColumn[] = useMemo(
    () => [
      {
        key: 'CandidateName',
        label: 'Candidate',
        render: (_value, record: CandidateInterviewData) => renderCandidateCell(record),
      },
      {
        key: 'RoleName',
        label: 'Job Role',
        render: (value) => value || '-',
      },
      {
        key: 'InterviewPanelName',
        label: 'Interview Panel',
        render: (value) => value || '-',
      },
      {
        key: 'InterviewDate',
        label: 'Schedule Date & Time',
        render: (_value, record: CandidateInterviewData) =>
          formatDateTime(record?.InterviewDate, record?.InterviewTime),
      },
      {
        key: 'Stage',
        label: 'Stage',
        render: (value) => {
          if (!value) return '-';
          const { bg, text } = getInterviewStatusColor(value);
          return (
            <span
              className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap"
              style={{ backgroundColor: bg, color: text }}
            >
              {value}
            </span>
          );
        },
      },
      {
        key: 'Remarks',
        label: 'Remark',
        render: (value) =>
          value?.trim() ? <FieldInfoTooltip value={value} /> : <span className="text-gray-400">-</span>,
      },
    ],
    [],
  );

  const candidatePaginationInfo: PaginationInfo = useMemo(
    () => ({
      currentPage: pagination.currentPage,
      totalPages: pagination.totalPages,
      totalRecords: pagination.totalRecords,
      pageSize: pagination.pageSize,
      onPageChange: handlePageChange,
    }),
    [pagination, handlePageChange],
  );

  const calendarEvents: CalendarEvent[] = useMemo(() => {
    return interviews
      .map((item) => {
        if (!item.InterviewDate || !item.InterviewTime) return null;
        const dateKey = convert_yy_mm_dd_tt_mm_To_Yyyy_mm_dd(item.InterviewDate);
        if (!dateKey) return null;
        const start = `${dateKey}T${item.InterviewTime}`;
        return {
          id: item.InterviewId,
          type: 'MEETING',
          title: item.CandidateName || '-',
          start,
          end: start,
        };
      })
      .filter(Boolean) as CalendarEvent[];
  }, [interviews]);

  const selectedDateInterviews = useMemo(() => {
    const selectedDateKey = formatDate_yyyy_mm_dd(selectedDate);

    return interviews
      .filter((item) => {
        const itemDateKey = convert_yy_mm_dd_tt_mm_To_Yyyy_mm_dd(item.InterviewDate);
        return itemDateKey === selectedDateKey;
      })
      .sort((a, b) => (a.InterviewTime || '').localeCompare(b.InterviewTime || ''));
  }, [interviews, selectedDate]);

  const pipelineInterviews = useMemo(() => {
    const currentTime = getCurrentTime();
    const upcoming = interviews.filter((item) => {
      if (item.IsInterviewCompleted) return false;
      const dateKey = convert_yy_mm_dd_tt_mm_To_Yyyy_mm_dd(item.InterviewDate);
      if (!dateKey) return false;
      if (dateKey > todayKey) return true;
      if (dateKey === todayKey) {
        return (item.InterviewTime || '').slice(0, 5) > currentTime;
      }
      return false;
    });

    return [...upcoming].sort((a, b) => {
      const dateA = convert_yy_mm_dd_tt_mm_To_Yyyy_mm_dd(a.InterviewDate);
      const dateB = convert_yy_mm_dd_tt_mm_To_Yyyy_mm_dd(b.InterviewDate);
      const dateComp = dateA.localeCompare(dateB);
      if (dateComp !== 0) return dateComp;
      return (a.InterviewTime || '').localeCompare(b.InterviewTime || '');
    });
  }, [interviews, todayKey]);

  const isSelectedDateToday = isToday(selectedDate);
  const selectedDateHeading = isSelectedDateToday
    ? "Today's Interviews"
    : `Interviews - ${formatDate_dd_MonthName_yy(selectedDate)}`;

  return (
    <div className="bg-[#F9FAFB] rounded-lg shadow-sm border border-gray-200 p-5">
      <Loader loading={isLoading} title={loadingMessage}>
        <div />
      </Loader>

      <div className="[&_button:has(.lucide-plus)]:!w-auto [&_button:has(.lucide-plus)]:!px-3">
        <TableActionToolbar
          isShowSearchBar
          searchTerm={searchTerm}
          searchPlaceholder="Search By Candidate Name"
          onSearchChange={handleSearchChange}
          onClearSearch={handleClearSearch}
          isShowFilterButton
          filters={filters}
          onOpenFilter={() => {
            setTempFilters(filters);
            setShowFilterPopup(true);
          }}
          isShowExportButton={canExportInterview}
          onExportExcel={() => handleExport('Excel')}
          onExportPdf={() => handleExport('PDF')}
          exportLoading={isLoading}
          isShowAddButton={canManageInterview}
          addTitle="Schedule Interview"
          onAdd={handleAddCandidateInterviewModal}
        />
      </div>

      <div className="pb-4">
        <Tabs
          tabs={INTERVIEWER_TABS}
          defaultActive={activeTab}
          islarge
          onTabChange={(tab) => {
            const nextTab = tab.id as InterviewerViewTab;
            if (nextTab === activeTab) return;
            updateListState({ activeTab: nextTab, page: 1 });
          }}
        />
      </div>

      {activeTab === 'candidates' ? (
        <div className="rounded-lg border border-gray-200 bg-white overflow-hidden shadow-xs">
          <DataTable
            data={interviews}
            columns={candidateColumns}
            rowKey="InterviewId"
            pagination={candidatePaginationInfo}
            emptyMessage="No candidates found"
            fixedHeight
            maxHeight="650px"
            recordsPerPage={pagination.pageSize}
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
              <InterviewCalendar
                date={selectedDate}
                events={calendarEvents}
                onDateChange={setSelectedDate}
                onEventClick={handleEventClick}
                onViewChange={setCalendarView}
              />
            </div>

            <div className="min-h-0 min-w-0 xl:col-span-1">
              <InterviewDetailsPanel
                heading={selectedDateHeading}
                interviewCount={selectedDateInterviews.length}
                interviews={selectedDateInterviews}
                emptyMessage={
                  isSelectedDateToday
                    ? 'No interviews scheduled for today'
                    : 'No interviews scheduled for this date'
                }
                canAction={canManageInterview}
                onEdit={handleEditCandidateInterview}
              />
            </div>
          </div>

          <section
            id="interview-pipeline"
            className="mt-4 scroll-mt-4 rounded-lg border border-gray-200 bg-white p-4 sm:p-5"
          >
            <div className="mb-4 flex items-center gap-3">
              <h2 className="text-lg font-semibold text-gray-900">Interview Pipeline</h2>
              <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium uppercase leading-none text-blue-600">
                {pipelineInterviews.length} {pipelineInterviews.length === 1 ? 'Interview' : 'Interviews'}
              </span>
            </div>

            <DataTable
              data={pipelineInterviews}
              columns={pipelineColumns}
              rowKey="InterviewId"
              emptyMessage="No upcoming interviews scheduled"
              fixedHeight
              maxHeight="360px"
              recordsPerPage={20}
            />
          </section>
        </>
      )}

      <ScheduleInterviewModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditCandidateInterviewData(null);
        }}
        onSuccess={() => {
          loadInterviews(page, filters, searchTerm.trim());
        }}
        editData={editCandidateInterviewData}
        initialDate={selectedDate}
      />

      <Modal
        isOpen={showFilterPopup}
        onClose={() => setShowFilterPopup(false)}
        title="Filter - Interview Management"
        saveText="Apply"
        onSubmit={applyFilters}
        cancelText="Clear"
        onCancel={clearFilters}
        size="small-half"
      >
        <div className="space-y-6">
          <Input
            label="Candidate Name"
            placeholder="Enter Candidate Name"
            value={tempFilters.CandidateName || ''}
            onChange={(event) => handleFilterChange('CandidateName', event.target.value)}
          />

          <SingleSelectDropdownWithPagination
            label="Job Role"
            title="Select Job Role"
            dataFetchCallBack={fetchJobOpeningJobTitleDropdown}
            onSelected={(item) => handleFilterChange('JobRoleName', item ? item.label : '')}
            initialValue={createDropdownInitialValue(tempFilters.JobRoleName, tempFilters.JobRoleName)}
          />

          <SinglePageSelection
            label="Stage"
            placeholder="Select Stage"
            value={tempFilters.Stage || ''}
            options={INTERVIEW_STAGE_OPTIONS.map((opt) => ({
              label: opt.name,
              value: opt.id,
            }))}
            onChange={(value) => handleFilterChange('Stage', String(value || ''))}
          />

          <SingleSelectDropdownWithPagination
            label="Interviewer"
            title="Select Interviewer"
            dataFetchCallBack={fetchEmployeeMasterDropdown}
            onSelected={(item) => handleFilterChange('InterviewerName', item ? item.label : '')}
            initialValue={createDropdownInitialValue(tempFilters.InterviewerName, tempFilters.InterviewerName)}
          />

          <DatePickerInput
            label="From Date"
            value={formatDate_dd_mm_yyyy(tempFilters.FromDate)}
            onChange={(value) => handleFilterChange('FromDate', convert_dd_mm_yyyy_To_Yyyy_mm_dd(value))}
          />

          <DatePickerInput
            label="To Date"
            value={formatDate_dd_mm_yyyy(tempFilters.ToDate)}
            onChange={(value) => handleFilterChange('ToDate', convert_dd_mm_yyyy_To_Yyyy_mm_dd(value))}
          />
        </div>
      </Modal>
    </div>
  );
};

export default Interviewer;
