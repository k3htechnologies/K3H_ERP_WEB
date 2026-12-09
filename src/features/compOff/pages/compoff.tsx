import { useEffect, useState } from "react"
import type { AddUpdateCompOff, CompOffData, FilterWithPaginationCompOff } from "../models/compOffModel";
import { runApiWithLoader } from "@/core/utils";
import usePagination from "@/core/hooks/usePagination";
import type { FilterInfo, SortInfo } from "@/ui/components/DataTable/DataTable";
import { getSortByParam } from "@/core/constants/sortingColumnDetails";
import { convert_dd_mm_yyyy_To_Yyyy_mm_dd, formatDate_dd_MonthName_yy, formatDate_dd_MonthName_yy_hh_mm } from "@/core/utils/dateFormat";
import { compOffService } from "../services/CompOffServices";
import * as E from 'fp-ts/Either';
import useToast from "@/core/hooks/useToast";
import { Loader } from "@/core/utils/loader";
import { CalendarCheck } from "lucide-react";
import TableActionToolbar from "@/ui/components/TableAction/TableActionToolbar";
import { Modal } from "@/ui/components/Modal/Modal";
import { useMenuPermissions } from "@/features/menu/hooks/useMenuPermissions";
import { handleExportFile } from "@/core/utils/exportFile";
import { updateFilter } from "@/core/utils/filterHelper";
import { Input } from "@/ui/components/forms";
import { FieldItem } from "@/ui/components/forms/FieldItem";
import DatePickerInput from "@/ui/components/forms/Datepicker";
import { TextArea } from "@/ui/components/forms/Textarea";

const getInitialFormState = (): AddUpdateCompOff => ({
  CompOffId: 0,
  Uniquekey: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
  CompOffDate: '',
  WorkingDate: '',
  Reason: ''
})

export const CompOff: React.FC = () => {

  const [compOffList, setCompOffList] = useState<CompOffData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const { pagination, setPagination } = usePagination(10);
  const { addToast } = useToast();
  const [isAddUpdateModalOpen, setIsAddUpdateModalOpen] = useState(false);
  const { canAction, canExport } = useMenuPermissions();
  const [showFilterPopup, setShowFilterPopup] = useState(false);
  const [tempFilters, setTempFilters] = useState<FilterInfo>({});
  const [filters, setFilters] = useState<FilterInfo>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [sortInfo, setSortInfo] = useState<SortInfo>();
  const [isViewModalOpen, setIViewModalOpen] = useState(false);
  const [viewCompOffDetails, setViewCompOffDetails] = useState<CompOffData | null>(null);
  const [formData, setFormData] = useState<AddUpdateCompOff>(() => getInitialFormState());
  const [isConfirmationDialogBoxOpen, setIsConfirmationDialogBoxOpen] = useState(false);
  const [deleteCompOffDetailsData, setDeleteCompOffDetailsData] = useState<CompOffData | null>(null);
  const [errors, setErrors] = useState<{ [k: string]: string }>({});
  const [editingCompOffData, setEditingCompOffData] = useState<CompOffData | null>(null);

  useEffect(() => {

    setPagination({ currentPage: 1 });
    loadCompOffData(1, filters, sortInfo, searchTerm);
  }, [])

  const loadCompOffData = async (page: number, filterParams: FilterInfo, sortInfo?: SortInfo, searchtext?: string) => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const params: FilterWithPaginationCompOff = {
          PageNumber: page,
          PageSize: pagination.pageSize,
          CompOffId: filterParams.CompOffId ? Number(filterParams.CompOffId) : undefined,
          EmployeeName: searchtext ?? filterParams.EmployeeName ?? undefined,
          StartDate: filterParams.StartDate ? convert_dd_mm_yyyy_To_Yyyy_mm_dd(filterParams.StartDate) || undefined : undefined,
          EndDate: filterParams.EndDate ? convert_dd_mm_yyyy_To_Yyyy_mm_dd(filterParams.EndDate) || undefined : undefined,
          SortBy: getSortByParam(sortInfo ?? null, []),
          CanApprove: false,
          IsReport: false
        }

        const response = await compOffService.apiCallPullCompOff(params);

        if (E.isRight(response)) {

          setCompOffList(response.right.Data);

          setPagination({
            currentPage: page,
            totalRecords: response.right.TotalNumberOfRecord,
            totalPages: Math.ceil(response.right.TotalNumberOfRecord / pagination.pageSize),
          });

        } else {
          addToast({ type: "error", title: response.left.message })
        }
        return response
      },
      undefined,
      (error: any) => {
        addToast({ type: "error", title: error.message })
      },
      undefined,
      "Loading Comp Off"
    )
  }

  useEffect(() => {
    if (isAddUpdateModalOpen) {
      if (editingCompOffData) {
        setFormData({
          CompOffId: editingCompOffData.CompOffId || 0,
          Uniquekey: editingCompOffData.Uniquekey || "",
          CompOffDate: editingCompOffData.CompOffDate || null,
          WorkingDate: editingCompOffData.WorkingDate || null,
          Reason: editingCompOffData.Reason || null,
        });
      } else {
        setFormData(getInitialFormState());
      }
      setErrors({});
    }
  }, [isAddUpdateModalOpen, editingCompOffData]);

  const handleFieldChange = (field: keyof AddUpdateCompOff, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleAddUpdateModalOpen = () => {
    setIsAddUpdateModalOpen(true)
  }

  const handleExportCompOff = async (exportType: 'Excel' | 'PDF') => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const params: FilterWithPaginationCompOff = {
          PageNumber: 1,
          PageSize: pagination.pageSize,
          EmployeeName: filters.EmployeeName?.trim() || undefined,
          ExportType: exportType
        }

        const response = await compOffService.apiCallPullCompOff(params);

        handleExportFile(response, exportType, "Comp Off", addToast);

        return response

      },
      undefined,
      (error: any) => addToast({ type: 'error', title: error.message || 'Export failed' }),
      undefined,
      'Preparing Export'
    )
  }

  const handleExportCompOffExcel = () => handleExportCompOff("Excel");
  const handleExportCompOffPdf = () => handleExportCompOff("PDF");

  const applyFilters = () => {
    setFilters(tempFilters);
    setPagination({ currentPage: 1 });

    loadCompOffData(1, tempFilters, sortInfo, searchTerm);
    setShowFilterPopup(false);
  }

  const clearFilters = () => {
    setTempFilters({})
    setFilters({})
    setPagination({ currentPage: 1 });
    loadCompOffData(1, {}, sortInfo, searchTerm)
  }

  const handleFilterChange = (key: string, value: string) => {
    setTempFilters(prev => updateFilter(prev, key, value));
  }

  const handleSearchChange = (value: string) => {
    setSearchTerm(value)
    setPagination({ currentPage: 1 });
    loadCompOffData(1, filters, sortInfo, value);
  }

  const handleClearSearch = () => {
    setSearchTerm("");
    setPagination({ currentPage: 1 });
    loadCompOffData(1, filters, sortInfo, "");
  }

  const handleViewCompOffDetails = () => {
    setIViewModalOpen(true)
  }

  const ValidateAddUpdateCompOffForm = (): {
    isValid: boolean;
    errors: { [key: string]: string };
  } => {

    const newErrors: { [key: string]: string } = {};

    if (!formData.Reason || !formData.Reason.trim()) {
      newErrors.Reason = "Reason is required";
    }

    return {
      isValid: Object.keys(newErrors).length === 0,
      errors: newErrors,
    };
  };

  const PushCompOffFormData = (): AddUpdateCompOff => {
    return {
      CompOffId: formData.CompOffId,
      CompOffDate: formData.CompOffDate,
      Reason: formData.Reason,
      Uniquekey: formData.Uniquekey,
      WorkingDate: formData.WorkingDate
    }
  }

  const handleAddUpdateCompOff = async () => {
    setErrors({})

    const validation = ValidateAddUpdateCompOffForm()

    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const payload = PushCompOffFormData();

        const response = await compOffService.apiCallAddUpdateCompOff(payload);

        if (E.isRight(response)) {

          addToast({ type: "success", title: response.right.SuccessMessage[0] });
        }
        else {
          addToast({ type: "error", title: response.left.message, });
        }
        return response;
      },
      undefined,
      (error: any) => {
        addToast({ type: 'error', title: error.message })
      },
      undefined,
      'Add CompOff'
    )
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
      <Loader loading={isLoading} title={loadingMessage} ><div></div></Loader>

      <TableActionToolbar
        isShowSearchBar
        searchPlaceholder="Search By Comp-Off"
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        onClearSearch={handleClearSearch}

        isShowAddButton={canAction}
        addTitle="Add"
        onAdd={() => handleAddUpdateModalOpen()}

        isShowFilterButton
        filters={filters}
        onOpenFilter={() => {
          setTempFilters(filters)
          setShowFilterPopup(true)
        }}

        isShowExportButton={canExport && compOffList.length > 0}
        onExportExcel={handleExportCompOffExcel}
        onExportPdf={handleExportCompOffPdf}
        exportLoading={isLoading}
      />

      <div className="bg-[#16275E] rounded-xl border border-gray-100  space-y-4 p-4 mt-4 ">

        <div className="flex justify-between">
          <h4 className="text-white text-md">
            COMP-OFF BALANCE POOL :{compOffList[0]?.Reason}
          </h4>

          <p className="text-white text-md">
            <span className="text-white text-xs">Valid for Current Month</span>
          </p>
        </div>

        <div className="border-t border-gray-50"></div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pt-3">

          <div className="bg-[#FFFFFF0D] rounded-2xl shadow-sm p-5" >

            <div className="flex justify-between">
              <span className="text-white text-md">
                Earned
              </span>

              <p className="text-white text-md">
                {compOffList[0]?.Reason || 0} days
              </p>
            </div>

          </div>

          <div className="bg-[#FFFFFF0D] rounded-2xl shadow-sm p-5" >

            <div className="flex justify-between">
              <span className="text-white text-md">
                Used
              </span>

              <p className="text-white text-md">
                {compOffList[0]?.Reason || 0} days
              </p>
            </div>

          </div>

          <div className="bg-[#FFFFFF0D] rounded-2xl shadow-sm p-5" >

            <div className="flex justify-between">
              <span className="text-white text-md">
                Available
              </span>

              <p className="text-white text-md">
                {compOffList[0]?.Reason || 0} days
              </p>
            </div>

          </div>

        </div>
      </div>

      <h3 className="text-md text-gray-500 p-2">Earned & Usage History</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2">
        <div className="bg-white rounded-lg border border-gray-300">

          <div className="flex items-center gap-2 p-2">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
              <CalendarCheck className="w-5 h-5 text-indigo-600" />
            </div>

            <h3 className="text-sm font-semibold text-blue-500 "
              onClick={() => {
                handleViewCompOffDetails()
              }}
            >
              {formatDate_dd_MonthName_yy(compOffList[0]?.WorkingDate)}
            </h3>

            <div>
              <span className="text-sm font-semibold text-gray-400">
                Worked On :{compOffList[0]?.WorkingDate}
              </span>

              <span className="text-sm font-semibold text-gray-400">
                Reason :{compOffList[0]?.Reason}
              </span>
            </div>

            <span>
              {compOffList[0]?.Reason}
            </span>

          </div>

        </div>
      </div>

      <Modal
        isOpen={isAddUpdateModalOpen}
        onClose={() => {
          setIsAddUpdateModalOpen(false)
        }}
        onCancel={() => {
          setIsAddUpdateModalOpen(false)
        }}
        title="Add Comp Off"
        onSubmit={handleAddUpdateCompOff}
      >
        <div className="space-y-6">

          <div>
            <DatePickerInput
              label="Worked On Date"
              value={formData.WorkingDate ?? ""}
              onChange={(value) => handleFieldChange("WorkingDate", value)}
              required
            />
          </div>

          <div>
            <TextArea
              label="Reason"
              value={formData.Reason || ""}
              onChange={(e) => handleFieldChange("Reason", e.target.value)}
              required
              placeholder="Enter Reason"
            />

            <div className="bg-blue-50 rounded-lg p-4">

              <div className="flex justify-between">
                <span className="text-md text-gray-600">Remaining after request:</span>

                <p className="text-sm text-green-500">{formData.Reason}days</p>
              </div>

            </div>

          </div>

        </div>

      </Modal>

      <Modal
        isOpen={showFilterPopup}
        onClose={() => setShowFilterPopup(false)}
        title="Filter - Call Log"
        onSubmit={e => {
          e.preventDefault();
          applyFilters();
        }}
        saveText="Apply "
        cancelText="Clear"
        onCancel={() => clearFilters()}
        resetText=""
        size="small-half"
      >
        <div className="space-y-6">

          <div>
            <Input
              label="Company Name"
              value={tempFilters?.CompanyName || ""}
              onChange={e => handleFilterChange("CompanyName", e.target.value)}
              placeholder="Enter Company Name"
            />
          </div>

        </div>

      </Modal>

      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIViewModalOpen(false)}
        title="Comp- Off Details"
        onCancel={() => {
          setIViewModalOpen(false)
        }}
        size="lg"
      >
        <div className="space-y-6">

          <FieldItem label="Comp-Off Date" value={viewCompOffDetails?.CompOffDate} isRow />
          <FieldItem label="Working Date" value={viewCompOffDetails?.WorkingDate} isRow />
          <FieldItem label="Reason" value={viewCompOffDetails?.Reason} isRow />
          <FieldItem label="Worked On Day" value={viewCompOffDetails?.WorkingDate} isRow />
          <FieldItem label="Working Hours" value={viewCompOffDetails?.WorkingDate} isRow />

          <h4 className="text-lg font-semibold border-b border-gray-300 pb-2"> Action Details  </h4>

          <FieldItem label="Created By / Date" isRow={true} value={viewCompOffDetails?.CreatedBy + ' - ' + formatDate_dd_MonthName_yy_hh_mm(viewCompOffDetails?.CreatedDate || '-')} />
        </div>

      </Modal>

    </div>
  )
}


export default CompOff
