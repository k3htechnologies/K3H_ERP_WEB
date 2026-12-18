import React, { useEffect, useState, useMemo, useCallback, } from 'react';
import { formatDate_dd_MonthName_yy, formatTimeFromDateTime, } from '@/core/utils/dateFormat';
import { runApiWithLoader } from '@/core/utils';
import type { FilterWithPaginationAttendanceRequest, AttendanceData, AddUpdateAttendanceRegularization } from '../models/AttendanceModel';
import { attendanceService } from '../services/AttendanceService';
import { attendanceRegularizationService } from '../services/AttendanceRegularizationService';
import * as E from 'fp-ts/Either';
import { useToast } from '@/core/hooks/useToast';
import { buildEventDateTime, matchesFilter, } from '../utils/attendanceUtils';
import { CalendarHeader } from '../components/CalendarHeader';
import { CalendarClock } from 'lucide-react';
import { Button } from '@/ui/components/forms/Button';
import { getMonthDateRange } from '@/core/utils/comman';
import { Modal } from '@/ui/components/Modal/Modal';
import LeaveMonthView from '@/features/leave/component/LeaveMonthView';
import { FieldItem } from '@/ui/components/forms/FieldItem';
import { TimePicker } from '@/ui/components/TimePicker/TimePicker';
import { TextArea } from '@/ui/components/forms/Textarea';
import { Loader } from '@/core/utils/loader';

const initialRegularizeFormState = (): AddUpdateAttendanceRegularization => ({
  AttendanceRegularizationId: 0,
  Uniquekey: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
  AttendanceDate: "",
  PunchIn: '00:00',
  PunchOut: '00:00',
  Reason: "",
});

const AttendanceCalendar: React.FC = () => {

  const [displayAttendanceList, setDisplayAttendanceList] = useState<AttendanceData[]>([]);
  const [displayedMonth, setDisplayedMonth] = useState(new Date());
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [activeTab, setActiveTab] = useState('All');
  const [isRegularizeModalOpen, setIsRegularizeModalOpen] = useState(false);
  const [selectedAttendanceForRegularize, setSelectedAttendanceForRegularize] = useState<AttendanceData | null>(null);
  const [regularizeFormData, setRegularizeFormData] = useState<AddUpdateAttendanceRegularization>(() => initialRegularizeFormState());
  const [regularizeErrors, setRegularizeErrors] = useState<{ [k: string]: string }>({});
  const { addToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [selectedAttendanceId, setSelectedAttendanceId] = useState<number | null>(null);
  const selectedAttendance = displayAttendanceList.find(item => item.AttendanceId === selectedAttendanceId) ?? displayAttendanceList[0];

  useEffect(() => {
    loadAttendance();
  }, [currentDate]);

  const loadAttendance = useCallback(async () => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const { fromDate, toDate } = getMonthDateRange(currentDate);

        const params: FilterWithPaginationAttendanceRequest = {
          PageSize: 1000,
          PageNumber: 1,
          AttendanceId: 0,
          StartDate: fromDate.toISOString(),
          EndDate: toDate.toISOString(),
          IsReport: false,
          CanApprove: false
        };

        const response = await attendanceService.apiCallPullAttendance(params);

        if (E.isRight(response)) {

          setDisplayAttendanceList(response.right.Data);
          setDisplayedMonth(new Date(currentDate));

        } else {
          addToast({ type: 'error', title: response.left.message });
        }
      },
    );
  }, [currentDate, getMonthDateRange, addToast]);

  const calendarEvents = useMemo(() => {
    return displayAttendanceList
      .map((att) => {
        if (!att.AttendanceDate) return null;

        const start =
          buildEventDateTime(att.AttendanceDate, att.PunchIn) ||
          att.AttendanceDate;

        return {
          id: String(att.AttendanceId ?? att.EmployeeId ?? ""),
          title: att.AttendanceStatus || "",
          type: att.AttendanceStatus || "",
          status: att.AttendanceStatus || "",
          start,
          end:
            buildEventDateTime(att.AttendanceDate, att.PunchOut) ||
            start,
          employeeName: att.FullName,
          employeeId: String(att.EmployeeId ?? ""),
          punchIn: att.PunchIn || "",
          punchOut: att.PunchOut || "",
          WorkingHours: att.WorkingHours || ""
        };
      })
      .filter((event) => event !== null);
  }, [displayAttendanceList]);

  const filteredCalendarEvents = useMemo(
    () =>
      calendarEvents.filter((ev) =>
        matchesFilter(ev.type, activeTab)
      ),
    [calendarEvents, activeTab]
  );

  const handlePreviousMonth = useCallback(() => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    setCurrentDate(date);
    setSelectedDate(date);
  }, [currentDate]);

  const handleNextMonth = useCallback(() => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
    setCurrentDate(date);
    setSelectedDate(date);
  }, [currentDate]);

  const handleOpenRegularizeModal = () => {
    if (!selectedAttendance) return;

    setRegularizeFormData({
      ...initialRegularizeFormState(),
      AttendanceDate: selectedAttendance.AttendanceDate,
      PunchIn: selectedAttendance.PunchIn || '00:00',
      PunchOut: selectedAttendance.PunchOut || '00:00',
    });

    setSelectedAttendanceForRegularize(selectedAttendance);
    setIsRegularizeModalOpen(true);
  };

  const handleCloseRegularizeModal = useCallback(() => {
    setIsRegularizeModalOpen(false);
    setSelectedAttendanceForRegularize(null);
    setRegularizeFormData(initialRegularizeFormState());
    setRegularizeErrors({});
  }, []);

  const isCheckoutMissing = useMemo(() => {
    if (!selectedAttendance) return false;

    const status = selectedAttendance.AttendanceStatus || '';
    const normalized = status.toUpperCase().replace(/[\s-]+/g, '_');
    return normalized === 'CHECKOUT_MISSING' ||
      normalized.includes('CHECKOUT') ||
      normalized.includes('MISSING');
  }, [selectedAttendance]);

  const handleFieldChange = (field: keyof AddUpdateAttendanceRegularization, value: any) => {
    setRegularizeFormData((prev) => ({ ...prev, [field]: value }));
    if (regularizeErrors[field]) {
      setRegularizeErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const ValidateAttendanceRegularizationForm = (): {
    isValid: boolean;
    errors: { [key: string]: string };

  } => {
    const newErrors: { [key: string]: string } = {};

    if (!regularizeFormData.PunchOut) {
      newErrors.PunchOut = "Punch Out is required";
    }

    if (!regularizeFormData.Reason?.trim()) {
      newErrors.Reason = "Reason is required";
    }

    return {
      isValid: Object.keys(newErrors).length === 0,
      errors: newErrors,
    };
  };

  const PushAttendanceRegularizationFormData = (): AddUpdateAttendanceRegularization => {
    return {
      AttendanceRegularizationId: regularizeFormData.AttendanceRegularizationId,
      AttendanceDate: regularizeFormData.AttendanceDate,
      Reason: regularizeFormData.Reason,
      Uniquekey: regularizeFormData.Uniquekey,
      PunchIn: regularizeFormData.PunchIn,
      PunchOut: regularizeFormData.PunchOut,
    }
  }

  const handleAttendanceRegularization = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegularizeErrors({})

    const validation = ValidateAttendanceRegularizationForm()

    if (!validation.isValid) {
      setRegularizeErrors(validation.errors)
      return
    }

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const payload = PushAttendanceRegularizationFormData();

        const response = await attendanceRegularizationService.apiCallAddUpdateAttendanceRegularization(payload);

        if (E.isRight(response)) {

          addToast({ type: "success", title: response.right.SuccessMessage[0] });
          setIsRegularizeModalOpen(false);

        } else {
          addToast({ type: "error", title: response.left.message });
        }
        return response;
      },
      undefined,
      (error: any) => {
        addToast({ type: 'error', title: error.message })
      },
      undefined,
      'Attendance Regularization'
    )
  };

  const statusStyles: Record<string, string> = {
    present: "bg-green-50 text-green-700",
    absent: "bg-red-50 text-red-700",
    leave: "bg-indigo-50 text-indigo-700",
    holiday: "bg-blue-50 text-blue-700",
    "late in": "bg-yellow-50 text-yellow-700",
    half_day: "bg-orange-50 text-orange-700",
    "week off": "bg-gray-100 text-gray-600",
    "early leave": "bg-amber-50 text-amber-700",
    comp_off: "bg-purple-50 text-purple-700",
  };

  const dotStyles: Record<string, string> = {
    present: "bg-green-500",
    absent: "bg-red-500",
    leave: "bg-indigo-500",
    holiday: "bg-blue-500",
    "late in": "bg-yellow-500",
    half_day: "bg-orange-500",
    "week off": "bg-gray-500",
    "early leave": "bg-amber-500",
    comp_off: "bg-purple-500",
  };

  const selectedStatus = String(selectedAttendance?.AttendanceStatus || "").toLowerCase();

  return (
    <div className="flex flex-col lg:flex-row bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4 lg:p-6 gap-3 sm:gap-4 lg:gap-6 relative w-full">
      <Loader loading={isLoading} title={loadingMessage} ><div></div></Loader>

      <div className="flex-1 min-w-0">
        <CalendarHeader
          displayedMonth={displayedMonth}
          activeTab={activeTab}
          onPreviousMonth={handlePreviousMonth}
          onNextMonth={handleNextMonth}
          onFilterChange={setActiveTab}
        />

        <div className="w-full overflow-x-auto">
          <LeaveMonthView
            currentDate={displayedMonth}
            events={filteredCalendarEvents}
            onEventClick={(ev) => {
              setSelectedAttendanceId(Number(ev.id));
              setSelectedDate(new Date(ev.start));
            }}

            renderEvent={(ev: any) => {
              const status = String(ev.status || ev.title || ev.type || "");
              const normalizedStatus = status.toLowerCase();

              const hasPunchTime = ev.punchIn || ev.punchOut;

              return (
                <div className="flex flex-col items-start gap-1 min-w-0">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusStyles[normalizedStatus] || "bg-gray-100 text-gray-700"
                      }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${dotStyles[normalizedStatus] || "bg-gray-500"
                        }`}
                    />
                    {status}
                  </span>

                  {hasPunchTime && (
                    <span className="text-[12px] text-gray-500 leading-4">

                      {ev.punchIn ? formatTimeFromDateTime(ev.punchIn) : ""}
                      {" - "}
                      {ev.punchOut ? formatTimeFromDateTime(ev.punchOut) : ""} {" "}

                    </span>
                  )}
                </div>
              );
            }}
          />
        </div>
      </div>

      {/* RIGHT - DETAILS */}
      <div className="rounded-lg border border-gray-300 w-full lg:w-[350px] xl:w-[400px] p-4">

        <div className='flex justify-between pb-3'>

          <div>

            <span className='text-gray-500 text-sm'>Selected Date</span>
            <div className="font-semibold text-md">
              {formatDate_dd_MonthName_yy(selectedDate)}
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-full px-2 py-1 text-xs font-semibold ${statusStyles[selectedStatus] || "bg-gray-100 text-gray-700"
              }`}
          >
            <span className={`rounded-sm ${dotStyles[selectedStatus] || "bg-gray-500"}`} />

            {selectedAttendance?.AttendanceStatus || "-"}
          </span>

        </div>

        <div className='border-t border-gray-300 mx-4' />

        <h3 className='text-gray-500 text-md pt-2'>Attendance Details</h3>

        <div className='pt-2'>
          <FieldItem label="Attendance Date" isRow value={formatDate_dd_MonthName_yy(selectedAttendance?.AttendanceDate)} />
          <FieldItem label="Punch In" isRow value={formatDate_dd_MonthName_yy(selectedAttendance?.PunchIn ?? "-")} />
          <FieldItem label="Punch Out" isRow value={selectedAttendance?.PunchOut} />
          <FieldItem label="Working Hours" isRow value={selectedAttendance?.WorkingHours || '-'} />
          <FieldItem label="Punch In Address" isRow value={selectedAttendance?.PunchInAddress || '-'} />
          <FieldItem label="Punch Out Address" isRow value={selectedAttendance?.PunchOutAddress || '-'} />
        </div>

        <div className='border-t border-gray-300 mx-4 mt-4' />

        <div className='pt-4'>

          {["CHECKOUT MISSING", "ABSENT"].includes(
            (selectedAttendance?.AttendanceStatus || "").toUpperCase()
          ) && (
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleOpenRegularizeModal();
                }}
                color="blue"
                size="md"
                variant="solid"
                colorMode="gradient_dark"
                defineWidth
                title="Regularize"
                aria-label="Regularize"
                style={{ width: '250px' }}
                leftIcon={<CalendarClock className="h-4 w-4" />}
              >
                <span>Regularize Attendance</span>
              </Button>
            )}
        </div>
      </div>

      <Modal
        isOpen={isRegularizeModalOpen}
        onClose={handleCloseRegularizeModal}
        title="Regularize Attendance"
        saveText="Regularize"
        cancelText="Cancel"
        size="lg"
        onSubmit={handleAttendanceRegularization}
        loading={isLoading}
      >
        <div className="space-y-3 sm:space-y-4 p-3 sm:p-4 bg-blue-50">

          {selectedAttendance && (
            <div className="space-y-3 sm:space-y-4">

              <div className="bg-white rounded-lg p-2 sm:p-3 border border-gray-200">

                <div className="space-y-2">
                  <FieldItem label="Employee Name" value={selectedAttendance.FullName || '-'} isRow />
                  <FieldItem label='Current Status' value={selectedAttendance.AttendanceStatus || ""} isRow />
                  <FieldItem label="Attendance Date" value={formatDate_dd_MonthName_yy(regularizeFormData.AttendanceDate || '-')} isRow />
                </div>

              </div>

              <div className="space-y-3 sm:space-y-4">
                {isCheckoutMissing ? (
                  <>
                    <div className="bg-white rounded-lg p-2 sm:p-3 border border-gray-200">
                      <FieldItem label="Punch In Time" value={formatTimeFromDateTime(regularizeFormData.PunchIn || '-')} isRow />
                    </div>

                    <div className="w-full">
                      <TimePicker
                        label="Punch Out Time"
                        format={24}
                        onChange={(value) => handleFieldChange("PunchOut", value)}
                        value={regularizeFormData.PunchOut || '00:00'}
                        error={regularizeErrors.PunchOut}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-full">
                      <TimePicker
                        label="Punch In Time"
                        format={24}
                        value={regularizeFormData.PunchIn || '00:00'}
                        onChange={(value) => handleFieldChange("PunchIn", value)}
                        error={regularizeErrors.PunchIn}
                        required

                      />
                    </div>

                    <div className="w-full">
                      <TimePicker
                        label="Punch Out Time"
                        format={24}
                        onChange={(value) => handleFieldChange("PunchOut", value)}
                        value={regularizeFormData.PunchOut || '00:00'}
                        error={regularizeErrors.PunchOut}
                        required
                      />
                    </div>
                  </>
                )}

                <div className="w-full">
                  <TextArea
                    label="Reason"
                    value={regularizeFormData.Reason || ''}
                    required
                    error={regularizeErrors.Reason}
                    onChange={(e) => handleFieldChange("Reason", e.target.value)}
                    maxLength={255}
                    placeholder="Enter reason for regularization (required)"
                    rows={4}
                  />
                </div>

              </div>
            </div>
          )}

        </div>
      </Modal>

    </div>
  );
};

export default AttendanceCalendar;

