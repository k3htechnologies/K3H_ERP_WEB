import React, { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Input } from "@/ui/components/forms/Input";
import { Loader } from "@/core/utils/loader";
import { useToast } from "@/core/hooks/useToast";
import { outDoorService } from "@/features/outdoor/services/OutDoorDataService";
import type { AddUpdateOutDoor, FilterWithPaginationOutDoor, OutDoorMasterData } from "../models/OutDoorModel";
import * as E from "fp-ts/Either";
import { DatePickerInput } from "@/ui/components/forms/Datepicker";
import { MultiFilePicker, type FileValue } from "@/ui/components/ImagePicker/MultiFilePicker";
import MultiSelectPagination from "@/ui/components/DropDown/Multiselectpagination";
import { fetchEmployeeMasterDropdown } from "@/features/employeeMaster/employeeMasterDropDown";
import { convert_dd_mm_yyyy_To_Yyyy_mm_dd, formatDate_dd_mm_yyyy, convert_yy_mm_dd_tt_mm_To_Yyyy_mm_dd, parseTimeFromISO } from "@/core/utils/dateFormat";
import { runApiWithLoader } from '@/core/utils';
import { parseDocumentUrls } from '@/core/utils/documentUtils';
import { useMultiSelectDropdown } from '@/core/hooks/useMultiSelectDropdown';
import BottomActionBar from "@/ui/components/forms/BottomActionBar";
import { useMenuPermissions } from "@/features/menu/hooks/useMenuPermissions";
import { TextArea } from "@/ui/components/forms/Textarea";
import { getCurrentTime } from "@/core/utils/comman";
import { Modal } from "@/ui/components/Modal/Modal";
import { Clock, Info } from "lucide-react";
import { TimePickerCustomize } from "@/ui/components/TimePicker/TimePickerCustomize";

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

  const { outdoorId } = useParams<{ outdoorId?: string }>();

  const { addToast } = useToast();

  const [errors, setErrors] = useState<{ [k: string]: string }>({});

  const [selectedTime, setSelectedTime] = useState<string>(getCurrentTime);
  const [visitingCardFiles, setVisitingCardFiles] = useState<FileValue[]>([]);
  const [removedVisitingCardUrls, setRemovedVisitingCardUrls] = useState<string[]>([]);
  const [visitingCardURL, setVisitingCardURL] = useState<string>("");
  const initialVisitingCardUrlsRef = useRef<string[]>([]);
  const [selectedDepartmentName, setSelectedDepartmentName] = useState<string>("");
  const [selectedAccompaniedValues, setSelectedAccompaniedValues] = useState<string | number | null>(null);

  const [conclusionModalOpen, setConclusionModalOpen] = useState(false);
  const [selectedOutdoorItem, setSelectedOutdoorItem] = useState<OutDoorMasterData | null>(null);
  const [conclusionText, setConclusionText] = useState("");
  const [isConclusionEditMode, setIsConclusionEditMode] = useState(false);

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
    if (outdoorId) {
      fetchOutDoorData();
      return;
    }

    setOutdoorFormData(initialFormState());
    setSelectedTime(getCurrentTime);
    setSelectedDepartmentName("");
    setSelectedAccompaniedValues(null);
    setVisitingCardFiles([]);
    setVisitingCardURL("");
    initialVisitingCardUrlsRef.current = [];
    setRemovedVisitingCardUrls([]);
    setErrors({});

  }, [outdoorId]);


  const fetchOutDoorData = async () => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const params: FilterWithPaginationOutDoor = {
          PageNumber: 1,
          PageSize: 1,
          OutdoorId: Number(outdoorId)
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

            const existingUrls = parseDocumentUrls(e.VisitingCardURL || "");
            initialVisitingCardUrlsRef.current = existingUrls;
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

  const fetchEmployeeMasterDropdownWithDepartment = useCallback(
    async (pageNumber: number, params?: { value?: string }) => {
      return fetchEmployeeMasterDropdown(pageNumber, {
        ...params,
        departmentName: selectedDepartmentName || "",
      });
    },
    [selectedDepartmentName]
  );

  const fetchParams = useMemo(() => ({
    departmentName: selectedDepartmentName || ""
  }), [selectedDepartmentName]);

  const accompaniedDropdown = useMultiSelectDropdown({
    value: selectedAccompaniedValues,
    fetchCallback: fetchEmployeeMasterDropdownWithDepartment,
    fetchParams: fetchParams,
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

    if (!outdoorFormData.DepartmentId || outdoorFormData.DepartmentId === 0) {
      newErrors.DepartmentId = "Department is required";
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

    const existingUrls = visitingCardFiles
      .filter(x => typeof x === 'string' && String(x).trim().length > 0)
      .map(x => String(x).trim())
      .join(',');

    if (existingUrls) {
      fd.append('VisitingCardURL', existingUrls);
    }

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
        const pushOutDoorFormData = PushOutDoorFormData();

        const apiResponse = await outDoorService.apiCallAddUpdateOutDoor(pushOutDoorFormData);

        if (E.isRight(apiResponse)) {

          addToast({ type: "success", title: apiResponse.right.SuccessMessage[0] });

          navigate("/outdoor");

        }
        else {
          addToast({
            type: "error",
            title: apiResponse.left.message,
          });
        }

        return apiResponse;
      },
      undefined,
      (error: any) => {

        addToast({ type: 'error', title: error.message })
      },
      undefined,

      Number(outdoorId ?? 0) === 0 ? 'Add Outdoor' : 'Update Outdoor'
    )

  };

  const handleOpenConclusionModal = useCallback((item: OutDoorMasterData) => {
    setSelectedOutdoorItem(item);
    setConclusionText(item.Conclusion || "");
    setIsConclusionEditMode(false);
    setConclusionModalOpen(true);
  }, []);

  const handleCloseConclusionModal = useCallback(() => {
    setConclusionModalOpen(false);
    setSelectedOutdoorItem(null);
    setConclusionText("");
    setIsConclusionEditMode(false);
  }, []);

  const handleEnableConclusionEdit = useCallback(() => {
    setIsConclusionEditMode(true);
  }, []);

  const handleSaveConclusion = useCallback(async () => {
    if (!selectedOutdoorItem) return;

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const response = await outDoorService.apiCallAddUpdateConclusion({
          OutdoorId: selectedOutdoorItem.OutdoorId,
          Conclusion: conclusionText
        });

        if (E.isRight(response)) {
          addToast({ type: "success", title: response.right.SuccessMessage[0] });

          setConclusionModalOpen(false);
          setSelectedOutdoorItem(null);
          setConclusionText("");
          setIsConclusionEditMode(false);

        } else {
          addToast({
            type: "error", title: response.left.message
          });
        }
      },
      undefined,
      (error: any) => {
        addToast({
          type: "error", title: error.message
        });
      },
      undefined,
      'Saving conclusion'
    );
  }, [selectedOutdoorItem, conclusionText, addToast]);

  const handleConclusionSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOutdoorItem?.Conclusion || isConclusionEditMode) {
      handleSaveConclusion();
    } else {
      handleEnableConclusionEdit();
    }
  }, [selectedOutdoorItem, isConclusionEditMode, handleSaveConclusion, handleEnableConclusionEdit]);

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
                    outdoorFormData.OutDoorTime && outdoorFormData.OutDoorTime.length >= 16 ? outdoorFormData.OutDoorTime.substring(11, 16) : "00:00"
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
              onClick={() => handleOpenConclusionModal}
            >

              <div className="flex items-center gap-1">
                <Info className="h-3 w-3" />

                <p className="text-[#135BEC] text-sm"
                >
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
        title={
          selectedOutdoorItem?.Conclusion
            ? isConclusionEditMode
              ? "Edit Conclusion"
              : "View Conclusion"
            : "Add Conclusion"
        }
        size="md"
        onSubmit={handleConclusionSubmit}
        saveText={
          selectedOutdoorItem?.Conclusion && !isConclusionEditMode
            ? "Edit"
            : selectedOutdoorItem?.Conclusion
              ? "Save"
              : "Add"
        }
        loading={isLoading}
      >
        <div className='-mt-2'>
          <TextArea

            label="Conclusion"
            value={conclusionText}
            onChange={(e) => setConclusionText(e.target.value)}
            placeholder="Enter conclusion about the outdoor visit"
            rows={6}
            autoResize
            disabled={selectedOutdoorItem?.Conclusion ? !isConclusionEditMode : false}
          />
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