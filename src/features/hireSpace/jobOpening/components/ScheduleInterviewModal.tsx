import React, { useEffect, useMemo, useState } from 'react';
import * as E from 'fp-ts/Either';
import { INTERVIEW_STAGE_OPTIONS } from '@/core/constants';
import { useMultiSelectDropdown } from '@/core/hooks/useMultiSelectDropdown';
import { useToast } from '@/core/hooks/useToast';
import { runApiWithLoader } from '@/core/utils';
import { getCurrentTime } from '@/core/utils/comman';
import { createDropdownInitialValue } from '@/core/utils/createDropdownInitialValue';
import {
  convert_dd_mm_yyyy_To_Yyyy_mm_dd,
  convert_yy_mm_dd_tt_mm_To_Yyyy_mm_dd,
  formatDate_dd_mm_yyyy,
  formatDate_yyyy_mm_dd,
  parseTimeFromISO,
} from '@/core/utils/dateFormat';
import { fetchEmployeeMasterDropdown } from '@/features/employeeMaster/employeeMasterDropDown';
import { conferenceService } from '@/features/conference/services/ConferenceService';
import type { PullConferenceDetailsRequest } from '@/features/conference/models/ConferenceModel';
import {
  fetchCandidateDropdown,
  fetchJobOpeningDepartmentDropdown,
  fetchJobOpeningMasterDropdown,
} from '@/features/hireSpace/jobOpening/jobOpeningDropDown';
import type {
  AddUpdateCandidateInterviewRequest,
  CandidateInterviewData,
} from '@/features/hireSpace/jobOpening/models/CandidateInterviewModel';
import { CandidateInterviewService } from '@/features/hireSpace/jobOpening/services/CandidateInterviewService';
import { JobOpeningService } from '@/features/hireSpace/jobOpening/services/JobOpeningService';
import { SinglePageSelection } from '@/ui/components/DropDown/SinglePageSelection';
import MultiSelectPagination from '@/ui/components/DropDown/Multiselectpagination';
import SingleSelectDropdownWithPagination from '@/ui/components/DropDown/SingleSelectDropdownWithPagination';
import DatePickerInput from '@/ui/components/forms/Datepicker';
import { TextArea } from '@/ui/components/forms/Textarea';
import { Modal } from '@/ui/components/Modal/Modal';
import { TimePicker } from '@/ui/components/TimePicker/TimePicker';

export interface ScheduleInterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (savedData?: { interviewDate?: string }) => void;
  editData?: CandidateInterviewData | null;
  initialCandidate?: {
    candidateId: number | string;
    candidateName: string;
    stage?: string | null;
  };
  initialJobOpening?: {
    jobOpeningId: number;
    jobRoleName: string;
    departmentId?: number;
  };
  initialDate?: Date;
  isDepartmentDisabled?: boolean;
  isJobOpeningDisabled?: boolean;
  isCandidateDisabled?: boolean;
  isStageDisabled?: boolean;
}

const initialFormState = (): AddUpdateCandidateInterviewRequest => ({
  InterviewId: 0,
  UniqueKey: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
  CandidateId: '',
  JobOpeningMasterId: 0,
  Stage: '',
  InterviewPanel: '',
  InterviewDate: '',
  InterviewTime: getCurrentTime(),
  RoomId: 0,
  Remarks: '',
});

export const ScheduleInterviewModal: React.FC<ScheduleInterviewModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  editData,
  initialCandidate,
  initialJobOpening,
  initialDate,
  isDepartmentDisabled = false,
  isJobOpeningDisabled = false,
  isCandidateDisabled = false,
  isStageDisabled = false,
}) => {
  const { addToast } = useToast();

  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<AddUpdateCandidateInterviewRequest>(() => initialFormState());
  const [errors, setErrors] = useState<{ [k: string]: string }>({});
  const [selectedInterviewerValues, setSelectedInterviewerValues] = useState<string | number | null>(null);
  const [dropdownLabels, setDropdownLabels] = useState<{
    candidateName?: string;
    jobOpeningName?: string;
  }>({});
  const [departments, setDepartments] = useState<{ id: string; label: string; count: number }[]>([]);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState(0);
  const [meetingRoomOptions, setMeetingRoomOptions] = useState<
    Array<{ id: string; label: string; value: string }>
  >([]);

  const interviewerDropdown = useMultiSelectDropdown({
    value: selectedInterviewerValues,
    fetchCallback: fetchEmployeeMasterDropdown,
    autoFetchOptions: true,
  });

  const todayKey = formatDate_yyyy_mm_dd(new Date());

  const allMeetingRoomOptions = useMemo(() => {
    const idStr = formData.RoomId ? String(formData.RoomId) : '';
    if (idStr && editData?.Location && !meetingRoomOptions.some((r) => r.value === idStr)) {
      return [
        {
          id: idStr,
          label: editData.Location,
          value: idStr,
        },
        ...meetingRoomOptions,
      ];
    }
    return meetingRoomOptions;
  }, [formData.RoomId, meetingRoomOptions, editData?.Location]);

  const isEditMode = Boolean(editData);

  const editDateKey = editData?.InterviewDate
    ? convert_yy_mm_dd_tt_mm_To_Yyyy_mm_dd(editData.InterviewDate)
    : '';

  const isViewOnlyInterview = Boolean(
    editDateKey &&
    (editDateKey < todayKey ||
      (editDateKey === todayKey && (editData?.InterviewTime || '').slice(0, 5) <= getCurrentTime())),
  );

  const isDepartmentLocked = isEditMode || isDepartmentDisabled;
  const isJobOpeningLocked = isEditMode || isJobOpeningDisabled;
  const isCandidateLocked = isEditMode || isCandidateDisabled;
  const isStageLocked = isViewOnlyInterview || isStageDisabled;

  const interviewerOptions = useMemo(() => {
    const merged = [...interviewerDropdown.initialOptions];
    if (editData?.InterviewPanel && editData?.InterviewPanelName) {
      const ids = editData.InterviewPanel.split(',').map((id) => id.trim()).filter(Boolean);
      const names = editData.InterviewPanelName.split(',').map((name) => name.trim());
      ids.forEach((id, index) => {
        if (names[index] && !merged.some((opt) => String(opt.value) === id)) {
          merged.push({ label: names[index], value: id });
        }
      });
    }
    return merged;
  }, [interviewerDropdown.initialOptions, editData?.InterviewPanel, editData?.InterviewPanelName]);

  const loadDepartments = async () => {
    const response = await fetchJobOpeningDepartmentDropdown({ isCheckPermission: false });
    setDepartments(response.itemList);
  };

  const loadMeetingRooms = async (locationToMatch?: string, roomIdToMatch?: number) => {
    const params: PullConferenceDetailsRequest = {
      PageSize: 100,
      PageNumber: 1,
      RoomId: 0,
    };
    const response = await conferenceService.apiCallPullConferenceDetails(params);
    if (E.isLeft(response)) {
      addToast({ type: 'error', title: response.left.message });
      return;
    }

    if (Array.isArray(response.right?.Data)) {
      const options = response.right.Data.map((room) => ({
        id: String(room.ConferenceRoomId),
        label: room.RoomName,
        value: String(room.ConferenceRoomId),
      }));
      setMeetingRoomOptions(options);

      if (!roomIdToMatch && locationToMatch?.trim()) {
        const targetLoc = locationToMatch.trim().toLowerCase();
        const matched = options.find((r) => r.label.trim().toLowerCase() === targetLoc);
        if (matched) {
          setFormData((prev) => ({ ...prev, RoomId: Number(matched.value) }));
        }
      }
    }
  };

  const loadEditDepartment = async (jobOpeningMasterId: number) => {
    const res = await JobOpeningService.apiCallPullJobOpening({
      PageSize: 1,
      PageNumber: 1,
      JobOpeningMasterId: jobOpeningMasterId,
      ShowAll: true,
    });
    if (E.isLeft(res)) {
      addToast({ type: 'error', title: res.left.message });
      return;
    }

    if (res.right.Data?.[0]?.DepartmentMasterId) {
      setSelectedDepartmentId(res.right.Data[0].DepartmentMasterId);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const locName = editData?.Location || '';
    const parsedRoomId = Number(editData?.RoomId || 0);

    loadDepartments();
    loadMeetingRooms(locName, parsedRoomId);

    if (editData) {
      setFormData({
        InterviewId: editData.InterviewId || 0,
        UniqueKey: editData.UniqueKey || initialFormState().UniqueKey,
        CandidateId: String(editData.CandidateId || ''),
        JobOpeningMasterId: editData.JobOpeningMasterId || 0,
        Stage: editData.Stage || '',
        InterviewPanel: editData.InterviewPanel || '',
        InterviewDate: convert_yy_mm_dd_tt_mm_To_Yyyy_mm_dd(editData.InterviewDate),
        InterviewTime: parseTimeFromISO(`1970-01-01T${editData.InterviewTime || ''}`),
        RoomId: parsedRoomId,
        Remarks: editData.Remarks || '',
      });
      setSelectedInterviewerValues(editData.InterviewPanel || null);
      const deptId = Number(editData.DepartmentMasterId || 0);
      setSelectedDepartmentId(deptId);
      if (!deptId && editData.JobOpeningMasterId) {
        loadEditDepartment(editData.JobOpeningMasterId);
      }
      setDropdownLabels({
        candidateName: editData.CandidateName || '',
        jobOpeningName: editData.RoleName || '',
      });
    } else if (initialCandidate || initialJobOpening) {
      const candidateIdStr = initialCandidate?.candidateId ? String(initialCandidate.candidateId) : '';
      const deptId = initialJobOpening?.departmentId || 0;
      const jobOpeningId = initialJobOpening?.jobOpeningId || 0;
      const resolvedStage = initialCandidate?.stage || '';

      setFormData({
        ...initialFormState(),
        CandidateId: candidateIdStr,
        JobOpeningMasterId: jobOpeningId,
        Stage: resolvedStage,
        InterviewDate: initialDate ? formatDate_yyyy_mm_dd(initialDate) : '',
      });
      setSelectedInterviewerValues(null);
      setSelectedDepartmentId(deptId);
      setDropdownLabels({
        candidateName: initialCandidate?.candidateName || '',
        jobOpeningName: initialJobOpening?.jobRoleName || '',
      });
    } else {
      setFormData({
        ...initialFormState(),
        InterviewDate: initialDate ? formatDate_yyyy_mm_dd(initialDate) : '',
      });
      setSelectedInterviewerValues(null);
      setSelectedDepartmentId(0);
      setDropdownLabels({});
    }

    setErrors({});
  }, [isOpen, editData, initialCandidate, initialJobOpening, initialDate]);

  const handleFieldChange = (field: keyof AddUpdateCandidateInterviewRequest, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateScheduleInterviewForm = (): {
    isValid: boolean;
    errors: { [key: string]: string };
  } => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.JobOpeningMasterId) {
      newErrors.JobOpeningMasterId = 'Job opening is required';
    }

    if (!formData.CandidateId) {
      newErrors.CandidateId = 'Candidate is required';
    }

    const panel = (formData.InterviewPanel || '').trim();
    if (!panel) {
      newErrors.InterviewPanel = 'Interviewers is required';
    } else if (panel.split(',').filter(Boolean).length > 3) {
      newErrors.InterviewPanel = 'Maximum 3 interviewers can be selected';
    }

    if (!formData.InterviewDate) {
      newErrors.InterviewDate = 'Interview date is required';
    }

    if (!formData.InterviewTime) {
      newErrors.InterviewTime = 'Interview time is required';
    }

    if (!formData.RoomId) {
      newErrors.RoomId = 'Meeting room is required';
    }

    if (!formData.Stage?.trim()) {
      newErrors.Stage = 'Stage is required';
    }

    return {
      isValid: Object.keys(newErrors).length === 0,
      errors: newErrors,
    };
  };

  const buildCandidateInterviewPayload = (): AddUpdateCandidateInterviewRequest => {
    const dateStr =
      convert_yy_mm_dd_tt_mm_To_Yyyy_mm_dd(formData.InterviewDate) || formatDate_yyyy_mm_dd(new Date());
    const rawTime = (formData.InterviewTime || getCurrentTime()).trim();
    const timeFormatted = rawTime.length === 5 ? `${rawTime}:00` : rawTime;
    const dateObj = new Date(`${dateStr}T${timeFormatted}`);
    const isoInterviewDate = !isNaN(dateObj.getTime())
      ? dateObj.toISOString()
      : `${dateStr}T${timeFormatted}.000Z`;

    return {
      InterviewId: Number(formData.InterviewId) || 0,
      UniqueKey: formData.UniqueKey || initialFormState().UniqueKey,
      CandidateId: String(formData.CandidateId),
      JobOpeningMasterId: Number(formData.JobOpeningMasterId),
      Stage: formData.Stage.trim(),
      InterviewPanel: formData.InterviewPanel.trim(),
      InterviewDate: isoInterviewDate,
      InterviewTime: rawTime.slice(0, 5),
      RoomId: Number(formData.RoomId) || 0,
      Remarks: (formData.Remarks || '').trim(),
    };
  };

  const handleModalClose = () => {
    setFormData(initialFormState());
    setErrors({});
    setSelectedInterviewerValues(null);
    setDropdownLabels({});
    setSelectedDepartmentId(0);
    onClose();
  };

  const handleAddUpdateInterview = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrors({});

    const validation = validateScheduleInterviewForm();

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    await runApiWithLoader(
      setIsLoading,
      () => {},
      async () => {
        const payload = buildCandidateInterviewPayload();
        const response = await CandidateInterviewService.apiCallAddUpdateCandidateInterview(payload);

        if (E.isRight(response)) {
          addToast({ type: 'success', title: response.right.SuccessMessage?.[0] });
          const interviewDate = formData.InterviewDate;
          handleModalClose();
          onSuccess?.({ interviewDate });
        } else {
          addToast({ type: 'error', title: response.left.message });
        }
        return response;
      },
      undefined,
      (error: any) => addToast({ type: 'error', title: error.message }),
      undefined,
      editData ? 'Update Interview' : 'Schedule Interview',
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleModalClose}
      onCancel={handleModalClose}
      title={
        !editData
          ? 'Schedule Interview'
          : isViewOnlyInterview
            ? 'View Interview'
            : 'Update Interview'
      }
      onSubmit={isViewOnlyInterview ? (event) => event.preventDefault() : handleAddUpdateInterview}
      saveText={
        isViewOnlyInterview
          ? ''
          : !editData
            ? 'Schedule'
            : 'Update'
      }
      cancelText={isViewOnlyInterview ? 'Close' : 'Cancel'}
      loading={isLoading}
      size="xl"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <SinglePageSelection
          label="Department"
          placeholder="Select Department"
          value={selectedDepartmentId ? String(selectedDepartmentId) : ''}
          valueKey="id"
          disabled={isDepartmentLocked}
          className={isDepartmentLocked ? '[&>div:first-of-type]:!bg-[#f3f4f6]' : ''}
          options={departments}
          onChange={(value) => {
            if (isDepartmentLocked) return;
            setSelectedDepartmentId(Number(value) || 0);
            handleFieldChange('JobOpeningMasterId', 0);
            handleFieldChange('CandidateId', '');
            setDropdownLabels((prev) => ({ ...prev, jobOpeningName: '', candidateName: '' }));
          }}
        />

        <div className={isJobOpeningLocked ? '[&_div[role=button]]:opacity-60 [&_div[role=button]]:!bg-[#f3f4f6] [&_div[role=button]_span]:!text-gray-500' : ''}>
          <SingleSelectDropdownWithPagination
            key={`job-opening-${selectedDepartmentId}`}
            label="Job Role Opening"
            title="Select Job Opening"
            size="lg"
            disabled={isJobOpeningLocked || !selectedDepartmentId}
            dataFetchCallBack={(pageNumber, params) =>
              fetchJobOpeningMasterDropdown(pageNumber, {
                value: params?.value,
                departmentId: selectedDepartmentId,
              })
            }
            onSelected={(item) => {
              if (isJobOpeningLocked) return;
              if (!item) {
                handleFieldChange('JobOpeningMasterId', 0);
                handleFieldChange('CandidateId', '');
                setDropdownLabels((prev) => ({ ...prev, jobOpeningName: '', candidateName: '' }));
                return;
              }

              handleFieldChange('JobOpeningMasterId', Number(item.value));
              handleFieldChange('CandidateId', '');
              setDropdownLabels((prev) => ({ ...prev, jobOpeningName: item.label, candidateName: '' }));
            }}
            initialValue={createDropdownInitialValue(
              formData.JobOpeningMasterId,
              dropdownLabels.jobOpeningName,
            )}
            error={errors.JobOpeningMasterId}
          />
        </div>

        <div className={isCandidateLocked ? '[&_div[role=button]]:opacity-60 [&_div[role=button]]:!bg-[#f3f4f6] [&_div[role=button]_span]:!text-gray-500' : ''}>
          <SingleSelectDropdownWithPagination
            key={`candidate-${formData.JobOpeningMasterId}`}
            label="Candidate"
            title="Select Candidate"
            required
            disabled={isCandidateLocked || !formData.JobOpeningMasterId}
            dataFetchCallBack={(pageNumber, params) =>
              fetchCandidateDropdown(pageNumber, {
                value: params?.value,
                jobOpeningId: formData.JobOpeningMasterId,
                departmentId: selectedDepartmentId,
              })
            }
            onSelected={(item) => {
              if (isCandidateLocked) return;
              if (!item) {
                handleFieldChange('CandidateId', '');
                setDropdownLabels((prev) => ({ ...prev, candidateName: '' }));
                return;
              }

              handleFieldChange('CandidateId', String(item.value));
              setDropdownLabels((prev) => ({ ...prev, candidateName: item.label }));
            }}
            initialValue={createDropdownInitialValue(
              formData.CandidateId,
              dropdownLabels.candidateName,
            )}
            error={errors.CandidateId}
          />
        </div>

        <div>
          <MultiSelectPagination
            label="Interviewers"
            title="Select Interviewers"
            required
            disabled={isViewOnlyInterview}
            dataFetchCallBack={fetchEmployeeMasterDropdown}
            selectedValues={interviewerDropdown.selectedValues}
            options={interviewerOptions}
            onChange={(values) => {
              if (values.length > 3) {
                addToast({ type: 'warning', title: 'Maximum 3 interviewers can be selected' });
                return;
              }
              const { idsString } = interviewerDropdown.handleChange(values);
              setSelectedInterviewerValues(idsString || null);
              handleFieldChange('InterviewPanel', idsString);
            }}
            error={errors.InterviewPanel}
          />
        </div>

        <SinglePageSelection
          label="Stage"
          placeholder="Select Stage"
          required
          searchable={false}
          value={formData.Stage || ''}
          options={INTERVIEW_STAGE_OPTIONS.map((opt) => ({
            id: opt.id,
            label: opt.name,
            value: opt.id,
          }))}
          disabled={isStageLocked}
          className={isStageLocked ? '[&>div:first-of-type]:!bg-[#f3f4f6]' : ''}
          onChange={(val) => handleFieldChange('Stage', String(val || ''))}
          error={errors.Stage}
        />

        <DatePickerInput
          label="Interview Date"
          required
          disabled={isViewOnlyInterview}
          value={formatDate_dd_mm_yyyy(formData.InterviewDate)}
          onChange={(value) => handleFieldChange('InterviewDate', convert_dd_mm_yyyy_To_Yyyy_mm_dd(value))}
          minDate={new Date()}
          error={errors.InterviewDate}
        />

        <TimePicker
          label="Interview Time"
          required
          format={24}
          disabled={isViewOnlyInterview}
          value={formData.InterviewTime}
          onChange={(value) => handleFieldChange('InterviewTime', value)}
          error={errors.InterviewTime}
        />

        <div className="sm:col-span-2">
          <SinglePageSelection
            label="Meeting Room"
            placeholder="Select Meeting Room"
            required
            searchable
            value={formData.RoomId ? String(formData.RoomId) : ''}
            options={allMeetingRoomOptions}
            disabled={isViewOnlyInterview}
            className={isViewOnlyInterview ? '[&>div:first-of-type]:!bg-[#f3f4f6]' : ''}
            onChange={(val) => {
              const selectedId = Number(val) || 0;
              const selectedRoom = allMeetingRoomOptions.find((r) => r.value === String(val));
              setFormData((prev) => ({
                ...prev,
                RoomId: selectedId,
                Location: selectedRoom?.label || '',
              }));
              if (errors.RoomId) {
                setErrors((prev) => ({ ...prev, RoomId: '' }));
              }
            }}
            error={errors.RoomId}
          />
        </div>

        <div className="sm:col-span-2">
          <TextArea
            label="Remark"
            autoResize={false}
            disabled={isViewOnlyInterview}
            value={formData.Remarks}
            onChange={(event) => handleFieldChange('Remarks', event.target.value)}
            placeholder="Enter Remark"
          />
        </div>
      </div>
    </Modal>
  );
};

export default ScheduleInterviewModal;
