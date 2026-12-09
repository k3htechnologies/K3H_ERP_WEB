import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Input } from "@/ui/components/forms/Input";
import { Loader } from "@/core/utils/loader";
import { useToast } from "@/core/hooks/useToast";
import { outDoorService } from "@/features/outdoor/services/OutDoorDataService";
import type { AddUpdateOutDoor, FilterWithPaginationOutDoor } from "../models/OutDoorModel";
import * as E from "fp-ts/Either";
import { DatePickerInput } from "@/ui/components/forms/Datepicker";
import { MultiFilePicker, type FileValue } from "@/ui/components/ImagePicker/MultiFilePicker";
import MultiSelectPagination from "@/ui/components/DropDown/Multiselectpagination";
import { fetchEmployeeMasterDropdown } from "@/features/employeeMaster/employeeMasterDropDown";
import { convert_dd_mm_yyyy_To_Yyyy_mm_dd, formatDate_dd_mm_yyyy, convert_yy_mm_dd_tt_mm_To_Yyyy_mm_dd, parseTimeFromISO } from "@/core/utils/dateFormat";
import { runApiWithLoader } from '@/core/utils';
import { useMultiSelectDropdown } from '@/core/hooks/useMultiSelectDropdown';
import BottomActionBar from "@/ui/components/forms/BottomActionBar";
import { useMenuPermissions } from "@/features/menu/hooks/useMenuPermissions";
import { TextArea } from "@/ui/components/forms/Textarea";
import { getCurrentTime } from "@/core/utils/comman";
import { Modal } from "@/ui/components/Modal/Modal";
import { BriefcaseBusiness, Clock, Info, X } from "lucide-react";
import { TimePickerCustomize } from "@/ui/components/TimePicker/TimePickerCustomize";
import { Button } from "@/ui/components/forms";

const initialFormState = (): AddUpdateOutDoor => ({
  OutdoorId: 0,
  Uniquekey: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  OutDoorDate: new Date().toISOString().split("T")[0],
  OutDoorTime: getCurrentTime(),
  AccompaniedById: "",
  DepartmentId: 0,
  CompanyName: "",
  CompanyAddress: "",
  VisitingCardURL: "",
  RemoveVisitingCardURL: "",
  Purpose: "",
  Conclusion: "",
  PunchIn: "",
  PunchOut: "",
  PunchInAddress: "",
  PunchOutAddress: "",
});

export const AddUpdateOutDoorPage: React.FC = () => {

  const [outdoorFormData, setOutdoorFormData] = useState<AddUpdateOutDoor>(() => initialFormState());
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const navigate = useNavigate();
  const { OutdoorId } = useParams<{ OutdoorId?: string }>();
  const outdoorId = OutdoorId ? Number(OutdoorId) : 0;
  const isAddMode = outdoorId === 0;
  const { addToast } = useToast();
  const [errors, setErrors] = useState<{ [k: string]: string }>({});
  const [selectedTime, setSelectedTime] = useState<string>(getCurrentTime);

  const [visitingCardFiles, setVisitingCardFiles] = useState<FileValue[]>([]);
  const [removedVisitingCardUrls, setRemovedVisitingCardUrls] = useState<string[]>([]);
  const [visitingCardURL, setVisitingCardURL] = useState<string>("");
  const [selectedAccompaniedValues, setSelectedAccompaniedValues] = useState<string | number | null>(null);

  const [conclusionModalOpen, setConclusionModalOpen] = useState(false);
  const [conclusionText, setConclusionText] = useState("");

  const { canAction } = useMenuPermissions('/outdoor');
  const [timePickerField, setTimePickerField] = useState<{ field: keyof AddUpdateOutDoor; value: string; } | null>(null);
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
  const isDateSelected = Boolean(outdoorFormData.OutDoorTime && outdoorFormData.OutDoorTime.trim() !== "");

  const handleFieldChange = (field: keyof AddUpdateOutDoor, value: string | number) => {
    setOutdoorFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  useEffect(() => {
    if (!isAddMode) {
      fetchOutDoorData();
    }

    setOutdoorFormData(initialFormState());
    setSelectedTime(getCurrentTime());
    setSelectedAccompaniedValues(null);
    setVisitingCardFiles([]);
    setVisitingCardURL("");
    setRemovedVisitingCardUrls([]);
    setErrors({});
    setConclusionText("");
    setConclusionModalOpen(false);

    if (OutdoorId && Number(OutdoorId) > 0) {
      fetchOutDoorData();
    }

  }, [OutdoorId]);

  const fetchOutDoorData = async () => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const params: FilterWithPaginationOutDoor = {
          PageNumber: 1,
          PageSize: 1,
          OutdoorId: Number(OutdoorId)
        }

        const response = await outDoorService.apiCallPullOutDoor(params);

        if (E.isRight(response)) {

          const e = response.right.Data?.[0];

          if (e) {

            const parsedDate = convert_yy_mm_dd_tt_mm_To_Yyyy_mm_dd(e.OutDoorDate || "") || "";
            const parsedTime = parseTimeFromISO(e.OutDoorTime || "");

            setOutdoorFormData(prev => ({
              ...prev,
              OutdoorId: e.OutdoorId ?? prev.OutdoorId,
              Uniquekey: e.Uniquekey ?? prev.Uniquekey,
              OutDoorDate: parsedDate || prev.OutDoorDate,
              OutDoorTime: parsedTime || prev.OutDoorTime,
              AccompaniedById: e.AccompaniedById ?? prev.AccompaniedById,
              DepartmentId: Number(e.DepartmentId) || prev.DepartmentId,
              CompanyName: e.CompanyName ?? prev.CompanyName,
              CompanyAddress: e.CompanyAddress ?? prev.CompanyAddress,
              VisitingCardURL: e.VisitingCardURL ?? prev.VisitingCardURL,
              RemoveVisitingCardURL: "",
              Purpose: e.Purpose ?? prev.Purpose,
              Conclusion: e.Conclusion ?? prev.Conclusion,
              PunchIn: e.PunchIn ?? prev.PunchIn,
              PunchOut: e.PunchOut ?? prev.PunchOut,
              PunchInAddress: e.PunchInAddress ?? prev.PunchInAddress,
              PunchOutAddress: e.PunchOutAddress ?? prev.PunchOutAddress,
            }));

            setSelectedAccompaniedValues(e.AccompaniedById || null);
            setVisitingCardFiles([]);
            setVisitingCardURL(e.VisitingCardURL || "");
            setRemovedVisitingCardUrls([]);
            setSelectedTime(parsedTime);
          }
        } else {
          addToast({ type: 'error', title: response.left.message });
        }
        return response
      },
      undefined,
      (error: any) => {
        addToast({ type: 'error', title: error.message })
      },
      undefined,
      'Loading Outdoor'
    )
  }

  const accompaniedDropdown = useMultiSelectDropdown({
    value: selectedAccompaniedValues,
    fetchCallback: fetchEmployeeMasterDropdown,
    autoFetchOptions: true,
  });

  const validateForm = (): {
    isValid: boolean
    errors: { [key: string]: string }
  } => {
    const newErrors: { [key: string]: string } = {};

    if (!outdoorFormData.OutDoorDate?.trim()) {
      newErrors.OutDoorDate = "Outdoor date is required";
    }
    if (!outdoorFormData.OutDoorTime?.trim()) {
      newErrors.OutDoorTime = "Outdoor time is required";
    }

    if (!outdoorFormData.CompanyName?.trim()) {
      newErrors.CompanyName = "Company name is required";
    }

    if (!outdoorFormData.CompanyAddress?.trim()) {
      newErrors.CompanyAddress = "Company address is required";
    }

    if (!outdoorFormData.Purpose?.trim()) {
      newErrors.Purpose = "Purpose is required";
    }

    if (!outdoorFormData.AccompaniedById?.trim()) {
      newErrors.AccompaniedById = "Accompanied by field is required.";
    }

    return {
      isValid: Object.keys(newErrors).length === 0,
      errors: newErrors
    };
  };

  const PushOutDoorFormData = (): FormData => {

    const fd = new FormData();

    fd.append('OutdoorId', String(outdoorFormData.OutdoorId ?? 0));
    fd.append('Uniquekey', outdoorFormData.Uniquekey ?? '');
    fd.append('OutDoorDate', outdoorFormData.OutDoorDate);
    fd.append('OutDoorTime', outdoorFormData.OutDoorTime);
    fd.append('AccompaniedById', outdoorFormData.AccompaniedById ?? '');
    fd.append('DepartmentId', String(outdoorFormData.DepartmentId ?? 0));
    fd.append('CompanyName', outdoorFormData.CompanyName ?? '');
    fd.append('CompanyAddress', outdoorFormData.CompanyAddress ?? '');
    fd.append('Purpose', outdoorFormData.Purpose ?? '');
    fd.append('Conclusion', outdoorFormData.Conclusion ?? '');
    fd.append('PunchIn', outdoorFormData.PunchIn ?? '');
    fd.append('PunchOut', outdoorFormData.PunchOut ?? '');
    fd.append('PunchInAddress', outdoorFormData.PunchInAddress ?? '');
    fd.append('PunchOutAddress', outdoorFormData.PunchOutAddress ?? '');

    visitingCardFiles.forEach(file => {
      if (file instanceof File) {
        fd.append('VisitingCardURL', file);
      }
    });

    fd.append('RemoveVisitingCardURL', removedVisitingCardUrls.join(','));

    return fd;
  };

  const handleSubmit = async () => {
    setErrors({})

    const validation = validateForm()

    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const payload = PushOutDoorFormData();

        const apiResponse = await outDoorService.apiCallAddUpdateOutDoor(payload);

        if (E.isRight(apiResponse)) {

          addToast({ type: "success", title: apiResponse.right.SuccessMessage[0] });
          navigate("/outdoor");
        }
        else {
          addToast({ type: "error", title: apiResponse.left.message, });
        }
        return apiResponse;
      },
      undefined,
      (error: any) => {
        addToast({ type: 'error', title: error.message })
      },
      undefined,
      isAddMode ? 'Add Outdoor' : 'Update Outdoor'
    )
  };

  const handleOpenConclusionModal = useCallback(() => {
    setConclusionText(outdoorFormData.Conclusion || "");
    setConclusionModalOpen(true);
  }, [outdoorFormData.Conclusion, isAddMode]);

  const handleCloseConclusionModal = () => {
    setConclusionModalOpen(false);
    setConclusionText("");
  };

  const handleRemoveAccompaniedEmployee = (employeeId: string | number) => {
    const updatedIds = (outdoorFormData.AccompaniedById ?? "")
      .split(",")
      .map(id => id.trim())
      .filter(id => id !== String(employeeId))
      .join(",");

    setSelectedAccompaniedValues(updatedIds || null);
    handleFieldChange("AccompaniedById", updatedIds);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
      <Loader loading={isLoading} title={loadingMessage}>  <div /> </Loader>

      <div className="flex-1 space-y-2 px-6 py-3">
        <form onSubmit={handleSubmit}>

          <div className="space-y-4 pb-3">
            <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-500 pb-2">Schedule Visit</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">

              <div>
                <DatePickerInput
                  label="Outdoor Date"
                  value={formatDate_dd_mm_yyyy(outdoorFormData.OutDoorDate)}
                  onChange={(val) => handleFieldChange('OutDoorDate', convert_dd_mm_yyyy_To_Yyyy_mm_dd(val) || '')}
                  required
                  disabled={!!outdoorFormData.Conclusion}
                  error={errors.OutDoorDate}
                />
              </div>

              <div>

                <Input
                  label="Meeting Time"
                  disabled={!isDateSelected}
                  readOnly
                  required
                  error={errors.OutDoorTime}
                  value={
                    outdoorFormData.OutDoorTime && outdoorFormData.OutDoorTime.length >= 16 ? outdoorFormData.OutDoorTime.substring(11, 16) : selectedTime
                  }
                  onClick={() => {
                    if (!isDateSelected) return;

                    setTimePickerField({
                      field: "OutDoorTime",
                      value: outdoorFormData.OutDoorTime || "",
                    });

                    setIsTimePickerOpen(true);
                  }}
                  rightIcon={<Clock className={`h-8 w-8 ${!isDateSelected ? 'opacity-50' : ''}`} />}
                />

                <TimePickerCustomize
                  isOpen={isTimePickerOpen}
                  title={"Select Appointment Time"}
                  value={
                    timePickerField?.value && timePickerField.value.length >= 16 ? timePickerField.value.substring(11, 16) : "00:00"
                  }
                  onClose={() => {
                    setIsTimePickerOpen(false);
                    setTimePickerField(null);
                  }}
                  onConfirm={(time) => {

                    if (timePickerField) {

                      const existingDate = outdoorFormData.OutDoorTime ? outdoorFormData.OutDoorTime.substring(0, 10) : '';
                      const updatedDateTime = `${existingDate}T${time}:00`;
                      handleFieldChange(timePickerField.field, updatedDateTime);
                    }

                    setIsTimePickerOpen(false);
                    setTimePickerField(null);
                  }}
                />

              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 gap-6">

              <MultiSelectPagination
                label="Accompanied By"
                required
                dataFetchCallBack={fetchEmployeeMasterDropdown}
                selectedValues={accompaniedDropdown.selectedValues}
                options={accompaniedDropdown.initialOptions}
                onChange={(values) => {
                  const { idsString } = accompaniedDropdown.handleChange(values);
                  setSelectedAccompaniedValues(idsString || null);
                  handleFieldChange("AccompaniedById", idsString);
                  if (errors.AccompaniedById) {
                    setErrors((prev) => ({ ...prev, AccompaniedById: '' }));
                  }
                }}
                error={errors.AccompaniedById}
              />

              <div className="space-y-2 grid md:grid-cols-3 lg:grid-cols-3 gap-2">
                {accompaniedDropdown.initialOptions
                  .filter((employee: any) =>
                    (outdoorFormData.AccompaniedById ?? "")
                      .split(",")
                      .map(id => id.trim())
                      .includes(String(employee.value))
                  )
                  .map((employee: any) => (
                    <div
                      key={employee.value}
                      className="rounded-lg border border-[#DDD6FE] bg-[#F5F3FF] px-3 py-3"
                    >
                      <div className="flex items-center justify-between gap-2">

                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-6 w-6 rounded-full bg-purple-200 flex items-center justify-center text-sm font-semibold text-purple-700 shrink-0">
                            {employee.label?.charAt(0)?.toUpperCase()}
                          </div>

                          <span className="text-sm font-medium text-gray-800 truncate">
                            {employee.label}
                          </span>
                        </div>

                        <Button
                          color="transparent"
                          isborderRadius
                          style={{ color: "black" }}
                          size="sm"
                          onClick={() =>
                            handleRemoveAccompaniedEmployee(employee.value)
                          }
                          title="Remove employee"
                        >
                          <X className="h-4 w-4" />
                        </Button>

                      </div>

                      <div className="p-1 flex items-center gap-2 text-sm text-gray-500">
                        <BriefcaseBusiness className="h-4 w-4 text-purple-600" />
                        <span>{employee.AccompaniedByDepartmentName ?? "-"}</span>

                        <span>
                          {`+91 ${employee.AccompaniedByMobileNumber ?? "-"}`}
                        </span>
                      </div>

                    </div>
                  ))}
              </div>
            </div>

            <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-500 pb-2">Company Details</h3>

            <div>
              <Input
                label="Company Name"
                required
                size="md"
                placeholder="Enter Company Name"
                value={outdoorFormData.CompanyName}
                onChange={(e) => handleFieldChange('CompanyName', e.target.value)}
                error={errors.CompanyName}
                disabled={!!outdoorFormData.Conclusion}
              />
            </div>

            <div>
              <TextArea
                label="Company Address"
                required
                placeholder="Enter Company Address"
                value={outdoorFormData.CompanyAddress}
                disabled={!!outdoorFormData.Conclusion}
                onChange={(e) => handleFieldChange("CompanyAddress", e.target.value)}
                error={errors.CompanyAddress}
              />
            </div>

            <div>
              <MultiFilePicker
                label="Visiting card"
                placeholder="Select files"
                value={visitingCardFiles}
                onChange={setVisitingCardFiles}
                availableFilesURL={visitingCardURL ?? ""}
                allowedTypes={["image/jpeg", "image/png", "application/pdf"]}
                maxFiles={2}
                onRemoveExisting={(url) => {
                  setRemovedVisitingCardUrls((prev) => [...prev, url]);
                }}
              />
            </div>

            <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-500 pb-2">Visit Purpose & Conclusion</h3>

            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-1 gap-6">

              <div>
                <TextArea
                  label="Purpose"
                  required
                  placeholder="Enter purpose"
                  value={outdoorFormData.Purpose}
                  onChange={(e) => handleFieldChange('Purpose', e.target.value)}
                  error={errors.Purpose}
                />
              </div>

            </div>

            <div className="bg-[#135BEC38] rounded-lg inline-block py-1 px-2"
              onClick={handleOpenConclusionModal}
            >
              <div className="flex items-center gap-1">
                <Info className="h-3 w-3" />

                <p className="text-[#135BEC] text-sm">
                  Terms & Conditions For Outdoor
                </p>
              </div>

            </div>

          </div>
        </form>
      </div>

      <Modal
        isOpen={conclusionModalOpen}
        onClose={handleCloseConclusionModal}
        cancelText="Cancel"
        title="Terms & Conditions For Outdoor"
        onCancel={handleCloseConclusionModal}
        size="xl"
        loading={isLoading}
      >
        <div className="-mt-2">

        </div>
      </Modal>

      <BottomActionBar
        cancelText="Cancel"
        saveText={outdoorFormData.OutdoorId && outdoorFormData.OutdoorId > 0 ? "Update" : "Add"}
        onCancel={() => navigate(-1)}
        canAction={canAction}
        onSave={() => {
          handleSubmit();
        }}
        isLoading={isLoading}
      />

    </div>
  );
};
export default AddUpdateOutDoorPage;