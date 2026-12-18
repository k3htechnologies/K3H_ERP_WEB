import useToast from "@/core/hooks/useToast";
import { Loader } from "@/core/utils/loader";
import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { runApiWithLoader } from "@/core/utils";
import type {
  AddUpdateAgreementPlanRequest,
  DeleteAgreementPlanRequest,
  FilterWithPaginationAgreementPlanRequest,
  AgreementPlanData,
} from "@/features/agreementPlan/models/AgreementPlanModel";
import usePagination from "@/core/hooks/usePagination";
import type { FilterInfo, PaginationInfo, SortInfo, TableColumn } from "@/ui/components/DataTable/DataTable";
import * as E from "fp-ts/Either";
import { agreementPlanService } from "@/features/agreementPlan/services/AgreementPlanService";
import DataTableExpandable, { type DataTableExpandableRef } from "@/ui/components/DataTable/DataTableExpandable";
import { formatDate_dd_MonthName_yy } from "@/core/utils/dateFormat";
import MultiImageViewer from "@/ui/components/ImageViewer/ImageViewer";
import { parseDocumentUrls } from "@/core/utils/documentUtils";
import { Modal } from "@/ui/components/Modal/Modal";
import { Button, Input } from "@/ui/components/forms";
import TableActionToolbar from "@/ui/components/TableAction/TableActionToolbar";
import useDebouncedCallback from "@/core/hooks/useDebouncedCallback";
import { Edit, Info, Plus, Trash2, Upload } from "lucide-react";
import TooltipText from "@/ui/components/Tooltip/TooltipText";
import { useMenuPermissions } from "@/features/menu/hooks/useMenuPermissions";
import { MultiFilePicker } from "@/ui/components/ImagePicker/MultiFilePicker";
import NoDataView from "@/ui/components/NoDataView/NoDataView";
import { DataTableWithOutBorder } from "@/ui/components/DataTable/DataTableWithoutBorder";
import { useProject } from "@/features/projectMaster/context/ProjectContext";
import { filterNumbersWithDecimal, hasAnyDocumentFile } from "@/core/utils/fileValidation";
import { DeleteDialog } from "@/ui/components/forms/DeleteDialog";
import { getSortByParam } from "@/core/constants/sortingColumnDetails";
import { TextArea } from "@/ui/components/forms/Textarea";
import FieldInfoTooltip from "@/ui/components/forms/FieldInfoTooltip";
import ApprovalActions from "@/features/modulesWorkflowApproval/components/ApprovalActionsButton";
import type { ModulesApprovalStatusRequest, UpdateModulesWorkflowApprovalRequest } from "@/features/modulesWorkflowApproval/models/ModulesWorkflowApprovalModel";
import { ApprovalLogModal } from "@/features/modulesWorkflowApproval/components/ApprovalLogModal";
import ApprovalActionModal from "@/features/modulesWorkflowApproval/components/ApprovalActionModal";
import { modulesWorkflowApprovalService } from "@/features/modulesWorkflowApproval/services/ModulesWorkflowApprovalService";
import { colorsForFlatComponent } from "@/features/inventory/utils/flatColors";
import { updateFilter } from "@/core/utils/filterHelper";
const initialFormState = (): AddUpdateAgreementPlanRequest => ({
  AgreementPlanId: 0,
  Uniquekey: null,
  ProjectId: 0,
  InventoryFlatId: 0,
  IsMaster: 0,
  AgreementPlanURL: null,
  RemoveAgreementPlanURL: "",
  AgreementPlanRemark: "",
});
const AgreementPlan: React.FC = () => {
  const [agreementPlanList, setAgreementPlanList] = useState<AgreementPlanData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [sortInfo, setSortInfo] = useState<SortInfo>();
  const { pagination, setPagination } = usePagination(20);
  const { addToast } = useToast();
  const { canAction } = useMenuPermissions();
  const { projectId } = useProject();
  const dtRef = useRef<DataTableExpandableRef | null>(null);
  const [formData, setFormData] = useState(initialFormState);
  const [selectedRow, setSelectedRow] = useState<AgreementPlanData | null>(null);
  const [editing, setEditing] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);

  const [agreementPlanFiles, setAgreementPlanFiles] = useState<(File | string)[]>([]);
  const [RemoveAgreementPlanUrls, setRemoveAgreementPlanUrls] = useState<string[]>([]);
  const [agreementPlanURL, setAgreementPlanURL] = useState<string>();

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isConfirmationDialogBoxOpen, setIsConfirmationDialogBoxOpen] = useState(false);
  const [deleteAgreementPlanDetailsData, setDeleteAgreementPlanDetailsData] = useState<AgreementPlanData | null>(null);
  const [expandedParentRow, setExpandedParentRow] = useState<AgreementPlanData | null>(null);
  const [expandedParentId, setExpandedParentId] = useState<number | null>(null);
  const [isApprovalLogModalOpen, setIsApprovalLogModalOpen] = useState(false);
  const [approvalLogRequest, setApprovalLogRequest] = useState<ModulesApprovalStatusRequest | null>(null);
  const [unitName, setUnitName] = useState<string | null>("");
  const [isApprovalActionModalOpen, setIsApprovalActionModalOpen] = useState(false);
  const [approvalActionType, setApprovalActionType] = useState<"approve" | "reject">("approve");
  const [approvalRowData, setApprovalRowData] = useState<AgreementPlanData | null>(null);

  const [showFilterPopup, setShowFilterPopup] = useState(false);
  const [filters, setFilters] = useState<FilterInfo>({});
  const [tempFilters, setTempFilters] = useState<FilterInfo>({});

  const [isBulkUploadModalOpen, setIsBulkUploadModalOpen] = useState(false);
  const [bulkAgreementPlanFiles, setBulkAgreementPlanFiles] = useState<(File | string)[]>([]);
  const [bulkUploadErrors, setBulkUploadErrors] = useState<Record<string, string>>({});

  const openPlanModal = (row: AgreementPlanData, isEdit: boolean) => {
    setAgreementPlanFiles([]);
    setAgreementPlanURL("");
    setRemoveAgreementPlanUrls([]);
    setErrors({});
    setSelectedRow(row);
    setEditing(isEdit);

    setFormData({
      ...initialFormState(),
      AgreementPlanId: row.AgreementPlanId,
      InventoryFlatId: row.InventoryFlatId,
      Uniquekey: row.Uniquekey,
      ProjectId: Number(projectId),
      AgreementPlanRemark: isEdit ? (row.AgreementPlanRemark ?? "") : "",
    });

    if (isEdit) setAgreementPlanURL(row.AgreementPlanURL ?? "");
    setModalOpen(true);
  };

  const handleConfirmationDialogBoxOpen = useCallback((row: AgreementPlanData) => {
    setDeleteAgreementPlanDetailsData({
      ...row,
      IsMaster: row.IsMaster,
    });

    setIsConfirmationDialogBoxOpen(true);
  }, []);

  const agreementPlancolumns: TableColumn[] = [
    {
      key: 'BuildingNumber',
      label: 'Building Number',
      width: '120px',
      sortable: false,
    },
    {
      key: 'Wing',
      label: 'Wing',
      width: '120px',
      sortable: false,
    },
    {
      key: 'Floor',
      label: 'Floor',
      width: '120px',
      sortable: false,
    },
    {
      key: "Flat",
      label: "Unit",
      width: "40",
      sortable: true,
      fixed: "left",
      align: "left",
      render: (value) => <TooltipText text={value || "-"} maxWidth="400px" tooltipThreshold={55} />,
    },
    {
      key: 'FlatType',
      label: 'Type',
      width: '120px',
      sortable: false,
    },
    {
      key: 'RERACarpetAreaSqFt',
      label: 'RERA Carpet Area (SqFt)',
      width: '130px',
      sortable: false,
      align: 'right',
      render: (value: number) => value || 0,
    },
    {
      key: 'FlatConfiguration',
      label: 'Configuration',
      width: '150px',
      sortable: false,
    },
    {
      key: 'FlatStatus',
      label: 'Status',
      width: '120px',
      sortable: false,
      render: (value: string) => {

        const statusColors = colorsForFlatComponent[value as keyof typeof colorsForFlatComponent] || colorsForFlatComponent.Available;

        return (
          <span className={`px-3 py-1 rounded-[15px] text-sm font-medium ${statusColors.Button} ${statusColors.buttonText}`}>
            {value}
          </span>
        );
      },
    },
    {
      key: "UploadedAgreementPlanCount",
      label: "Uploaded",
      width: "30",
      sortable: false,
      align: "center",
      render: (value) => value ?? 0,
    },
    {
      key: "ApprovalPendingAgreementPlanCount",
      label: "Approval",
      width: "30",
      sortable: false,
      align: "center",
      render: (value) => {
        return (
          <TooltipText
            text={`${value ?? 0} Pending`}
            maxWidth="180px"
            tooltipThreshold={18}
            tooltipClassName={`inline-block px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 overflow-hidden text-ellipsis whitespace-nowrap`}
          />
        );
      },
    },
    {
      key: "actions",
      label: "Actions",
      width: "12",
      fixed: "right",
      align: "center",
      render: (_value, row) =>
        canAction ? (
          <Button
            color="transparent"
            size="sm"
            isborderRadius
            title="Add Agreement Plan"
            onClick={(e) => {
              e.stopPropagation();
              openPlanModal(row, false);
            }}
          >
            <Plus className="h-4 w-4" />
          </Button>
        ) : null,
    },
  ];

  const handleApprovalLog = (row: AgreementPlanData) => {
    const request: ModulesApprovalStatusRequest = {
      ModuleName: "AGREEMENT PLAN APPROVAL",
      Id: row.AgreementPlanId,
      ProjectId: row.ProjectId,
    };
    setUnitName(row.Flat);
    setApprovalLogRequest(request);
    setIsApprovalLogModalOpen(true);
  };

  const handleApproveRejectDocument = (row: AgreementPlanData, approvalType: "approve" | "reject") => {

    setApprovalRowData(row);
    setUnitName(row.Flat);
    setApprovalActionType(approvalType);
    setIsApprovalActionModalOpen(true);

  };

  const detailColumns = useMemo<TableColumn[]>(
    () => [
      {
        key: "Flat",
        label: "Unit / Version",
        width: "40",
        sortable: false,
        fixed: "left",
        align: "left",
        render: (value) => <TooltipText text={value || "-"} maxWidth="400px" tooltipThreshold={55} />,
      },

      {
        key: "AgreementPlanURL",
        label: "Agreement Plan",
        width: "25",
        sortable: false,
        align: "left",
        render: (value: string) => <MultiImageViewer images={parseDocumentUrls(value || "")} title="Agreement Plan" triggerLabel="View Plan" />,
      },

      {
        key: "AgreementPlanRemark",
        label: "Remark",
        width: "25",
        sortable: false,
        align: "left",
        render: (value: string) => (
          <FieldInfoTooltip value={value} />
        )
      },
      {
        key: "ApprovalStatus",
        label: "Approval Status",
        width: "18",
        sortable: false,
        align: "left",
        render: (value: string, row) => (

          <ApprovalActions
            approvalStatus={value || "-"}
            showApproval={row.IsApproval}
            isIcons={true}
            onHistory={() => handleApprovalLog(row)}
            onApprove={() => handleApproveRejectDocument(row, "approve")}
            onReject={() => handleApproveRejectDocument(row, "reject")}
          />

        )
      },
      {
        key: "ModifiedBy",
        label: "Last Modified By",
        width: "20",
        sortable: false,
        align: "left",
        render: (value, row) => value || row.CreatedBy || "-",
      },
      {
        key: "ModifiedDate",
        label: "Last Modified Date",
        width: "20",
        sortable: false,
        align: "left",
        render: (value, row) => (value || row.CreatedDate ? formatDate_dd_MonthName_yy(value || row.CreatedDate) : "-"),
      },
      {
        key: "Actions",
        label: "Actions",
        width: "12",
        align: "center",
        fixed: "right",
        render: (_value, row) => {

          const showEdit = canAction && !row.ApprovalStatus?.toUpperCase().includes("APPROVED") ? true : false;

          return (
            <div className="flex items-center justify-end ml-2 gap-1">

              <div className="flex-shrink-0 ml-2">

                <Button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!showEdit) return;
                    openPlanModal(row, true);
                  }}
                  color="transparent"
                  isborderRadius
                  disabled={!showEdit}
                  size="sm"
                  style={{
                    color: showEdit ? '' : '#9CA3AF',
                    cursor: showEdit ? 'pointer' : 'not-allowed',
                    opacity: showEdit ? 1 : 0.5
                  }}
                  title="Edit"
                >
                  <Edit className="h-4 w-4" />
                </Button>

              </div>

              <div className="w-[34px] flex justify-center">

                <Button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!showEdit) return;
                    handleConfirmationDialogBoxOpen(row);
                  }}
                  color="transparent"
                  isborderRadius
                  disabled={!showEdit}
                  size="sm"
                  style={{
                    color: showEdit ? 'red' : '#9CA3AF',
                    cursor: showEdit ? 'pointer' : 'not-allowed',
                    opacity: showEdit ? 1 : 0.5
                  }}
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>

              </div>

            </div>
          );
        },
      },


    ],
    [canAction, handleConfirmationDialogBoxOpen, openPlanModal, handleApprovalLog, handleApproveRejectDocument]
  );

  const fetchAgreementPlanList = async (page = pagination.currentPage, filterParams: FilterInfo = filters, search = activeSearch, sort = sortInfo) => {
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const params: FilterWithPaginationAgreementPlanRequest = {
          PageNumber: page,
          PageSize: pagination.pageSize,
          IsCheckPermission: true,
          ProjectId: Number(projectId),
          BuildingNumber: filterParams.BuildingNumber || "",
          Wing: filterParams.Wing || "",
          Floor: filterParams.Floor || "",
          Flat: search.trim() || filterParams.Flat || "",
          RERACarpetAreaSqFt: Number(filterParams.RERACarpetAreaSqFt || 0),
          FlatConfiguration: filterParams.FlatConfiguration || "",
          FlatType: filterParams.FlatType || "",
          FlatStatus: filterParams.FlatStatus || "",
          SortBy: getSortByParam(sort ?? null, agreementPlancolumns),
        };

        const response = await agreementPlanService.apiCallPullAgreementPlan(params);

        if (E.isRight(response)) {
          setAgreementPlanList(response.right.Data ?? []);

          setPagination({
            currentPage: page,
            totalRecords: response.right.TotalNumberOfRecord,
            totalPages: Math.ceil(response.right.TotalNumberOfRecord / pagination.pageSize),
          });
        } else addToast({ type: "error", title: response.left.message });

        return response;
      },
      undefined,
      (error: any) => addToast({ type: "error", title: error.message }),
      undefined,
      "Loading Agreement Plan",
    );
  };

  const debouncedSearch = useDebouncedCallback((value: string) => {
    setActiveSearch(value);
    dtRef.current?.collapseAll?.();
    void fetchAgreementPlanList(1, filters, value);
  }, 350);

  useEffect(() => {
    debouncedSearch.cancel?.();

    setSearchTerm("");
    setActiveSearch("");
    setAgreementPlanList([]);
    setModalOpen(false);
    setDeleteAgreementPlanDetailsData(null);
    setIsConfirmationDialogBoxOpen(false);
    setExpandedParentRow(null);
    setExpandedParentId(null);

    setFilters({});
    setTempFilters({});
    setShowFilterPopup(false);

    dtRef.current?.collapseAll?.();

    setIsBulkUploadModalOpen(false);
    setBulkAgreementPlanFiles([]);
    setBulkUploadErrors({});

    if (projectId) void fetchAgreementPlanList(1, {}, "");
  }, [projectId]);



  useEffect(
    () => () => {
      debouncedSearch.cancel?.();
    },
    [debouncedSearch],
  );

  const applyFilters = () => {
    setFilters({ ...tempFilters });
    dtRef.current?.collapseAll?.();
    void fetchAgreementPlanList(1, tempFilters);
    setShowFilterPopup(false);
  };

  const clearFilters = () => {
    setFilters({});
    setTempFilters({});
    dtRef.current?.collapseAll?.();
    void fetchAgreementPlanList(1, {});
  };

  const handleFilterChange = (key: string, value: string | null) => {
    setTempFilters((prev) => updateFilter(prev, key, value));
  };

  const paginationInfo: PaginationInfo = {
    currentPage: pagination.currentPage,
    totalPages: pagination.totalPages,
    totalRecords: pagination.totalRecords,
    pageSize: pagination.pageSize,
    onPageChange: (page) => {
      dtRef.current?.collapseAll?.();
      void fetchAgreementPlanList(page, filters);
    },
  };

  const handleSort = (sort: SortInfo) => {
    setSortInfo(sort);
    dtRef.current?.collapseAll?.();
    void fetchAgreementPlanList(1, filters, activeSearch, sort);
  };

  const handleFieldChange = (field: keyof AddUpdateAgreementPlanRequest, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateAddAgreementPlanForm = (): { isValid: boolean; errors: { [key: string]: string } } => {
    const newErrors: { [key: string]: string } = {};

    if (!hasAnyDocumentFile(agreementPlanFiles, agreementPlanURL, RemoveAgreementPlanUrls)) {
      newErrors.AgreementPlanURL = "Agreement Plan is required.";
    }

    return {
      isValid: Object.keys(newErrors).length === 0,
      errors: newErrors,
    };
  };

  const PushAgreementPlanFormData = (): FormData => {
    const fd = new FormData();

    (fd.append("AgreementPlanId", String(formData.AgreementPlanId ?? 0)),
      fd.append("Uniquekey", formData.Uniquekey ?? ""),
      fd.append("ProjectId", String(projectId)),
      fd.append("InventoryFlatId", String(formData.InventoryFlatId ?? 0)),
      fd.append("AgreementPlanRemark", formData.AgreementPlanRemark ?? ""),
      fd.append("IsMaster", String(0)),
      agreementPlanFiles.forEach((file) => {
        if (file instanceof File) {
          fd.append("AgreementPlanURL", file);
        }
      }));

    fd.append("RemoveAgreementPlanURL", RemoveAgreementPlanUrls.join(","));
    return fd;
  };

  const handleAddUpdateAgreementPlan = async (e: React.FormEvent) => {
    e.preventDefault();

    setErrors({});

    const validation = validateAddAgreementPlanForm();

    if (!validation.isValid) {
      setErrors(validation.errors);

      return;
    }

    let success = false;

    await runApiWithLoader(
      setIsLoading,

      setLoadingMessage,

      async () => {
        const payload = PushAgreementPlanFormData();

        const response = await agreementPlanService.apiCallAddUpdateAgreementPlan(payload);

        if (E.isRight(response)) {
          success = true;

          setModalOpen(false);

          addToast({ type: "success", title: response.right.SuccessMessage[0] });

          setSelectedRow(null);

          setEditing(false);

          setFormData(initialFormState());

          setAgreementPlanFiles([]);
          setAgreementPlanURL("");
          setRemoveAgreementPlanUrls([]);
          setErrors({});
        } else {
          addToast({ type: "error", title: response.left?.message });
        }

        return response;
      },
      undefined,
      (error: any) => {
        addToast({ type: "error", title: error.message });
      },
      undefined,

      editing ? "Update Agreement Plan" : "Add Agreement Plan",
    );

    if (success) {
      dtRef.current?.collapseAll?.();

      await fetchAgreementPlanList(pagination.currentPage);
    }
  };

  const handleDeleteAgreementPlan = async () => {
    setIsConfirmationDialogBoxOpen(false);

    if (!deleteAgreementPlanDetailsData || !canAction || !projectId) return;

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const params: DeleteAgreementPlanRequest = {
          AgreementPlanId: deleteAgreementPlanDetailsData.AgreementPlanId,
          ProjectId: Number(projectId),
          UniqueKey: deleteAgreementPlanDetailsData.Uniquekey ?? "",
        };

        const response = await agreementPlanService.apiCallDeleteAgreementPlan(params);

        if (E.isRight(response)) {
          if (deleteAgreementPlanDetailsData.IsMaster === 1) {
            const newTotalRecords = Math.max(0, pagination.totalRecords - 1);

            const newTotalPages = Math.max(1, Math.ceil(newTotalRecords / pagination.pageSize));

            let pageToShow = pagination.currentPage;

            if (pagination.currentPage > newTotalPages) {
              pageToShow = newTotalPages;
            } else if (agreementPlanList.length === 1 && pagination.currentPage > 1) {
              pageToShow = pagination.currentPage - 1;
            }

            setPagination({
              currentPage: pageToShow,
              totalRecords: newTotalRecords,
              totalPages: newTotalPages,
            });

            await fetchAgreementPlanList(pageToShow);
          } else {
            const parentRow = agreementPlanList.find((item) => item.InventoryFlatId === deleteAgreementPlanDetailsData.InventoryFlatId);

            const parentId = parentRow?.AgreementPlanId;

            await fetchAgreementPlanList(pagination.currentPage);

            if (parentId && parentRow) {
              dtRef.current?.collapseAll?.();

              dtRef.current?.expandRow?.(String(parentId), parentRow);
            }
          }

          addToast({ type: "success", title: response.right.SuccessMessage[0] });

          setDeleteAgreementPlanDetailsData(null);
          setIsConfirmationDialogBoxOpen(false);
        } else {
          addToast({ type: "error", title: response.left.message });

          setDeleteAgreementPlanDetailsData(null);
          setIsConfirmationDialogBoxOpen(false);
        }

        return response;
      },
      undefined,
      (error: any) => {
        addToast({ type: "error", title: error.message });

        setDeleteAgreementPlanDetailsData(null);
        setIsConfirmationDialogBoxOpen(false);
      },
      undefined,
      "Delete Agreement Plan",
    );
  };

  const handleApprovalSubmit = async (remark: string) => {

    if (!approvalRowData) return;

    const payload: UpdateModulesWorkflowApprovalRequest = {
      ModuleName: "AGREEMENT PLAN APPROVAL",
      Id: approvalRowData.AgreementPlanId,
      ProjectId: approvalRowData.ProjectId,
      IsApproved: approvalActionType === "approve",
      Remarks: remark ?? null
    };

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const response = await modulesWorkflowApprovalService.apiCallupdateModulesWorkflowApproval(payload);

        if (E.isRight(response)) {

          addToast({ type: "success", title: response.right.SuccessMessage?.[0] });

          setIsApprovalActionModalOpen(false);

          const parentId = expandedParentId;

          await fetchAgreementPlanList(pagination.currentPage);
          if (dtRef.current) {
            dtRef.current.collapseAll?.();
          }
          setTimeout(() => {
            if (parentId) {
              dtRef.current?.expandRow?.(String(parentId), expandedParentRow);
            }
          }, 50);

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
      approvalActionType === "approve" ? "Approving Document" : "Rejecting Document"
    );
  };

  const openBulkUploadModal = () => {
    setBulkAgreementPlanFiles([]);
    setBulkUploadErrors({});
    setIsBulkUploadModalOpen(true);
  };

  const closeBulkUploadModal = () => {
    setIsBulkUploadModalOpen(false);
    setBulkAgreementPlanFiles([]);
    setBulkUploadErrors({});
  };

  const validateBulkUploadAgreementPlanForm = (): {
    isValid: boolean;
    errors: Record<string, string>;
  } => {

    const newErrors: Record<string, string> = {};

    const files = bulkAgreementPlanFiles.filter(
      (file): file is File => file instanceof File
    );

    if (files.length === 0) {

      newErrors.AgreementPlanURL = "Please select Agreement Plan PDF files.";

    } else if (
      files.some(
        (file) =>
          !file.name.toLowerCase().endsWith(".pdf") ||
          (file.type !== "" && file.type !== "application/pdf")
      )
    ) {

      newErrors.AgreementPlanURL = "Only PDF files are allowed.";

    }

    return {
      isValid: Object.keys(newErrors).length === 0,
      errors: newErrors,
    };
  };

  const PushBulkUploadAgreementPlanFormData = (): FormData => {

    const fd = new FormData();

    fd.append("ProjectId", String(projectId));

    bulkAgreementPlanFiles.forEach((file) => {

      if (file instanceof File) {
        fd.append("AgreementPlanURL", file);
      }

    });

    fd.append("RemoveAgreementPlanURL", "");

    return fd;
  };

  const handleBulkUploadAgreementPlan = async (e: React.FormEvent) => {

    e.preventDefault();

    if (!canAction || !projectId || isLoading) return;

    setBulkUploadErrors({});

    const validation = validateBulkUploadAgreementPlanForm();

    if (!validation.isValid) {

      setBulkUploadErrors(validation.errors);

      return;
    }

    let success = false;

    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {

        const payload = PushBulkUploadAgreementPlanFormData();

        const response = await agreementPlanService.apiCallBulkUploadAgreementPlan(payload);

        if (E.isRight(response)) {

          success = true;

          closeBulkUploadModal();

          addToast({ type: "success", title: response.right.SuccessMessage?.[0] });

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
      "Bulk Upload Agreement Plan"
    );

    if (success) {

      dtRef.current?.collapseAll?.();

      await fetchAgreementPlanList(pagination.currentPage);

    }
  };


  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
      <Loader loading={isLoading} title={loadingMessage}>
        <div />
      </Loader>
      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex-1 min-w-0">
          <TableActionToolbar
            isShowSearchBar
            searchTerm={searchTerm}
            searchPlaceholder="Search By Unit"
            onSearchChange={(v) => {
              setSearchTerm(v);
              debouncedSearch(v);
            }}
            onClearSearch={() => {
              debouncedSearch.cancel?.();
              setSearchTerm("");
              setActiveSearch("");
              dtRef.current?.collapseAll?.();
              void fetchAgreementPlanList(1, filters, "");
            }}
            isShowFilterButton
            filters={filters}
            onOpenFilter={() => {
              setTempFilters({ ...filters });
              setShowFilterPopup(true);
            }}
            isShowCustomizeButton={false}
            isShowAddButton={false}
            isShowImportButton={false}
            isShowExportButton={false}
            exportLoading={isLoading}
          />
        </div>

        {canAction && (
          <div className="flex shrink-0 items-center">

            <Button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openBulkUploadModal();
              }}
              color="blue"
              colorMode="gradient_light"
              size="mxs"
              defineWidth
              title="Bulk Upload"
              disabled={!projectId && agreementPlanList.length > 0}
              style={{ width: "155px" }}
              leftIcon={<Upload className="h-4 w-4" />}
            >
              <span>Bulk Upload</span>
            </Button>

          </div>
        )}



      </div>

      <DataTableExpandable
        ref={dtRef}
        data={agreementPlanList}
        columns={agreementPlancolumns}
        pagination={paginationInfo}
        sortInfo={sortInfo}
        onSort={handleSort}
        emptyMessage="No Agreement Plan Data Found"
        loading={isLoading}
        fixedHeight
        recordsPerPage={20}
        expandable={{
          keyField: "AgreementPlanId",

          alwaysFetchOnOpen: true,

          fetchRow: async (row) => {
            setExpandedParentRow(row);
            setExpandedParentId(row.AgreementPlanId);

            const params: FilterWithPaginationAgreementPlanRequest = {
              PageNumber: 1,
              PageSize: pagination.pageSize,
              IsCheckPermission: true,
              ProjectId: Number(projectId),
              AgreementPlanId: Number(row.AgreementPlanId),
              Flat: row.Flat,
            };

            const response = await agreementPlanService.apiCallPullAgreementPlan(params);

            if (E.isRight(response)) {
              return response.right.Data ?? [];
            }
            return [];
          },

          renderRow: (fetchedData) => {
            const details: AgreementPlanData[] = Array.isArray(fetchedData) ? fetchedData : fetchedData ? [fetchedData] : [];

            if (!details || details.length === 0) {
              return (
                <div className="p-1 text-xs text-gray-600 text-center">
                  <NoDataView />
                </div>
              );
            }

            return (
              <DataTableWithOutBorder
                data={details}
                columns={detailColumns}
                emptyMessage="No Agreement Plan Found"
                fixedHeight
                recordsPerPage={20}
                className="flex-1"
                loading={isLoading}
              />
            );
          },

          expandButton: { openText: "Hide", closeText: "Show" },
        }}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedRow(null);
          setFormData(initialFormState());
          setAgreementPlanFiles([]);
          setAgreementPlanURL("");
          setRemoveAgreementPlanUrls([]);
          setErrors({});
        }}
        onCancel={() => {
          setModalOpen(false);
          setSelectedRow(null);
          setFormData(initialFormState());
          setAgreementPlanFiles([]);
          setAgreementPlanURL("");
          setRemoveAgreementPlanUrls([]);
          setErrors({});
        }}
        title={editing ? "Update Agreement Plan" : "Add Agreement Plan"}
        onSubmit={(e) => handleAddUpdateAgreementPlan(e)}
        saveText={editing ? "Update" : "Add"}
        loading={isLoading}
        size="xl"
      >
        <div className="space-y-4 p-6 bg-blue-100">

          <div className="flex min-w-0 flex-1 items-start gap-2">

            <Info size={15} className="mt-0.5 shrink-0 text-blue-500" />

            <div className="text-xs leading-5 text-slate-600">

              <span className="font-semibold text-slate-700">
                Notes:
              </span>

              <ol className="list-decimal pt-3 space-y-1">
                <li>
                  Only <span className="font-semibold">PDF files (.pdf)</span> are
                  allowed for uploading Agreement Plans.
                </li>

                <li>
                  Only <span className="font-semibold">one PDF file</span> can be
                  uploaded at a time.
                </li>

              </ol>

            </div>

          </div>

          <Input label="Unit" disabled type="text" value={selectedRow?.Flat ?? ""} />

          <MultiFilePicker
            label="Agreement Plan"
            placeholder="Select Agreement Plan"
            required
            value={agreementPlanFiles}
            onChange={setAgreementPlanFiles}
            availableFilesURL={agreementPlanURL ?? ""}
            error={errors.AgreementPlanURL}
            allowedTypes={["application/pdf"]}
            maxFiles={1}
            onRemoveExisting={(url) => {
              setRemoveAgreementPlanUrls((prev) => [...prev, url]);
            }}
          />

          <TextArea
            label="Remark"
            value={formData.AgreementPlanRemark ?? ""}
            onChange={(e) => handleFieldChange("AgreementPlanRemark", e.target.value)}
            placeholder="Enter Agreement Plan Remark"
            error={errors.AgreementPlanRemark}
          />

        </div>
      </Modal>

      <Modal
        isOpen={showFilterPopup}
        onClose={() => setShowFilterPopup(false)}
        title="Filter - Agreement Plan"
        onSubmit={e => {
          e.preventDefault();
          applyFilters();
        }}
        saveText="Apply"
        cancelText="Clear"
        onCancel={() => clearFilters()}
        resetText=""
        size="small-half"
      >
        <div className="space-y-4">

          <div>
            <Input
              label="Building Number"
              type="text"
              value={tempFilters.BuildingNumber || ""}
              onChange={e => handleFilterChange("BuildingNumber", e.target.value)}
              placeholder="Enter Building Number"
            />
          </div>

          <div>
            <Input
              label="Wing"
              type="text"
              value={tempFilters.Wing || ""}
              onChange={e => handleFilterChange("Wing", e.target.value)}
              placeholder="Enter Wing"
            />
          </div>

          <div>
            <Input
              label="Floor"
              type="text"
              value={tempFilters.Floor || ""}
              onChange={e => handleFilterChange("Floor", e.target.value)}
              placeholder="Enter Floor"
            />
          </div>

          <div>
            <Input
              label="Unit"
              type="text"
              value={tempFilters.Flat || ""}
              onChange={e => handleFilterChange("Flat", e.target.value)}
              placeholder="Enter Unit"
            />
          </div>

          <div>
            <Input
              label="RERA Carpet Area (SqFt)"
              type="text"
              value={tempFilters.RERACarpetAreaSqFt || ""}
              onChange={e => handleFilterChange("RERACarpetAreaSqFt", filterNumbersWithDecimal(e.target.value))}
              placeholder="Enter RERA Carpet Area"
            />
          </div>

          <div>
            <Input
              label="Configuration"
              type="text"
              value={tempFilters.FlatConfiguration || ""}
              onChange={e => handleFilterChange("FlatConfiguration", e.target.value)}
              placeholder="Enter Configuration"
            />
          </div>

          <div>
            <Input
              label="Type"
              type="text"
              value={tempFilters.FlatType || ""}
              onChange={e => handleFilterChange("FlatType", e.target.value)}
              placeholder="Enter Type"
            />
          </div>

          <div>
            <Input
              label="Status"
              type="text"
              value={tempFilters.FlatStatus || ""}
              onChange={e => handleFilterChange("FlatStatus", e.target.value)}
              placeholder="Enter Status"
            />
          </div>

        </div>
      </Modal>

      <DeleteDialog
        isOpen={isConfirmationDialogBoxOpen}
        onClose={() => {
          setIsConfirmationDialogBoxOpen(false);
          setDeleteAgreementPlanDetailsData(null);
        }}
        onConfirm={handleDeleteAgreementPlan}
        loading={isLoading}
        pageName="Agreement Plan"
      />

      <ApprovalLogModal
        isOpen={isApprovalLogModalOpen}
        title='Agreement Plan'
        titleText={unitName ?? ""}
        onClose={() => setIsApprovalLogModalOpen(false)}
        request={approvalLogRequest} />

      <ApprovalActionModal
        title="Agreement Plan"
        isOpen={isApprovalActionModalOpen}
        onClose={() => setIsApprovalActionModalOpen(false)}
        actionType={approvalActionType}
        titleText={unitName ?? ""}
        onSubmit={handleApprovalSubmit}
        loading={isLoading}
      />

      <Modal
        isOpen={isBulkUploadModalOpen}
        onClose={closeBulkUploadModal}
        onCancel={closeBulkUploadModal}
        title="Bulk Upload Agreement Plan"
        onSubmit={handleBulkUploadAgreementPlan}
        saveText="Upload"
        loading={isLoading}
        size="xl"
      >
        <div className="space-y-4 p-6 bg-blue-100">

          <div className="flex min-w-0 flex-1 items-start gap-2">

            <Info size={15} className="mt-0.5 shrink-0 text-blue-500" />

            <div className="text-xs leading-5 text-slate-600">

              <span className="font-semibold text-slate-700">
                Notes:
              </span>

              <ol className="list-decimal pt-3 space-y-1">

                <li>
                  Only <span className="font-semibold">PDF files (.pdf)</span> are
                  allowed for uploading Agreement Plans.
                </li>

                <li>
                  Multiple <span className="font-semibold">PDF files</span> can
                  be uploaded at a time.
                </li>

                <li>
                  The PDF file name must exactly match the
                  <span className="font-semibold"> Inventory Unit Number</span>,
                  including spaces, hyphens and leading zeros.
                </li>
                <li>
                  If the Inventory Unit Number does not contain a building or wing
                  prefix and is displayed as
                  <span className="font-semibold"> - - 0101</span>,
                  use only the actual Unit Number as the PDF file name.
                </li>

                <li>
                  <span className="font-semibold">Examples:</span>

                  <ul className="list-disc ml-5 mt-1 space-y-1">
                    <li>Unit Number: A - 101 → File Name: A - 101.pdf</li>
                    <li>Without Prefix: - - 0101 → 0101.pdf</li>
                    <li>Unit Number: A - 0502 → File Name: A - 0502.pdf</li>
                    <li>
                      Merged Units: A - 0103,0104 →
                      <span className="font-semibold"> A - 0103,0104.pdf</span>
                    </li>
                  </ul>
                </li>

                <li className="text-red-600 font-medium">
                  Incorrect file names may result in upload failure.
                </li>

              </ol>

            </div>

          </div>

          <MultiFilePicker
            label="Agreement Plans"
            placeholder="Select Agreement Plans"
            required
            value={bulkAgreementPlanFiles}
            onChange={(files) => {

              setBulkAgreementPlanFiles(files);

              setBulkUploadErrors((prev) => ({
                ...prev,
                AgreementPlanURL: ""
              }));

            }}
            error={bulkUploadErrors.AgreementPlanURL}
            allowedTypes={["application/pdf"]}
          />

        </div>
      </Modal>
    </div>
  );
};
export default AgreementPlan;
