import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as E from 'fp-ts/Either';

import { useToast } from '@/core/hooks/useToast';
import { runApiWithLoader } from '@/core/utils';
import { Loader } from '@/core/utils/loader';
import { useJobRoleMasterListState } from '@/features/hireSpace/JobRoleMaster/context/JobRoleMasterListStateContext';
import type {
  AddUpdateJobRoleMasterRequest,
  FilterWithPaginationJobRoleMasterRequest,
} from '@/features/hireSpace/JobRoleMaster/models/JobRoleMasterModel';
import { JobRoleMasterService } from '@/features/hireSpace/JobRoleMaster/services/JobRoleMasterService';
import { fetchJobOpeningDepartmentDropdown } from '@/features/hireSpace/jobOpening/jobOpeningDropDown';
import { useMenuPermissions } from '@/features/menu/hooks/useMenuPermissions';
import { SinglePageSelection } from '@/ui/components/DropDown/SinglePageSelection';
import { Input } from '@/ui/components/forms';
import BottomActionBar from '@/ui/components/forms/BottomActionBar';
import HeaderActionBar from '@/ui/components/forms/HeaderActionBar';
import { TextArea } from '@/ui/components/forms/Textarea';

const initialFormState = (): AddUpdateJobRoleMasterRequest => ({
  JobRoleId: 0,
  UniqueKey: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
  DepartmentId: 0,
  RoleName: '',
  RoleDescription: '',
  RoleQualification: '',
  RoleResponsibility: '',
  JobRequirement: '',
  RoleSkills: '',
  IsCopy: '0',
});

export const AddUpdateJobRoleMaster: React.FC = () => {
  const navigate = useNavigate();
  const { jobRoleId } = useParams<{ jobRoleId?: string }>();
  const { addToast } = useToast();
  const { canAction } = useMenuPermissions('/jobRoleMaster');
  const { listState } = useJobRoleMasterListState();

  const departmentId = listState.departmentId;
  const departmentName = departmentId > 0 ? listState.departmentName : '';
  const JobRoleId = jobRoleId ? Number(jobRoleId) : 0;
  const isAddMode = JobRoleId === 0;
  const isDepartmentSelectable = isAddMode && departmentId === 0;

  const [formData, setFormData] = useState<AddUpdateJobRoleMasterRequest>(() => ({
    ...initialFormState(),
    DepartmentId: departmentId,
  }));
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [errors, setErrors] = useState<{ [k: string]: string }>({});
  const [departments, setDepartments] = useState<{ id: string; label: string; count: number }[]>([]);
  const [dropdownLabels, setDropdownLabels] = useState<{ departmentName?: string }>({
    departmentName,
  });

  const handleFieldChange = (field: keyof AddUpdateJobRoleMasterRequest, value: any) => {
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
      fetchJobRoleMasterDetails();
    }
  }, [JobRoleId]);

  const fetchJobRoleMasterDetails = async () => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const params: FilterWithPaginationJobRoleMasterRequest = {
          PageNumber: 1,
          PageSize: 1,
          JobRoleId: JobRoleId,
        };

        const response = await JobRoleMasterService.apiCallPullJobRoleMaster(params);

        if (E.isRight(response)) {
          const e = response.right.Data?.[0];

          if (e) {
            setFormData({
              JobRoleId: e.JobRoleId,
              UniqueKey: e.UniqueKey,
              DepartmentId: e.DepartmentId,
              RoleName: e.RoleName || '',
              RoleDescription: e.RoleDescription || '',
              RoleQualification: e.RoleQualification || '',
              RoleResponsibility: e.RoleResponsibility || '',
              JobRequirement: e.JobRequirement || '',
              RoleSkills: e.RoleSkills || '',
              IsCopy: e.IsCopy || '0',
            });

            setDropdownLabels({
              departmentName: e.DepartmentName || '',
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
      'Loading Job Role',
    );
  };


  const validateAddJobRoleMasterForm = (): {
    isValid: boolean;
    errors: { [key: string]: string };
  } => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.DepartmentId || formData.DepartmentId <= 0) {
      newErrors.DepartmentId = 'Department is required.';
    }

    if (!formData.RoleName?.trim()) {
      newErrors.RoleName = 'Role Name is required.';
    }

    if (!formData.RoleSkills?.trim()) {
      newErrors.RoleSkills = 'Skills are required.';
    }

    if (!formData.RoleDescription?.trim()) {
      newErrors.RoleDescription = 'Role Description is required.';
    }

    if (!formData.RoleResponsibility?.trim()) {
      newErrors.RoleResponsibility = 'Responsibilities are required.';
    }

    if (!formData.JobRequirement?.trim()) {
      newErrors.JobRequirement = 'Job Requirements are required.';
    }

    if (!formData.RoleQualification?.trim()) {
      newErrors.RoleQualification = 'Qualifications are required.';
    }

    return {
      isValid: Object.keys(newErrors).length === 0,
      errors: newErrors,
    };
  };

  const handleAddUpdateJobRoleMaster = async () => {
    setErrors({});

    const validation = validateAddJobRoleMasterForm();

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const payload: AddUpdateJobRoleMasterRequest = {
          ...formData,
          RoleName: formData.RoleName.trim(),
          RoleSkills: formData.RoleSkills.trim(),
          RoleDescription: formData.RoleDescription.trim(),
          RoleResponsibility: formData.RoleResponsibility.trim(),
          JobRequirement: formData.JobRequirement.trim(),
          RoleQualification: formData.RoleQualification.trim(),
        };

        const response = await JobRoleMasterService.apiCallAddUpdateJobRoleMaster(payload);

        if (E.isRight(response)) {
          addToast({ type: 'success', title: response.right.SuccessMessage[0] });
          navigate('/jobRoleMaster');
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
      isAddMode ? 'Add Job Role' : 'Update Job Role',
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
      <Loader loading={isLoading} title={loadingMessage}>
        <div />
      </Loader>

      <div className="flex-1 space-y-2 px-6 py-3 overflow-y-auto thin-scroll">
        <div className="border-b border-gray-300 pb-2">
          <HeaderActionBar
            titleText={isAddMode ? 'Add Job Role' : 'Edit Job Role'}
            canAction={false}
            isLoading={isLoading}
          />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddUpdateJobRoleMaster();
          }}
        >
          <div className="space-y-4 pb-3 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                {isDepartmentSelectable ? (
                  <SinglePageSelection
                    label="Department"
                    placeholder="Select Department"
                    value={formData.DepartmentId ? String(formData.DepartmentId) : ''}
                    valueKey="id"
                    onChange={(e) => {
                      const nextDepartmentId = Number(e) || 0;
                      if (nextDepartmentId !== formData.DepartmentId) {
                        setFormData({
                          ...initialFormState(),
                          DepartmentId: nextDepartmentId,
                        });
                        setErrors({});
                      }
                    }}
                    options={departments}
                    error={errors.DepartmentId}
                    required
                  />
                ) : (
                  <Input
                    label="Department Name"
                    placeholder="Enter Department Name"
                    value={dropdownLabels.departmentName || ''}
                    error={errors.DepartmentId}
                    required
                    disabled
                  />
                )}
              </div>

              <div>
                <Input
                  label="Role Name"
                  placeholder="Enter Role Name"
                  value={formData.RoleName}
                  onChange={(event) => handleFieldChange('RoleName', event.target.value)}
                  maxLength={50}
                  error={errors.RoleName}
                  required
                />
              </div>

              <div>
                <Input
                  label="Skills"
                  placeholder="Enter skills comma-separated"
                  value={formData.RoleSkills}
                  onChange={(event) => handleFieldChange('RoleSkills', event.target.value)}
                  error={errors.RoleSkills}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <TextArea
                  label="Role Description"
                  placeholder="Enter Role Description"
                  value={formData.RoleDescription}
                  onChange={(event) => handleFieldChange('RoleDescription', event.target.value)}
                  error={errors.RoleDescription}
                  rows={6}
                  required
                />
              </div>

              <div>
                <TextArea
                  label="Responsibilities"
                  placeholder="Enter Responsibilities"
                  value={formData.RoleResponsibility}
                  onChange={(event) => handleFieldChange('RoleResponsibility', event.target.value)}
                  error={errors.RoleResponsibility}
                  rows={6}
                  required
                />
              </div>

              <div>
                <TextArea
                  label="Job Requirements"
                  placeholder="Enter Job Requirements"
                  value={formData.JobRequirement}
                  onChange={(event) => handleFieldChange('JobRequirement', event.target.value)}
                  error={errors.JobRequirement}
                  rows={6}
                  required
                />
              </div>

              <div>
                <TextArea
                  label="Qualifications"
                  placeholder="Enter Qualifications"
                  value={formData.RoleQualification}
                  onChange={(event) => handleFieldChange('RoleQualification', event.target.value)}
                  error={errors.RoleQualification}
                  rows={6}
                  required
                />
              </div>
            </div>
          </div>
        </form>
      </div>

      <BottomActionBar
        cancelText="Cancel"
        saveText={formData.JobRoleId ? 'Update' : 'Add'}
        onCancel={() => navigate(-1)}
        canAction={canAction}
        onSave={() => {
          handleAddUpdateJobRoleMaster();
        }}
        isLoading={isLoading}
      />
    </div>
  );
};

export default AddUpdateJobRoleMaster;
