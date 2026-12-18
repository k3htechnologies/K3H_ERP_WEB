import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as E from 'fp-ts/Either';

import { Input } from '@/ui/components/forms';
import { TextArea } from '@/ui/components/forms/Textarea';
import { runApiWithLoader } from '@/core/utils';
import { useToast } from '@/core/hooks/useToast';
import { Loader } from '@/core/utils/loader';
import {
  ACTIVE_INACTIVE_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  EXPERIENCE_RANGE_OPTIONS,
  WORK_MODE_OPTIONS,
} from '@/core/constants';
import { createDropdownInitialValue } from '@/core/utils/createDropdownInitialValue';
import { filterNumbers } from '@/core/utils/fileValidation';
import {
  fetchJobOpeningDepartmentDropdown,
  fetchJobOpeningJobTitleDropdown,
} from '@/features/hireSpace/jobOpening/jobOpeningDropDown';
import { useJobOpeningListState } from '@/features/hireSpace/jobOpening/context/JobOpeningListStateContext';
import { getExperienceRangeValue } from '@/features/hireSpace/jobOpening/utils/jobOpeningUtils';
import type {
  AddUpdateJobOpeningRequest,
  FilterWithPaginationJobOpeningRequest,
} from '@/features/hireSpace/jobOpening/models/JobOpeningModel';
import { JobOpeningService } from '@/features/hireSpace/jobOpening/services/JobOpeningService';
import { useMenuPermissions } from '@/features/menu/hooks/useMenuPermissions';
import { SinglePageSelection } from '@/ui/components/DropDown/SinglePageSelection';
import SingleSelectDropdownWithPagination from '@/ui/components/DropDown/SingleSelectDropdownWithPagination';
import BottomActionBar from '@/ui/components/forms/BottomActionBar';

const initialFormState = (): AddUpdateJobOpeningRequest => ({
  JobOpeningMasterId: 0,
  UniqueKey: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
  DepartmentMasterId: 0,
  JobRoleMasterId: 0,
  JobDescription: '',
  JobResponsibilities: '',
  JobRequirement: '',
  JobQualification: '',
  JobSkills: '',
  WorkMode: '',
  ExperienceYears: null,
  NumberOfOpenings: 0,
  WorkLocation: '',
  EmploymentType: '',
  JobRoleStatus: null,
});

export const AddUpdateJobOpening: React.FC = () => {
  const navigate = useNavigate();
  const { jobOpeningId } = useParams<{ jobOpeningId?: string }>();
  const { addToast } = useToast();
  const { canAction } = useMenuPermissions('/jobOpenings');
  const { listState } = useJobOpeningListState();

  const departmentId = listState.departmentId;
  const departmentName = departmentId > 0 ? listState.departmentName : '';
  const JobOpeningId = jobOpeningId ? Number(jobOpeningId) : 0;
  const isAddMode = JobOpeningId === 0;
  const isDepartmentSelectable = isAddMode && departmentId === 0;

  const [formData, setFormData] = useState<AddUpdateJobOpeningRequest>(() => ({
    ...initialFormState(),
    DepartmentMasterId: departmentId,
  }));
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [totalApplications, setTotalApplications] = useState<number>(
    () => (isAddMode ? 0 : Number(listState.totalApplications ?? 0))
  );
  const [errors, setErrors] = useState<{ [k: string]: string }>({});
  const [departments, setDepartments] = useState<{ id: string; label: string; count: number }[]>([]);
  const [dropdownLabels, setDropdownLabels] = useState<{ departmentName?: string; jobTitleName?: string }>({
    departmentName,
  });

  const isFieldsDisabled = !isAddMode && totalApplications > 0;


  const handleFieldChange = (field: keyof AddUpdateJobOpeningRequest, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const fetchDepartments = async () => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const result = await fetchJobOpeningDepartmentDropdown();
        setDepartments(result.itemList);
        return result;
      },
      undefined,
      (error: any) => {
        addToast({ type: 'error', title: error.message });
      },
      undefined,
      'Loading Departments',
    );
  };

  useEffect(() => {
    if (isDepartmentSelectable) {
      fetchDepartments();
    }
  }, []);

  useEffect(() => {
    if (!isAddMode) {
      fetchJobOpeningDetails();
    }
  }, [JobOpeningId]);


  const fetchJobOpeningDetails = async () => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const params: FilterWithPaginationJobOpeningRequest = {
          PageNumber: 1,
          PageSize: 1,
          JobOpeningMasterId: JobOpeningId,
        };

        const response = await JobOpeningService.apiCallPullJobOpening(params);

        if (E.isRight(response)) {
          const e = response.right.Data?.[0];

          if (e) {
            setTotalApplications(Number(e.TotalApplications ?? 0));
            setFormData({
              JobOpeningMasterId: e.JobOpeningMasterId,
              UniqueKey: e.UniqueKey,
              DepartmentMasterId: e.DepartmentMasterId,
              JobRoleMasterId: e.JobRoleMasterId,
              JobDescription: e.JobDescription || '',
              JobResponsibilities: e.JobResponsibilities || '',
              JobRequirement: e.JobRequirement || '',
              JobQualification: e.JobQualification || '',
              JobSkills: e.JobSkills || '',
              WorkMode: e.WorkMode || '',
              ExperienceYears: e.ExperienceYears ? String(e.ExperienceYears) : null,
              NumberOfOpenings: e.NumberOfOpenings || 0,
              WorkLocation: e.WorkLocation || '',
              EmploymentType: e.EmploymentType || '',
              JobRoleStatus: e.JobRoleStatus ?? null,
            });
            setDropdownLabels({
              departmentName: e.DepartmentName,
              jobTitleName: e.JobRoleName,
            });
          }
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
      'Loading Job Opening',
    );
  };


  const validateAddJobOpeningForm = (): {
    isValid: boolean;
    errors: { [key: string]: string };
  } => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.DepartmentMasterId) {
      newErrors.DepartmentMasterId = 'Department is required';
    }

    if (!formData.JobRoleMasterId) {
      newErrors.JobRoleMasterId = 'Job title is required';
    }

    if (!formData.JobDescription?.trim()) {
      newErrors.JobDescription = 'Job description is required';
    }

    if (!formData.JobResponsibilities?.trim()) {
      newErrors.JobResponsibilities = 'Job responsibilities are required';
    }

    if (!formData.JobRequirement?.trim()) {
      newErrors.JobRequirement = 'Job requirement is required';
    }

    if (!formData.JobQualification?.trim()) {
      newErrors.JobQualification = 'Qualification is required';
    }

    if (!formData.JobSkills?.trim()) {
      newErrors.JobSkills = 'Skills are required';
    }

    if (!formData.WorkMode?.trim()) {
      newErrors.WorkMode = 'Work mode is required';
    }

    if (!formData.ExperienceYears) {
      newErrors.ExperienceYears = 'Experience is required';
    }

    if (!formData.NumberOfOpenings) {
      newErrors.NumberOfOpenings = 'Number of openings is required';
    } else if (formData.NumberOfOpenings > 50) {
      newErrors.NumberOfOpenings = 'Number of openings cannot exceed 50';
    }

    if (!formData.WorkLocation?.trim()) {
      newErrors.WorkLocation = 'Work location is required';
    }

    if (!formData.EmploymentType?.trim()) {
      newErrors.EmploymentType = 'Employment type is required';
    }

    if (formData.JobRoleStatus === null) {
      newErrors.JobRoleStatus = 'Job role status is required';
    }

    return {
      isValid: Object.keys(newErrors).length === 0,
      errors: newErrors,
    };
  };


  const PushJobOpeningFormData = (): AddUpdateJobOpeningRequest => ({
    ...formData,
    ExperienceYears: formData.ExperienceYears ? String(formData.ExperienceYears) : null,
    JobRoleStatus: formData.JobRoleStatus ?? false,
  });

  const handleAddUpdateJobOpening = async () => {
    setErrors({});

    const validation = validateAddJobOpeningForm();

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const payload = PushJobOpeningFormData();

        const response = await JobOpeningService.apiCallAddUpdateJobOpening(payload);

        if (E.isRight(response)) {
          addToast({ type: 'success', title: response.right.SuccessMessage[0] });
          navigate('/jobOpenings');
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
      isAddMode ? 'Add Job Opening' : 'Update Job Opening',
    );
  };


  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
      <Loader loading={isLoading} title={loadingMessage}>
        <div />
      </Loader>

      <div className="flex-1 space-y-2 px-6 py-3 overflow-y-auto thin-scroll">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddUpdateJobOpening();
          }}
        >
          <div className="space-y-4 pb-3">
            <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-300 pb-2">Job Details</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              <div>
                {isDepartmentSelectable ? (
                  <SinglePageSelection
                    label="Select Department"
                    placeholder="Select Department"
                    value={formData.DepartmentMasterId ? String(formData.DepartmentMasterId) : ''}
                    valueKey="id"
                    onChange={(e) => {
                      const nextDepartmentId = Number(e) || 0;
                      if (nextDepartmentId !== formData.DepartmentMasterId) {
                        setFormData({
                          ...initialFormState(),
                          DepartmentMasterId: nextDepartmentId,
                        });
                        setDropdownLabels((prev) => ({ ...prev, jobTitleName: '' }));
                        setErrors({});
                      }
                    }}
                    options={departments}
                    error={errors.DepartmentMasterId}
                    required
                  />
                ) : (
                  <Input
                    label="Department Name"
                    placeholder="Enter Department Name"
                    value={dropdownLabels.departmentName || ''}
                    error={errors.DepartmentMasterId}
                    required
                    disabled
                  />
                )}
              </div>

              <div>
                <SingleSelectDropdownWithPagination
                  key={`job-title-${formData.DepartmentMasterId}`}
                  label="Job Title"
                  title="Select Job Title"
                  size="lg"
                  disabled={!isAddMode || !formData.DepartmentMasterId}
                  dataFetchCallBack={(pageNumber, params) =>
                    fetchJobOpeningJobTitleDropdown(pageNumber, {
                      value: params?.value,
                      departmentId: formData.DepartmentMasterId,
                    })
                  }
                  onSelected={(item) => {
                    if (!item) {
                      handleFieldChange('JobRoleMasterId', 0);
                      handleFieldChange('JobDescription', '');
                      handleFieldChange('JobResponsibilities', '');
                      handleFieldChange('JobRequirement', '');
                      handleFieldChange('JobQualification', '');
                      handleFieldChange('JobSkills', '');
                      setDropdownLabels((prev) => ({ ...prev, jobTitleName: '' }));
                      return;
                    }

                    handleFieldChange('JobRoleMasterId', Number(item.value));
                    handleFieldChange('JobDescription', item.RoleDescription);
                    handleFieldChange('JobResponsibilities', item.RoleResponsibility);
                    handleFieldChange('JobRequirement', item.JobRequirement);
                    handleFieldChange('JobQualification', item.RoleQualification);
                    handleFieldChange('JobSkills', item.RoleSkills);
                    setDropdownLabels((prev) => ({ ...prev, jobTitleName: item.label }));
                  }}
                  initialValue={createDropdownInitialValue(
                    formData.JobRoleMasterId,
                    dropdownLabels.jobTitleName,
                  )}
                  error={errors.JobRoleMasterId}
                />
              </div>

              <div>
                <TextArea
                  label="Job Description"
                  placeholder="Job Description"
                  value={formData.JobDescription || ''}
                  disabled
                  rows={3}
                  error={errors.JobDescription}
                />
              </div>

              <div>
                <TextArea
                  label="Job Responsibilities"
                  placeholder="Job Responsibilities"
                  value={formData.JobResponsibilities || ''}
                  disabled
                  rows={3}
                  error={errors.JobResponsibilities}
                />
              </div>

              <div>
                <TextArea
                  label="Job Requirement"
                  placeholder="Job Requirement"
                  value={formData.JobRequirement || ''}
                  disabled
                  rows={3}
                  error={errors.JobRequirement}
                />
              </div>

              <div>
                <TextArea
                  label="Qualifications"
                  placeholder="Qualifications"
                  value={formData.JobQualification || ''}
                  disabled
                  rows={3}
                  error={errors.JobQualification}
                />
              </div>

              <div className="md:col-span-2">
                <TextArea
                  label="Skills"
                  placeholder="Skills"
                  value={formData.JobSkills || ''}
                  disabled
                  rows={3}
                  error={errors.JobSkills}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-5">
            <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-300 pb-2">Basic Details</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              <div>
                <SinglePageSelection
                  label="Work Mode"
                  placeholder="Select Work Mode"
                  value={formData.WorkMode}
                  onChange={(e) => handleFieldChange('WorkMode', String(e))}
                  options={WORK_MODE_OPTIONS.map((opt) => ({ label: opt.name, value: opt.id }))}
                  required
                  error={errors.WorkMode}
                  disabled={isFieldsDisabled}
                />
              </div>

              <div>
                <SinglePageSelection
                  label="Experience (Years)"
                  placeholder="Select Experience (Years)"
                  value={getExperienceRangeValue(formData.ExperienceYears)}
                  onChange={(e) => handleFieldChange('ExperienceYears', e ? String(e) : null)}
                  options={EXPERIENCE_RANGE_OPTIONS.map((opt) => ({ label: opt.name, value: opt.id }))}
                  searchable={false}
                  required
                  error={errors.ExperienceYears}
                  disabled={isFieldsDisabled}
                />
              </div>

              <div>
                <Input
                  label="Number Of Openings"
                  placeholder="Enter Number Of Openings"
                  value={formData.NumberOfOpenings || ''}
                  maxLength={2}
                  onChange={(e) =>
                    handleFieldChange('NumberOfOpenings', Number(filterNumbers(e.target.value)) || 0)
                  }
                  required
                  error={errors.NumberOfOpenings}
                  disabled={isFieldsDisabled}
                />
              </div>

              <div>
                <Input
                  label="Work Location"
                  placeholder="Enter Location"
                  value={formData.WorkLocation}
                  onChange={(e) => handleFieldChange('WorkLocation', e.target.value)}
                  required
                  error={errors.WorkLocation}
                  disabled={isFieldsDisabled}
                />
              </div>

              <div>
                <SinglePageSelection
                  label="Employment Type"
                  placeholder="Select Employment Type"
                  value={formData.EmploymentType}
                  onChange={(e) => handleFieldChange('EmploymentType', String(e))}
                  options={EMPLOYMENT_TYPE_OPTIONS.map((opt) => ({ label: opt.name, value: opt.id }))}
                  required
                  error={errors.EmploymentType}
                  disabled={isFieldsDisabled}
                />
              </div>

              <div>
                <SinglePageSelection
                  label="Job Role Status"
                  placeholder="Select Status"
                  value={
                    formData.JobRoleStatus === null
                      ? ''
                      : formData.JobRoleStatus
                        ? 'Active'
                        : 'Inactive'
                  }
                  onChange={(e) => handleFieldChange('JobRoleStatus', String(e) === 'Active')}
                  options={ACTIVE_INACTIVE_OPTIONS.map((opt) => ({ label: opt.name, value: opt.id }))}
                  required
                  error={errors.JobRoleStatus}
                />
              </div>
            </div>
          </div>
        </form>
      </div>

      <BottomActionBar
        cancelText="Cancel"
        saveText={formData.JobOpeningMasterId ? 'Update' : 'Add'}
        onCancel={() => navigate(-1)}
        canAction={canAction}
        onSave={handleAddUpdateJobOpening}
        isLoading={isLoading}
      />
    </div>
  );
};

export default AddUpdateJobOpening;
