import React, { useCallback, useEffect, useMemo, useState } from "react";
import { usePagination } from "@/core/hooks/usePagination";
import { type PaginationInfo, type TableColumn } from "@/ui/components/DataTable/DataTable";
import * as E from "fp-ts/Either";
import { useToast } from "@/core/hooks/useToast";
import type { AddUpdateCashflowRequest, CashflowData, CashflowDetailData, DeleteCashflowRequest, FilterWithPaginationCashflowRequest } from "@/features/cashflow/models/CashflowModel";
import { cashflowService } from "@/features/cashflow/services/CashflowService";
import { Loader } from "@/core/utils/loader";
import { useProject } from "@/features/projectMaster/context/ProjectContext";
import { runApiWithLoader } from "@/core/utils";
import { convert_date_yy_mm_dd_To_dd_mm_yyyy, convert_dd_mm_yyyy_To_Yyyy_mm_dd, formatDate_dd_mm_yyyy, formatDate_dd_MonthName_yy, formatDate_dd_MonthName_yy_hh_mm } from "@/core/utils/dateFormat";
import PaginationCard from "@/ui/components/Card/PaginationCard";
import { formatCurrency, isToDateGreaterOrEqualFromDate } from "@/core/utils/comman";
import { DataTableWithHeaderRowDivider } from "@/ui/components/DataTable/DataTableWithHeaderRowDivider";
import NoDataView from "@/ui/components/NoDataView/NoDataView";
import { CalendarDays, Edit, Info, Trash2 } from "lucide-react";
import TableActionToolbar from "@/ui/components/TableAction/TableActionToolbar";
import { useMenuPermissions } from "@/features/menu/hooks/useMenuPermissions";
import { handleExportFile } from "@/core/utils/exportFile";
import { FieldItem } from "@/ui/components/forms/FieldItem";
import { CASHFLOW_OPTIONS, CASHFLOW_PARTICULARS_OPTIONS } from "@/core/constants";
import { Button, Input } from "@/ui/components/forms";
import { Modal } from "@/ui/components/Modal/Modal";
import DatePickerInput from "@/ui/components/forms/Datepicker";
import { TextArea } from "@/ui/components/forms/Textarea";
import { filterNumbersWithDecimal } from "@/core/utils/fileValidation";
import { SinglePageSelection } from "@/ui/components/DropDown/SinglePageSelection";
import { DeleteDialog } from "@/ui/components/forms/DeleteDialog";

const initialFormState = (): AddUpdateCashflowRequest => ({
  CashflowId: 0,
  Uniquekey: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  ProjectId: 0,
  CashflowOption: "",
  FromDate: "",
  ToDate: "",
  CashflowDetailJSON: null,
  Remark: ""
});

const Cashflow: React.FC = () => {

  const [cashflowList, setCashflowList] = useState<CashflowData[]>([]);
  const [selectedCashflow, setSelectedCashflow] = useState<CashflowData | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [appliedSearchTerm, setAppliedSearchTerm] = useState("");

  const { pagination, setPagination } = usePagination(20);

  const { addToast } = useToast();
  const { projectId } = useProject();

  const { canExport, canAction } = useMenuPermissions();
  const [isAddUpdateModalOpen, setIsAddUpdateModalOpen] = useState(false);
  const [formData, setFormData] = useState<AddUpdateCashflowRequest>(initialFormState());
  const [cashflowDetails, setCashflowDetails] = useState<(Omit<CashflowDetailData, "CashflowAmount"> & { CashflowAmount: string | number | null; })[]>([]);
  const [errors, setErrors] = useState<{ [k: string]: string }>({});

  const [isConfirmationDialogBoxOpen, setIsConfirmationDialogBoxOpen] = useState(false);

  const [deleteCashflowDetailsData, setDeleteCashflowDetailsData] = useState<CashflowData | null>(null);

  const loadCashflowList = async (pageNum: number, searchValue: string = "") => {

    if (!projectId) return;

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const params: FilterWithPaginationCashflowRequest = {
          PageNumber: pageNum,
          PageSize: pagination.pageSize,
          ProjectId: Number(projectId),
          CashflowOption: searchValue.trim() || undefined
        };

        const response = await cashflowService.apiCallPullCashflow(params);

        if (E.isRight(response)) {

          const data = response.right.Data ?? [];

          setCashflowList(data);

          if (data.length > 0) {

            setSelectedCashflow(data[0]);

          } else {

            setSelectedCashflow(null);

          }

          setPagination({
            currentPage: pageNum,
            totalRecords: response.right.TotalNumberOfRecord,
            totalPages: Math.ceil(response.right.TotalNumberOfRecord / pagination.pageSize),
          });

        } else {

          addToast({ type: "error", title: response.left.message });

        }

        return response;

      },
      undefined,
      (error: any) => {

        addToast({ type: "error", title: error.message });

      },
      undefined,
      "Loading Cashflow"
    );

  };

  useEffect(() => {

    setCashflowList([]);
    setSelectedCashflow(null);

    if (!projectId) return;

    loadCashflowList(1, appliedSearchTerm);

  }, [projectId, appliedSearchTerm]);

  useEffect(() => {

    const timeout = setTimeout(() => {

      setAppliedSearchTerm(searchTerm.trim());

    }, 350);

    return () => clearTimeout(timeout);

  }, [searchTerm]);

  const searchCashflow = (searchValue: string) => {

    setSearchTerm(searchValue);

  };

  const clearCashflowSearch = () => {

    setSearchTerm("");
    setAppliedSearchTerm("");

  };

  const handlePageChange = useCallback((newPage: number) => {

    loadCashflowList(newPage, appliedSearchTerm);

  }, [projectId, pagination.pageSize, appliedSearchTerm]);

  const cashflowPaginationInfo: PaginationInfo = useMemo(
    () => ({
      currentPage: pagination.currentPage,
      totalPages: pagination.totalPages,
      totalRecords: pagination.totalRecords,
      pageSize: pagination.pageSize,
      onPageChange: handlePageChange,
    }),
    [
      pagination.currentPage,
      pagination.totalPages,
      pagination.totalRecords,
      pagination.pageSize,
      handlePageChange
    ]
  );

  const handleExportCashflow = async (exportType: "Excel" | "PDF") => {

    if (!projectId || !canExport || pagination.totalRecords <= 0) return;

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const params: FilterWithPaginationCashflowRequest = {
          PageNumber: 1,
          PageSize: pagination.totalRecords,
          ProjectId: Number(projectId),
          CashflowOption: appliedSearchTerm || undefined,
          ExportType: exportType
        };

        const response = await cashflowService.apiCallPullCashflow(params);

        handleExportFile(response, exportType, "Cashflow", addToast);

        return response;

      },
      undefined,
      (error: any) => {

        addToast({ type: "error", title: error.message });

      },
      undefined,
      "Preparing Export"
    );

  };

  const handleExportCashflowExcelFile = () => {

    handleExportCashflow("Excel");

  };

  const handleExportCashflowPdfFile = () => {

    handleExportCashflow("PDF");

  };

  const handleSelectCashflow = (row: CashflowData) => {

    setSelectedCashflow(row);

  };

  const cashflowDetailData = useMemo(() => {

    if (!selectedCashflow?.CashflowDetailData) return [];

    return selectedCashflow.CashflowDetailData;

  }, [selectedCashflow]);

  const totalCashflowAmount = useMemo(() => {

    return Number(
        cashflowDetailData.find(
            item => item.Particulars === "Bal to Incurr"
        )?.CashflowAmount ?? 0
    );

}, [cashflowDetailData]);

  const cashflowDetailColumns = useMemo<TableColumn[]>(() => [

    {
      key: "Particulars",
      label: "Particulars",
      align: "left",
      render: (value) => (

        <span className="font-medium text-gray-700">
          {value || "-"}
        </span>

      )
    },
    {
      key: "CashflowAmount",
      label: "Amount",
      align: "right",
      width: "250px",
      render: (value) => (

        <span className="font-medium text-gray-800">
          {formatCurrency(Number(value ?? 0))}
        </span>

      )
    }

  ], []);

  // ==================== ADD CASHFLOW ====================

  const handleAddCashFlowModal = () => {

    setFormData({
      ...initialFormState(),
      ProjectId: Number(projectId)
    });

    setCashflowDetails(
      CASHFLOW_PARTICULARS_OPTIONS.map((particular) => ({
        CashflowDetailId: 0,
        Uniquekey: null,
        CashflowId: 0,
        ProjectId: Number(projectId),
        Particulars: String(particular.name),
        CashflowAmount: 0
      }))
    );

    setIsAddUpdateModalOpen(true);

  };

  const handleFieldChange = (field: keyof AddUpdateCashflowRequest, value: string | number | null) => {

    setFormData(prev => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }

  };

  // ==================== VALIDATE CASHFLOW FORM ====================

  const validateAddCashflowForm = (): {
    isValid: boolean;
    errors: { [key: string]: string };
  } => {

    const newErrors: { [key: string]: string } = {};

    if (!formData.ProjectId) {
      newErrors.ProjectId = "Project is required";
    }

    if (!formData.CashflowOption?.trim()) {
      newErrors.CashflowOption = "Cashflow Option is required";
    }

    if (!formData.FromDate) {
      newErrors.FromDate = "From Date is required";
    }

    if (!formData.ToDate) {
      newErrors.ToDate = "To Date is required";
    }

    const fromDate = convert_date_yy_mm_dd_To_dd_mm_yyyy(formData.FromDate ? new Date(formData.FromDate) : undefined);
    const toDate = convert_date_yy_mm_dd_To_dd_mm_yyyy(formData.ToDate ? new Date(formData.ToDate) : undefined);

    if (formData?.FromDate && formData.ToDate && !isToDateGreaterOrEqualFromDate(fromDate, toDate)) {
      newErrors.ToDate = "From Date must be greater than or equal to to Date";
    }

    return {
      isValid: Object.keys(newErrors).length === 0,
      errors: newErrors
    };

  };


  // ==================== PUSH CASHFLOW FORM DATA ====================

  // ==================== PUSH CASHFLOW FORM DATA ====================

  const PushCashflowFormData = (): AddUpdateCashflowRequest => {

    const cashflowDetailJSON = cashflowDetails.map(item => {

      let cashflowAmount = Number(item.CashflowAmount) || 0;

      if (item.Particulars === "Cost to Incurr (Estimated)") {

        cashflowAmount = costToIncur;

      } else if (item.Particulars === "Bal to Incurr") {

        cashflowAmount = netCashflowAmount;

      }

      return {
        CashflowDetailId: item.CashflowDetailId,
        Particulars: item.Particulars,
        CashflowAmount: Number(cashflowAmount.toFixed(2))
      };

    });

    const params: AddUpdateCashflowRequest = {

      CashflowId: formData.CashflowId ?? 0,
      Uniquekey: formData.Uniquekey ?? "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      ProjectId: Number(formData.ProjectId),
      CashflowOption: formData.CashflowOption?.trim() || "",
      FromDate: formData.FromDate,
      ToDate: formData.ToDate,
      CashflowDetailJSON: JSON.stringify(cashflowDetailJSON),
      Remark: formData.Remark?.trim() || ""

    };

    return params;

  };
  const handleAddUpdateCashflow = async (e: React.FormEvent) => {
    e.preventDefault();

    setErrors({});

    const validation = validateAddCashflowForm();

    if (!validation.isValid) {

      setErrors(validation.errors);

      if (validation.errors.ProjectId) {
        addToast({ type: "error", title: validation.errors.ProjectId });
      }

      return;

    }

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const params = PushCashflowFormData();
        const response = await cashflowService.apiCallAddUpdateCashflow(params);

        if (E.isRight(response)) {

          addToast({ type: "success", title: response.right.SuccessMessage?.[0] });

          setIsAddUpdateModalOpen(false);

          await loadCashflowList(1, appliedSearchTerm);

        } else {

          addToast({ type: "error", title: response.left.message });

        }

        return response;

      },
      undefined,
      (error: any) => {

        addToast({ type: "error", title: error.message });

      },
      undefined,
      "Saving Cashflow"
    );

  };

  const handleCashflowAmountChange = (index: number, value: string) => {

    const filteredValue = filterNumbersWithDecimal(value);

    setCashflowDetails(prev =>
      prev.map((item, itemIndex) =>
        itemIndex === index
          ? {
            ...item,
            CashflowAmount: filteredValue
          }
          : item
      )
    );

  };
  // ==================== COST TO INCUR ====================

  const costToIncur = useMemo(() => {

    return cashflowDetails
      .filter(item =>
        item.Particulars !== "Cost to Incurr (Estimated)" &&
        item.Particulars !== "Less: Receivables on IOD & Vacating" &&
        item.Particulars !== "Bal to Incurr"
      )
      .reduce((total, item) =>
        total + (Number(item.CashflowAmount) || 0), 0
      );

  }, [cashflowDetails]);

  // ==================== RECEIVABLE AMOUNT ====================
  const receivableAmount = useMemo(() => {

    return Number(cashflowDetails.find(item => item.Particulars === "Less: Receivables on IOD & Vacating")?.CashflowAmount ?? 0);

  }, [cashflowDetails]);
  // ==================== NET CASHFLOW ====================
  const netCashflowAmount = useMemo(() => {

    return costToIncur - receivableAmount;

  }, [costToIncur, receivableAmount]);

  // ==================== EDIT CASHFLOW ====================

  const handleEditCashflow = useCallback((row: CashflowData) => {

    setErrors({});

    setFormData({
      CashflowId: row.CashflowId,
      Uniquekey: row.Uniquekey,
      ProjectId: row.ProjectId,
      CashflowOption: row.CashflowOption ?? "",
      FromDate: row.FromDate?.split("T")[0] ?? "",
      ToDate: row.ToDate?.split("T")[0] ?? "",
      CashflowDetailJSON: null,
      Remark: row.Remark ?? ""
    });

    setCashflowDetails(
      (row.CashflowDetailData ?? []).map(item => ({
        ...item,
        CashflowAmount: item.CashflowAmount ?? 0
      }))
    );

    setIsAddUpdateModalOpen(true);

  }, []);

  // ==================== CONFIRMATION DIALOG BOX ====================

  const handleConfirmationDialogBoxOpen = useCallback((row: CashflowData) => {

    setDeleteCashflowDetailsData(row);

    setIsConfirmationDialogBoxOpen(true);

  }, []);

  // ==================== DELETE CASHFLOW ====================

  const handleDeleteCashflow = async () => {

    setIsConfirmationDialogBoxOpen(false);

    if (!deleteCashflowDetailsData) return;

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const params: DeleteCashflowRequest = {

          CashflowId: deleteCashflowDetailsData.CashflowId || 0,

          Uniquekey: deleteCashflowDetailsData.Uniquekey || "",

          ProjectId: deleteCashflowDetailsData.ProjectId

        };

        const response = await cashflowService.apiCallDeleteCashflow(params);

        if (E.isRight(response)) {

          const newTotalRecords = Math.max(0, pagination.totalRecords - 1);

          const newTotalPages = Math.max(1, Math.ceil(newTotalRecords / pagination.pageSize));

          let pageToShow = pagination.currentPage;

          if (pagination.currentPage > newTotalPages) {

            pageToShow = newTotalPages;

          } else if (cashflowList.length === 1 && pagination.currentPage > 1) {

            pageToShow = pagination.currentPage - 1;

          }

          setPagination({
            currentPage: pageToShow,
            totalRecords: newTotalRecords,
            totalPages: Math.ceil(newTotalRecords / pagination.pageSize)
          });

          await loadCashflowList(pageToShow, appliedSearchTerm);

          addToast({ type: "success", title: response.right.SuccessMessage?.[0] });

          setDeleteCashflowDetailsData(null);

        } else {

          addToast({ type: "error", title: response.left.message });

        }

        return response;

      },
      undefined,
      (error: any) => {

        addToast({ type: "error", title: error.message });

      },
      undefined,
      "Deleting Cashflow"
    );

  };

  return (

    <div className="bg-[#F9FAFB] rounded-lg shadow-sm border border-gray-200 p-5">

      <Loader loading={isLoading} title={loadingMessage}> <div /></Loader>

      <TableActionToolbar
        isShowSearchBar
        searchTerm={searchTerm}
        searchPlaceholder="Search By Cashflow Option"
        onSearchChange={searchCashflow}
        onClearSearch={clearCashflowSearch}
        isShowCustomizeButton={false}
        isShowFilterButton={false}
        // ADD
        isShowAddButton={canAction || !projectId}
        addTitle="Add"
        onAdd={handleAddCashFlowModal}

        isShowImportButton={false}
        isShowExportButton={canExport && cashflowList.length > 0}
        onExportExcel={handleExportCashflowExcelFile}
        onExportPdf={handleExportCashflowPdfFile}
        exportLoading={isLoading}
      />

      {cashflowList.length === 0 ? (

        <section className="bg-white rounded-xl p-6 border border-gray-200">

          <NoDataView message="No Cashflow Data Available" />

        </section>

      ) : (

        <div className="grid grid-cols-12 gap-4">

          <div className="bg-white col-span-12 lg:col-span-4 p-3 rounded-2xl">

            <PaginationCard
              data={cashflowList}
              pagination={cashflowPaginationInfo}
              emptyMessage="No Cashflow Data Found"
              className="flex-1"
              selectedRowKey={selectedCashflow?.CashflowId || 0}
              onRowClick={handleSelectCashflow}
              rowKey="CashflowId"
              header={(row) => (

                <div className="flex items-start justify-between w-full gap-3">

                  <div className="flex flex-col min-w-0 flex-1">

                    <span className="font-semibold text-sm text-[#1E293B]">
                      {row.CashflowOption || "-"}
                    </span>

                    <div className="flex items-center flex-wrap gap-2 mt-2 text-sm text-gray-500">

                      <CalendarDays size={16} />

                      <span>
                        {formatDate_dd_MonthName_yy(row.FromDate ?? "")}
                      </span>

                      <span>To</span>

                      <span>
                        {formatDate_dd_MonthName_yy(row.ToDate ?? "")}
                      </span>

                    </div>

                    <div className="flex items-center gap-12 mt-5">

                      <FieldItem label="Remark" value={row.Remark} />

                    </div>

                  </div>

                  {/* ==================== ACTION BUTTONS ==================== */}

                  {canAction && (

                    <div className="flex items-center gap-1 shrink-0">

                      <Button
                        type="button"
                        onClick={(e) => {

                          e.preventDefault();
                          e.stopPropagation();

                          handleEditCashflow(row);

                        }}
                        color="transparent"
                        isborderRadius
                        size="sm"
                        disabled={isLoading}
                        style={{ color: "blue", padding: "4px 8px" }}
                        title="Edit Cashflow"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>

                      <Button
                        type="button"
                        onClick={(e) => {

                          e.preventDefault();
                          e.stopPropagation();

                          handleConfirmationDialogBoxOpen(row);

                        }}
                        color="transparent"
                        isborderRadius
                        size="sm"
                        disabled={isLoading}
                        style={{ color: "red", padding: "4px 8px" }}
                        title="Delete Cashflow"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>

                    </div>

                  )}

                </div>

              )}
            />

          </div>

          {selectedCashflow && (

            <div className="col-span-12 lg:col-span-8">

              <div className="bg-white rounded-2xl h-[calc(100vh-190px)] overflow-y-auto thin-scroll">

                {/* ==================== HEADER ==================== */}

                <div className="p-6 border-b border-gray-100">

                  <div className="flex flex-wrap items-start justify-between gap-4">

                    <div>

                      <h2 className="text-xl font-semibold text-[#135BEC]">

                        {selectedCashflow.CashflowOption || "-"}

                      </h2>

                      <div className="flex items-center flex-wrap gap-2 mt-2 text-sm text-gray-500">

                        <CalendarDays size={16} />

                        <span>
                          {formatDate_dd_MonthName_yy(selectedCashflow.FromDate ?? "")}
                        </span>

                        <span>To</span>

                        <span>
                          {formatDate_dd_MonthName_yy(selectedCashflow.ToDate ?? "")}
                        </span>

                      </div>

                    </div>

                    <div className="text-right">

                      <p className="text-xs text-gray-400">
                        Total Amount
                      </p>

                      <p className="text-2xl font-semibold text-blue-600 mt-1">
                        {formatCurrency(totalCashflowAmount)}
                      </p>

                    </div>

                  </div>

                  {selectedCashflow.Remark && (

                    <div className="mt-4">

                      <p className="text-xs font-medium text-gray-500">
                        Remark
                      </p>

                      <p className="text-sm text-gray-700 mt-1">
                        {selectedCashflow.Remark}
                      </p>

                    </div>

                  )}

                </div>


                <div className="p-6">


                  <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-700">
                    <Info size={16} className="shrink-0" />

                    <span>
                      All amounts in the table below are in <strong>₹ Crores (Cr.)</strong>.
                    </span>
                  </div>
                  <div className="overflow-hidden rounded-xl border border-gray-200 mt-2">

                    <DataTableWithHeaderRowDivider
                      data={cashflowDetailData}
                      columns={cashflowDetailColumns}
                      emptyMessage="No Data Found"
                      recordsPerPage={20}
                      fixedHeight
                      loading={false}
                    />



                  </div>
                  <section className="border-[0.1px] rounded-xl border-[#33333321] rounded-sm overflow-hidden mt-5">

                    <div className="bg-[#E1E2E4] px-3 py-2 border-b border-[#D0D7DE]">
                      <h4 className="text-sm font-semibold text-[#333333]">
                        Action Details
                      </h4>
                    </div>
                    <div className="p-4 bg-white">


                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 border-b border-[#135bec2e] pb-4">
                        <FieldItem label="Created By" value={selectedCashflow?.CreatedBy || "-"} />

                        <FieldItem label="Created Date" value={selectedCashflow?.CreatedDate ? formatDate_dd_MonthName_yy_hh_mm(selectedCashflow.CreatedDate) : "-"} />

                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 pt-4">
                        <FieldItem label="Modified By" value={selectedCashflow?.ModifiedBy || "-"} />

                        <FieldItem label="Modified Date" value={selectedCashflow?.ModifiedDate ? formatDate_dd_MonthName_yy_hh_mm(selectedCashflow.ModifiedDate) : "-"} />
                      </div>


                    </div>
                  </section>



                </div>

              </div>

            </div>

          )}

        </div>

      )}




      <Modal
        isOpen={isAddUpdateModalOpen}
        onClose={() => {
          setIsAddUpdateModalOpen(false);
          setFormData(initialFormState());
          setErrors({});
        }}
        onCancel={() => {
          setIsAddUpdateModalOpen(false);
          setFormData(initialFormState());
          setErrors({});
        }}
        title={Number(formData.CashflowId) > 0 ? "Update Cashflow" : "Add Cashflow"}
        onSubmit={handleAddUpdateCashflow}
        saveText={Number(formData.CashflowId) > 0 ? 'Update ' : 'Add '}
        loading={isLoading}
        size="large-half"

      >

        <div className="space-y-5">

          {/* ==================== CASHFLOW INFORMATION ==================== */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SinglePageSelection
              label="Cashflow Option"
              placeholder="Select Cashflow Option"
              required
              value={formData.CashflowOption || ""}
              onChange={(val) => handleFieldChange("CashflowOption", String(val))}
              options={CASHFLOW_OPTIONS.map((opt) => ({
                label: opt.name,
                value: opt.id,
              }))}
              error={errors.CashflowOption}
            />

            <DatePickerInput
              label="From Date"
              required
              value={formatDate_dd_mm_yyyy(formData.FromDate)}
              onChange={(val) => handleFieldChange("FromDate", convert_dd_mm_yyyy_To_Yyyy_mm_dd(val))}
              error={errors.FromDate} />


            <DatePickerInput
              label="To Date"
              required
              value={formatDate_dd_mm_yyyy(formData.ToDate)}
              onChange={(val) => handleFieldChange("ToDate", convert_dd_mm_yyyy_To_Yyyy_mm_dd(val))}
              error={errors.ToDate} />


          </div>

          {/* ==================== CASHFLOW PARTICULARS ==================== */}
          <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-700">
            <Info size={16} className="shrink-0" />
            <span>
              All amounts in the table below are in <strong>₹ Crores (Cr.)</strong>.
            </span>
          </div>
          <div className="border border-gray-200 rounded-lg overflow-hidden">

            <table className="w-full text-sm">

              <thead className="bg-gray-100">

                <tr>

                  <th className="px-4 py-3 text-left font-semibold text-gray-700">
                    Particulars
                  </th>

                  <th className="px-4 py-3 text-right font-semibold text-gray-700 w-[40%]">
                    Amount (₹)
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-200">

                {cashflowDetails.map((item, index) => {

                  const isCostToIncur = item.Particulars === "Cost to Incurr (Estimated)";

                  const isBalToIncurr = item.Particulars === "Bal to Incurr";

                  const isCalculated = isCostToIncur || isBalToIncurr;

                  return (

                    <tr key={item.Particulars ?? index}
                      className={isBalToIncurr ? "bg-blue-100" : isCostToIncur ? "bg-blue-50" : "hover:bg-gray-50"} >

                      <td className={`px-4 py-3 ${isCalculated ? "font-semibold text-blue-700" : "font-medium text-gray-700"}`}>

                        {item.Particulars}

                      </td>

                      <td className="px-4 py-2">

                        {isCalculated ? (

                          <div className="text-right font-semibold text-blue-700">

                            {formatCurrency(isCostToIncur ? costToIncur : netCashflowAmount)}

                          </div>

                        ) : (

                          <Input
                            type="text"
                            value={item.CashflowAmount ?? ""}
                            onChange={(e) => handleCashflowAmountChange(index, e.target.value)}
                            rightIcon="₹"
                          />

                        )}

                      </td>

                    </tr>

                  );

                })}

              </tbody>

            </table>

          </div>

          {/* ==================== REMARK ==================== */}

          <div>
            <TextArea
              label="Remark"
              value={formData.Remark ?? ""}
              onChange={(e) => handleFieldChange("Remark", e.target.value)}
              placeholder="Enter Remark"
              error={errors.Remark}
            />
          </div>



        </div>

      </Modal>

      {/* ==================== DELETE CONFIRMATION CASHFLOW MODAL ==================== */}

      <DeleteDialog
        isOpen={isConfirmationDialogBoxOpen}
        onClose={() => {

          setIsConfirmationDialogBoxOpen(false);
          setDeleteCashflowDetailsData(null);

        }}
        onConfirm={handleDeleteCashflow}
        loading={isLoading}
        pageName="Cashflow"
      />
    </div>

  );

};

export default Cashflow;