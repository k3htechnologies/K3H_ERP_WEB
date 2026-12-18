import { runApiWithLoader } from "@/core/utils";
import { Loader } from "@/core/utils/loader";
import { useMenuPermissions } from "@/features/menu/hooks/useMenuPermissions";
import TableActionToolbar from "@/ui/components/TableAction/TableActionToolbar";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { AddUpdateTaxTrackerRequest, DeleteTaxTrackerRequest, FilterWithPaginationTaxTrackerRequest, TaxTrackerData } from "@/features/taxTracker/models/TaxTrackerModel";
import usePagination from "@/core/hooks/usePagination";
import { useTaxTrackerListState } from "@/features/taxTracker/context/TaxTrackerListStateContext";
import { taxTrackerService } from "@/features/taxTracker/services/TaxTrackerService";
import { handleExportFile } from "@/core/utils/exportFile";
import useToast from "@/core/hooks/useToast";
import SingleSelectDropdownWithPagination from "@/ui/components/DropDown/SingleSelectDropdownWithPagination";
import { fetchCompanyMasterDropdown } from "@/features/companyMaster/companyMasterDropDown";
import { AUTHORITY_OPTIONS, NOTICE_STATUS_OPTIONS, ORDER_STATUS_OPTIONS, REQUEST_TYPE_OPTIONS } from "@/core/constants";
import { SinglePageSelection } from "@/ui/components/DropDown/SinglePageSelection";
import { DataTable, type FilterInfo, type PaginationInfo, type SortInfo, type TableColumn } from "@/ui/components/DataTable/DataTable";
import * as E from 'fp-ts/Either';
import { convert_dd_mm_yyyy_To_Yyyy_mm_dd, formatDate_dd_mm_yyyy, formatDate_dd_MonthName_yy } from "@/core/utils/dateFormat";
import { useNavigate } from "react-router-dom";
import { getSortByParam } from "@/core/constants/sortingColumnDetails";
import TooltipText from "@/ui/components/Tooltip/TooltipText";
import { Plus, Trash2 } from "lucide-react";
import { Button, Input } from "@/ui/components/forms";
import { DeleteDialog } from "@/ui/components/forms/DeleteDialog";
import { Modal } from "@/ui/components/Modal/Modal";
import type { AddUpdateTaxTrackerDocumentRequest } from "@/features/taxTracker/models/TaxTrackerDocumentModel";
import DatePickerInput from "@/ui/components/forms/Datepicker";
import MultiFilePicker from "@/ui/components/ImagePicker/MultiFilePicker";
import { TextArea } from "@/ui/components/forms/Textarea";
import { taxTrackerDocumentService } from "@/features/taxTracker/services/TaxTrackerDocumentService";
import { filterNumbersWithDecimal, hasAnyDocumentFile } from "@/core/utils/fileValidation";
import { getNoticeStatusColor } from "@/features/taxTracker/utils/Status";
import useDebouncedCallback from "@/core/hooks/useDebouncedCallback";
import { updateFilter } from "@/core/utils/filterHelper";
import CustomizeColumnsModal from "@/ui/components/CustomizeColumns/CustomizeColumnsModal";
import { LocalStorageHelper } from "@/core/utils/localStorageHelper";
import MultiImageViewer from "@/ui/components/ImageViewer/ImageViewer";
import { parseDocumentUrls } from "@/core/utils/documentUtils";
import { FieldItem } from "@/ui/components/forms/FieldItem";
import { formatCurrency } from "@/core/utils/comman";

const initialFormState = (): AddUpdateTaxTrackerRequest => ({
    TaxTrackerId: 0,
    Uniquekey: null,
    GovernmentCompliance: null,
    CompanyId: 0,
    FinancialYear: '',
    ResponsiblePersonId: null,
    NoticeType: null,
    NoticeSectionMasterId: 0,
    Authority: null,
    NoticeDate: null,
    DueDate: null,
    NoticeStatus: null,
    NoticeDocumentURL: [],
    RemoveNoticeDocumentURL: null,
    OfficerName: null,
    OfficerAddress: null,
    NoticeDescription: null,
    ReplyDocumentURL: [],
    RemoveReplyDocumentURL: null,
    RequestType: null
});

const getInitialRequestFormState = (): AddUpdateTaxTrackerDocumentRequest => ({
    TaxTrackerDocumentId: 0,
    Uniquekey: null,
    TaxTrackerId: 0,
    RequestType: null,
    AuthorityType: '',
    NoticeDocumentURL: [],
    RemoveNoticeDocumentURL: null,
    NoticeDescription: null,
    OfficerName: null,
    OfficerAddress: null,
    OrderStatus: null,
    AmountUnderDisputeDate: null,
    AmountUnderDispute: 0,
    NoticeStatus: null,
    DateOfAppeal: null,
});

export const TaxTracker: React.FC = () => {

    const [taxTrackerList, setTaxTrackerList] = useState<TaxTrackerData[]>([]);


    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState("");
    const [sortInfo, setSortInfo] = useState<SortInfo | undefined>();
    const [isConfirmationDialogBoxOpen, setIsConfirmationDialogBoxOpen] = useState(false)
    const [deleteTaxTrackerData, setDeleteTaxTrackerData] = useState<TaxTrackerData | null>(null);
    const [requestFormData, setRequestFormData] = useState<AddUpdateTaxTrackerDocumentRequest>(() => getInitialRequestFormState());
    const [errors, setErrors] = useState<{ [k: string]: string }>({});
    const [isAddUpdateRequestAppealModalOpen, setIsAddUpdateRequestAppealModalOpen] = useState(false);
    const [appealSourceRow, setAppealSourceRow] = useState<TaxTrackerData | null>(null);
    const [noticeDocumentURLFiles, setNoticeDocumentURLFiles] = useState<(File | string)[]>([]);
    const [noticeDocumentURL, setNoticeDocumentURL] = useState<string>("");
    const [removedNoticeDocumentURLs, setRemovedNoticeDocumentURLs] = useState<string[]>([]);
    const [filters, setFilters] = useState<FilterInfo>({});
    const [showFilterPopup, setShowFilterPopup] = useState(false);
    const [isShowCustomizeTaxTrackerColumnsModal, setIsShowCustomizeTaxTrackerColumnsModal] = useState(false);
    const [tempFilters, setTempFilters] = useState<FilterInfo>({});
    const [searchTerm, setSearchTerm] = useState('');

    const [selectedCompanyName, setSelectedCompanyName] = useState<string>("");

    const debouncedSearch = useDebouncedCallback((value: string) => {
        searchTaxTrackerRecords(value);
    }, 350);

    const { canAction, canExport } = useMenuPermissions();
    const { pagination, setPagination } = usePagination(20);
    const { listState, updateListState } = useTaxTrackerListState();
    const { page } = listState;
    const { addToast } = useToast();
    const navigate = useNavigate();

    const [formData, setFormData] = useState<AddUpdateTaxTrackerRequest>(() => ({
        ...initialFormState()
    }));

    useEffect(() => {
        loadTaxTrackerList(page, filters);
    }, [page, filters]);

    const getDateOfAppeal = (appealDueDate?: string | null) => {
        if (!appealDueDate) return "";

        const date = new Date(appealDueDate);
        date.setDate(date.getDate() + 60);

        return date.toISOString().split("T")[0];
    };

    const loadTaxTrackerList = async (
        page: number,
        filterParams: FilterInfo,
        sortInfo?: SortInfo,
        searchtext?: string,
        companyId?: number,
        financialYear?: string
    ) => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {

                const params: FilterWithPaginationTaxTrackerRequest = {
                    PageNumber: page,
                    PageSize: pagination.pageSize,
                    GovernmentCompliance: filterParams.GovernmentCompliance,
                    NoticeSection: filterParams.NoticeSection ?? undefined,
                    NoticeType: searchtext ?? filterParams.NoticeType ?? undefined,
                    Authority: filterParams.Authority ?? undefined,
                    FromNoticeDate: filterParams.FromNoticeDate ?? '',
                    ToNoticeDate: filterParams.ToNoticeDate ?? undefined,
                    NoticeStatus: filterParams.NoticeStatus ?? undefined,
                    SortBy: getSortByParam(sortInfo ?? null, noticeSectionColumns),
                    CompanyId: companyId ?? (filterParams.CompanyId ? Number(filterParams.CompanyId) : undefined),
                    FinancialYear: financialYear ?? filterParams.FinancialYear ?? undefined,
                }

                const response = await taxTrackerService.apiCallPullTaxTracker(params);

                if (E.isRight(response)) {

                    setTaxTrackerList(response.right.Data);

                    setPagination({
                        currentPage: page,
                        totalRecords: response.right.TotalNumberOfRecord,
                        totalPages: Math.ceil(response.right.TotalNumberOfRecord / pagination.pageSize),
                    });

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
            'Loading Tax Tracker'
        )
    }

    const handleAddTaxTracker = useCallback(() => {
        navigate("/taxTracker/add/");
    }, [navigate]);

    const handleViewTaxTracker = useCallback((item: TaxTrackerData) => {
        updateListState({
            TaxTrackerId: item.TaxTrackerId ?? 0,
            NoticeType: item.NoticeType ?? "",
            CompanyName: item.CompanyName ?? "",
            FinancialYear: item.FinancialYear ?? "",
            GovernmentCompliance: item.GovernmentCompliance ?? ""
        });
        navigate('/taxTracker/view');
    }, [navigate, updateListState],);

    const handleFilterChange = (key: string, value: string) => {
        setTempFilters(prev => updateFilter(prev, key, value));
    }


    const applyFilters = () => {
        setFilters(tempFilters);
        setPagination({ currentPage: 1 });

        loadTaxTrackerList(1, tempFilters);
        setShowFilterPopup(false);
    };

    const clearFilters = () => {
        setTempFilters({});
        setFilters({});
        setPagination({ currentPage: 1 });

        loadTaxTrackerList(1, {}, sortInfo, searchTerm);
    };

    const searchTaxTrackerRecords = async (searchValue: string) => {
        setSearchTerm(searchValue);

        if (searchValue.trim() === '') {
            await loadTaxTrackerList(1, filters);
            return;
        }

        await loadTaxTrackerList(1, filters, sortInfo, searchValue);
    };

    const clearSearchTaxTrackerRecords = () => {
        setSearchTerm('');
        debouncedSearch.cancel?.();
        loadTaxTrackerList(1, { NoticeSection: '' }, sortInfo, undefined);
    };

    const handleConfirmationDialogBoxOpen = useCallback((row: TaxTrackerData) => {
        setDeleteTaxTrackerData(row);
        setIsConfirmationDialogBoxOpen(true);
    }, []);

    const handleExportTaxTracker = async (exportType: 'Excel' | 'PDF') => {

        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {
                const params: FilterWithPaginationTaxTrackerRequest = {
                    PageNumber: 1,
                    PageSize: pagination.totalRecords,
                    GovernmentCompliance: filters.GovernmentCompliance || undefined,
                    CompanyName: filters.CompanyName ?? undefined,
                    NoticeSection: filters.NoticeSection || "",
                    FinancialYear: filters.FinancialYear || undefined,
                    NoticeType: filters.NoticeType || "",
                    NoticeStatus: filters.NoticeStatus || undefined,
                    FromNoticeDate: filters.FromNoticeDate || null,
                    ToNoticeDate: filters.ToNoticeDate || null,
                    ExportType: exportType,
                };

                const response = await taxTrackerService.apiCallPullTaxTracker(params);

                handleExportFile(response, exportType, "Tax Tracker", addToast);

                return response;
            },
            undefined,
            (error: any) =>
                addToast({ type: "error", title: error.message || "Export failed" }),
            undefined,
            "Preparing Export",
        );
    }

    const handleExportTaxTrackerExcel = () => handleExportTaxTracker("Excel");
    const handleExportTaxTrackerPdf = () => handleExportTaxTracker("PDF");

    const handlePageChange = useCallback((newPage: number) => {
        updateListState({ page: newPage });
    }, [updateListState],
    );


    const handleSortColumn = useCallback((sort: SortInfo) => {
        setSortInfo(sort);

        loadTaxTrackerList(1, filters, sort);
    }, [filters]);


    const taxTrackerPaginationInfo: PaginationInfo = useMemo(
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
        ],
    );

    const handleAddAppealModal = useCallback((row: TaxTrackerData) => {
        setIsAddUpdateRequestAppealModalOpen(true);
        setAppealSourceRow(row);
        setRequestFormData(() => ({
            ...getInitialRequestFormState(),
            TaxTrackerId: row.TaxTrackerId ?? 0,
        }));

        setNoticeDocumentURL("");
        setNoticeDocumentURLFiles([]);
        setRemovedNoticeDocumentURLs([]);
        setErrors({});
        setFormData(prev => ({
            ...prev,
            Uniquekey: row.Uniquekey ?? null,
        }));
    }, [])

    const noticeSectionColumns = useMemo<TableColumn[]>(
        () => [
            {
                key: 'CompanyName',
                label: 'Company Name',
                width: '30',
                fixed: 'left',
                align: 'left',
                render: value => value || ''
            },
            {
                key: 'NoticeType',
                label: 'Notice Title',
                width: '30',
                sortable: true,
                fixed: 'left',
                align: 'left',
                render: (value, row) => (
                    <TooltipText
                        text={value || "-"}
                        maxWidth="250px"
                        tooltipThreshold={25}
                        onClick={() => handleViewTaxTracker(row)}
                    />
                ),
            },
            {
                key: 'GovernmentCompliance',
                label: 'Government Compliance',
                width: '30',
                align: 'left',
                render: value => value || ''
            },
            {
                key: 'NoticeSection',
                label: 'Notice U/S',
                width: '30',
                align: 'left',
                render: value => value || ''
            },
            {
                key: 'FinancialYear',
                label: 'Financial Year',
                width: '30',
                align: 'left',
                render: value => value || ''
            },

            {
                key: 'Authority',
                label: 'Authority Type',
                width: '30',
                align: 'left',
                render: value => value || ''
            },

            {
                key: 'NoticeDate',
                label: 'Notice Date',
                width: '30',
                align: 'left',
                render: (value: any) => formatDate_dd_MonthName_yy(value),

            },
            {
                key: 'DueDate',
                label: 'Reply Due Date',
                width: '30',
                align: 'left',
                render: (value: any) => formatDate_dd_MonthName_yy(value),

            },
            {
                key: "NoticeStatus",
                label: "Notice Status",

                render: (_, row) => {

                    const { bg, text } = getNoticeStatusColor(row.NoticeStatus);

                    return (
                        <span
                            className="inline-block px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap"
                            style={{
                                backgroundColor: bg,
                                color: text,
                            }}
                        >
                            {row.NoticeStatus}
                        </span>
                    );
                }
            },
            {
                key: 'Actions',
                label: 'Actions',
                width: '12',
                sortable: false,
                fixed: 'right',
                align: 'center',
                render: (_value, row) => {

                    if (!canAction) return null;

                    const isClosed = row.NoticeStatus === 'Closed';

                    const isRowInitialNotice =
                        row?.TaxTrackerDocumentDetailsData?.length === 1 &&
                        (!row?.TaxTrackerDocumentDetailsData?.[0]?.RequestType ||
                            row?.TaxTrackerDocumentDetailsData?.[0]?.RequestType === "Notice" ||
                            row?.TaxTrackerDocumentDetailsData?.[0]?.RequestType === "");

                    // const isDeleteDisabled = !row?.IsDelete || !isRowInitialNotice;

                    const isDeleteDisabled = !isRowInitialNotice

                    let deleteTitle = 'Delete Tax Notice';
                    if (row?.IsDelete) {
                        deleteTitle = 'Notice is already deleted';
                    } else if (!isRowInitialNotice) {
                        deleteTitle = '';
                    }

                    return (
                        <div className="flex items-center justify-center gap-2">
                            <Button
                                onClick={(e) => {
                                    e.preventDefault()
                                    e.stopPropagation()
                                    if (!isClosed) handleAddAppealModal(row)
                                }}
                                color="blue"
                                variant="solid"
                                colorMode="extraLight"
                                style={{
                                    width: "40px", height: "35px",
                                    opacity: isClosed ? 0.5 : 1,
                                    cursor: isClosed ? 'not-allowed' : 'pointer',
                                }}
                                size="sm"
                                title={isClosed ? 'Notice is closed' : 'Request'}
                                disabled={isClosed}
                                centerIcon={<Plus className="h-4 w-4" />}
                            >
                            </Button>

                            <Button
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();

                                    if (!isDeleteDisabled) {
                                        handleConfirmationDialogBoxOpen(row);
                                    }
                                }}
                                color="red"
                                variant="solid"
                                colorMode="extraLight"
                                style={{
                                    width: "40px", height: "35px",
                                    color: isDeleteDisabled ? '#f75d2aff' : 'red',
                                    opacity: isDeleteDisabled ? 0.5 : 1,
                                    cursor: isDeleteDisabled ? 'not-allowed' : 'pointer',
                                }}
                                size="sm"
                                title={deleteTitle}
                                disabled={isDeleteDisabled}
                                centerIcon={<Trash2 className="h-4 w-4" />}
                            />
                        </div>
                    )
                }
            },
        ],
        [handleConfirmationDialogBoxOpen, handleAddAppealModal, handleViewTaxTracker]
    );


    const requiredTaxTrackerColumnKeys: string[] = ['CompanyName', 'NoticeType', 'Actions'];

    const allTaxTrackerColumnKeys: string[] = noticeSectionColumns.map(c => c.key);

    const [selectedTaxTrackerColumnKeys, setSelectedTaxTrackerColumnKeys] = useState<string[]>(() => {
        try {

            const saved = LocalStorageHelper.getTaxTrackerTableColumns?.();

            if (saved) {

                const parsed = JSON.parse(saved) as string[]

                const withRequired = Array.from(new Set([...parsed, ...requiredTaxTrackerColumnKeys]));

                return withRequired.filter(k => allTaxTrackerColumnKeys.includes(k));
            }
        } catch { }
        return allTaxTrackerColumnKeys;
    });

    useEffect(() => {
        setSelectedTaxTrackerColumnKeys(prev => Array.from(new Set([...prev, ...requiredTaxTrackerColumnKeys])).filter(k => allTaxTrackerColumnKeys.includes(k)));
    }, [noticeSectionColumns.length])

    const visibleTaxTrackerColumns = useMemo(
        () => noticeSectionColumns.filter(col => selectedTaxTrackerColumnKeys.includes(col.key)),
        [noticeSectionColumns, selectedTaxTrackerColumnKeys]
    );

    const handleDeleteTaxTracker = async () => {
        setIsConfirmationDialogBoxOpen(false);

        if (!deleteTaxTrackerData) return;

        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {
                const params: DeleteTaxTrackerRequest = {
                    TaxTrackerId: deleteTaxTrackerData.TaxTrackerId || 0,
                    Uniquekey: deleteTaxTrackerData.Uniquekey || "",

                };

                const response = await taxTrackerService.apiCallDeleteTaxTracker(params);

                if (E.isRight(response)) {

                    const newTotalRecords = pagination.totalRecords - 1;

                    const newTotalPages = Math.max(1, Math.ceil(newTotalRecords / pagination.pageSize));

                    let pageToShow = pagination.currentPage;

                    if (pagination.currentPage > newTotalPages) {
                        pageToShow = newTotalPages;
                    } else if (taxTrackerList.length === 1 && pagination.currentPage > 1) {
                        pageToShow = pagination.currentPage - 1;
                    }
                    setPagination({
                        currentPage: pageToShow,
                        totalRecords: newTotalRecords,
                        totalPages: newTotalPages,
                    });

                    await loadTaxTrackerList(pageToShow, filters, sortInfo);

                    addToast({ type: "success", title: response.right.SuccessMessage?.[0] });

                    setIsConfirmationDialogBoxOpen(false);

                    setDeleteTaxTrackerData(null);
                } else {
                    addToast({ type: "error", title: response.left.message });

                    setIsConfirmationDialogBoxOpen(false);
                }
                return response;
            },
            undefined,
            (error: any) => {
                addToast({ type: "error", title: error.message });
            },
            undefined,
            "Deleting Tax Tracker",
        );
    };

    const handleRequestFieldChange = (field: keyof AddUpdateTaxTrackerDocumentRequest, value: any) => {
        setRequestFormData((prev) => ({
            ...prev,
            [field]: value,
            ...(field === 'RequestType' ? {
                OrderStatus: null,
                AuthorityType: '',
                AmountUnderDispute: 0,
                AmountUnderDisputeDate: null,
                OfficerName: null,
                OfficerAddress: null,
                DateOfAppeal: null,
                NoticeDescription: null,
            } : {}),
            ...(field === 'OrderStatus' ? {
                AuthorityType: '',
                AmountUnderDispute: 0,
                AmountUnderDisputeDate: null,
            } : {}),
        }));
        setErrors({});

    };


    const validateRequestForm = () => {
        const newErrors: { [key: string]: string } = {};

        if (!requestFormData.RequestType) {
            newErrors.RequestType = "Request Type is required.";
        }

        if (!requestFormData.NoticeDescription) {
            newErrors.NoticeDescription = "Description is required.";
        }

        switch (requestFormData.RequestType) {

            case "Notice":
                if (!requestFormData.AuthorityType)
                    newErrors.AuthorityType = "Authority Type is required.";

                if (!requestFormData.AmountUnderDisputeDate)
                    newErrors.AmountUnderDisputeDate = "Date is required.";

                if (!hasAnyDocumentFile(noticeDocumentURLFiles, noticeDocumentURL, removedNoticeDocumentURLs))
                    newErrors.NoticeDocumentURL = "Document is required.";

                if (!requestFormData.OfficerName)
                    newErrors.OfficerName = "Officer Name is required.";

                if (!requestFormData.OfficerAddress)
                    newErrors.OfficerAddress = "Divisional Address is required.";

                break;

            case "Reply":
                if (!requestFormData.AmountUnderDisputeDate)
                    newErrors.AmountUnderDisputeDate = "Date is required.";

                if (!hasAnyDocumentFile(noticeDocumentURLFiles, noticeDocumentURL, removedNoticeDocumentURLs))
                    newErrors.NoticeDocumentURL = "Document is required.";

                break;

            case "Order":
                if (!requestFormData.OrderStatus)
                    newErrors.OrderStatus = "Order Status is required.";

                if (
                    requestFormData.OrderStatus === "Non-Favourable" &&
                    !requestFormData.AuthorityType
                ) {
                    newErrors.AuthorityType = "Authority Type is required.";
                }

                if (!requestFormData.AmountUnderDisputeDate)
                    newErrors.AmountUnderDisputeDate =
                        requestFormData.OrderStatus === "Non-Favourable"
                            ? "Date is required."
                            : "Date is required.";

                if (requestFormData.OrderStatus === "Non-Favourable") {
                    if (!requestFormData.AmountUnderDispute || Number(requestFormData.AmountUnderDispute) < 0) {
                        newErrors.AmountUnderDispute = "Amount Under Dispute is required.";
                    } else if (Number(requestFormData.AmountUnderDispute) === 0) {
                        newErrors.AmountUnderDispute = "Amount Under Dispute cannot be zero.";
                    }
                }

                if (
                    !hasAnyDocumentFile(
                        noticeDocumentURLFiles,
                        noticeDocumentURL,
                        removedNoticeDocumentURLs
                    )
                ) {
                    newErrors.NoticeDocumentURL = "Document is required.";
                }

                break;


            case "Close-Notice":
                if (!hasAnyDocumentFile(noticeDocumentURLFiles, noticeDocumentURL, removedNoticeDocumentURLs))
                    newErrors.NoticeDocumentURL = "Document is required.";
                break;
            case "Appeal":

                if (!requestFormData.AmountUnderDisputeDate)
                    newErrors.AmountUnderDisputeDate = "Date Of Appeal is required.";

                if (!hasAnyDocumentFile(noticeDocumentURLFiles, noticeDocumentURL, removedNoticeDocumentURLs))
                    newErrors.NoticeDocumentURL = "Document is required.";
                break;

            default:
                break;
        }

        return {
            isValid: Object.keys(newErrors).length === 0,
            errors: newErrors,
        };
    };

    const PushAddUpdateRequestForm = (): FormData => {

        switch (requestFormData.RequestType) {
            case "Reply":
                requestFormData.NoticeStatus = "Reply Submitted";
                break;

            case "Order":
                requestFormData.NoticeStatus = requestFormData.OrderStatus || "Reply Pending";
                break;

            case "Appeal":
                requestFormData.NoticeStatus = "Appeal Filed";
                break;

            case "Close-Notice":
                requestFormData.NoticeStatus = "Closed";
                break;

            case "Notice":
            default:
                requestFormData.NoticeStatus = "Reply Pending";
                break;

            case "Reopen":
                requestFormData.NoticeStatus = "Reopened";
                break;

            case "Others":
                requestFormData.NoticeStatus = "Pending";
                break;
        }

        const fd = new FormData();

        fd.append('TaxTrackerDocumentId', String(requestFormData.TaxTrackerDocumentId ?? 0));
        fd.append('Uniquekey', formData.Uniquekey || '3fa85f64-5717-4562-b3fc-2c963f66afa6');
        const latestAuthority = appealSourceRow?.TaxTrackerDocumentDetailsData?.slice().reverse().find(d => d.AuthorityType)?.AuthorityType || appealSourceRow?.Authority || '';

        fd.append('TaxTrackerId', requestFormData.TaxTrackerId.toString());
        fd.append('AuthorityType', requestFormData.AuthorityType || latestAuthority);
        fd.append('RequestType', requestFormData.RequestType || '');
        fd.append('NoticeDescription', requestFormData.NoticeDescription || '');
        fd.append('OfficerName', requestFormData.OfficerName || '');
        fd.append('OfficerAddress', requestFormData.OfficerAddress || '');
        fd.append('AmountUnderDisputeDate', requestFormData.AmountUnderDisputeDate || '');
        fd.append('AmountUnderDispute', requestFormData.AmountUnderDispute.toString());
        fd.append('DateOfAppeal', requestFormData.DateOfAppeal || '');
        fd.append('OrderStatus', requestFormData.OrderStatus || '');
        fd.append('NoticeStatus', requestFormData.NoticeStatus || '');

        noticeDocumentURLFiles.forEach(file => {
            if (file instanceof File) {
                fd.append('NoticeDocumentURL', file);
            }

        });

        const hasExistingFile = noticeDocumentURL && noticeDocumentURL.trim() !== "" && !removedNoticeDocumentURLs.includes(noticeDocumentURL);

        if (hasExistingFile) {
            fd.append('NoticeDocumentURL', noticeDocumentURL);
        }
        fd.append('RemoveNoticeDocumentURL', removedNoticeDocumentURLs.join(','));

        return fd;
    }

    const handleRequestForm = async (e?: React.FormEvent) => {

        e?.preventDefault();

        setErrors({});

        const validation = validateRequestForm();
        console.log('Validation', validation);

        if (!validation.isValid) {

            setErrors(validation.errors);

            return;
        }

        await runApiWithLoader(

            setIsLoading,
            setLoadingMessage,

            async () => {

                const payload = PushAddUpdateRequestForm();

                const response = await taxTrackerDocumentService.apiCallAddUpdateTaxTrackerDocument(payload);



                if (E.isRight(response)) {

                    setTaxTrackerList((prev) =>
                        prev.map((row) => {

                            return row.TaxTrackerId === requestFormData.TaxTrackerId
                                ? {
                                    ...row,
                                    NoticeStatus: requestFormData.NoticeStatus,
                                    TaxTrackerDocumentDetailsData: [
                                        ...row.TaxTrackerDocumentDetailsData,
                                        { RequestType: requestFormData.RequestType } as any
                                    ]
                                }
                                : row
                        }
                        )

                    );



                    setIsAddUpdateRequestAppealModalOpen(false);
                    setNoticeDocumentURL('');
                    setNoticeDocumentURLFiles([]);
                    setRemovedNoticeDocumentURLs([]);

                    setErrors({});
                    addToast({ type: "success", title: response.right.SuccessMessage[0] });
                    navigate(`/taxTracker`);

                } else {
                    addToast({ type: "error", title: response.left?.message });
                }
                return response;
            },

            undefined,

            (error: any) => {
                addToast({ type: 'error', title: error.message });
            },
            undefined,
        );
    }

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">

            <Loader loading={isLoading} title={loadingMessage}>{" "}  <div></div>{" "}  </Loader>

            <div>
                <div>
                    <TableActionToolbar
                        isShowSearchBar
                        searchTerm={searchTerm}
                        searchPlaceholder="Search By Notice Title"
                        onSearchChange={v => {
                            setSearchTerm(v);
                            debouncedSearch(v);
                        }}
                        onClearSearch={clearSearchTaxTrackerRecords}

                        isShowCustomizeButton
                        onCustomize={() => setIsShowCustomizeTaxTrackerColumnsModal(true)}

                        isShowFilterButton
                        filters={filters}
                        onOpenFilter={() => {
                            setTempFilters(filters);
                            setShowFilterPopup(true);
                        }}
                        isShowAddButton={canAction}
                        addTitle="Add"
                        onAdd={handleAddTaxTracker}
                        isShowImportButton={false}
                        isShowExportButton={canExport && taxTrackerList.length > 0}
                        onExportExcel={handleExportTaxTrackerExcel}
                        onExportPdf={handleExportTaxTrackerPdf}
                        exportLoading={isLoading}
                    />
                </div>
            </div>

            <CustomizeColumnsModal
                isOpen={isShowCustomizeTaxTrackerColumnsModal}
                onClose={() => setIsShowCustomizeTaxTrackerColumnsModal(false)}
                onApply={keys => {
                    const withRequired = Array.from(
                        new Set([...keys, ...requiredTaxTrackerColumnKeys])
                    );
                    setSelectedTaxTrackerColumnKeys(withRequired);

                    try {
                        LocalStorageHelper.storeTaxTrackerTableColumns?.(
                            JSON.stringify(withRequired)
                        );
                    } catch { }
                }}
                columns={noticeSectionColumns}
                selectedKeys={selectedTaxTrackerColumnKeys}
                requiredKeys={requiredTaxTrackerColumnKeys}
                title="Customize Table Columns"
            />

            <div className="">

                <DataTable
                    data={taxTrackerList}
                    columns={visibleTaxTrackerColumns}
                    pagination={taxTrackerPaginationInfo}
                    emptyMessage="No Tax Tracker Data Found"
                    recordsPerPage={20}
                    className="flex-1"
                    sortInfo={sortInfo}
                    onSort={handleSortColumn}
                />

                <DeleteDialog
                    isOpen={isConfirmationDialogBoxOpen}
                    onClose={() => {
                        setIsConfirmationDialogBoxOpen(false);
                        setDeleteTaxTrackerData(null);
                        setErrors({});
                        setNoticeDocumentURL('');
                        setNoticeDocumentURLFiles([])
                    }}
                    onConfirm={handleDeleteTaxTracker}
                    loading={isLoading}
                    pageName="Tax Tracker"
                />
            </div>

            <Modal
                isOpen={isAddUpdateRequestAppealModalOpen}
                onClose={() => {
                    setIsAddUpdateRequestAppealModalOpen(false)
                    setErrors({})
                    setRequestFormData(getInitialRequestFormState());
                    setAppealSourceRow(null);

                    setNoticeDocumentURL("");
                    setNoticeDocumentURLFiles([]);
                    setRemovedNoticeDocumentURLs([]);
                }
                }
                title={
                    requestFormData.RequestType
                        ? `Add ${requestFormData.RequestType}`
                        : "Add Requests"
                }
                onSubmit={handleRequestForm}
                saveText="Save"
                loading={isLoading}
                size="large-half"
            >
                <div className="space-y-4 ">

                    <section className="">

                        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                            <h4 className="text-sm font-semibold text-gray-900 mb-4">
                                Notice Details
                            </h4>
                            <FieldItem label="Notice Title" value={appealSourceRow?.NoticeType || '-'} />
                            <div className="grid grid-cols-1 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-4 gap-3 mt-4">
                                <FieldItem label="Company Name" value={appealSourceRow?.CompanyName || '-'} />
                                <FieldItem label="Financial Year" value={appealSourceRow?.FinancialYear || '-'} />
                                <div>
                                    <p className="text-sm font-medium text-[#1D1D1D80]">Notice Status</p>
                                    {appealSourceRow?.NoticeStatus ? (
                                        <span
                                            className="inline-block px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap"
                                            style={(() => {
                                                const { bg, text } = getNoticeStatusColor(appealSourceRow.NoticeStatus);
                                                return { backgroundColor: bg, color: text };
                                            })()}
                                        >
                                            {appealSourceRow.NoticeStatus}
                                        </span>
                                    ) : (
                                        <p className="text-sm font-medium text-gray-800">-</p>
                                    )}
                                </div>
                                <FieldItem label="Authority Type" value={appealSourceRow?.Authority || '-'} />
                                <FieldItem label="Government Compliance" value={appealSourceRow?.GovernmentCompliance || '-'} />
                                <FieldItem label="Notice U/S" value={appealSourceRow?.NoticeSection || '-'} />
                                <FieldItem label="Notice Date" value={appealSourceRow?.NoticeDate ? formatDate_dd_MonthName_yy(appealSourceRow?.NoticeDate) : '-'} />
                                <FieldItem label="Reply Due Date" value={appealSourceRow?.DueDate ? formatDate_dd_MonthName_yy(appealSourceRow?.DueDate) : '-'} />
                            </div>

                        </div>


                    </section>

                    <div>
                        <SinglePageSelection
                            label="Request Type"
                            placeholder='Select Request Type'
                            required
                            value={requestFormData.RequestType || ''}
                            onChange={(e) => {
                                handleRequestFieldChange('RequestType', String(e))
                                setNoticeDocumentURL("");
                                setNoticeDocumentURLFiles([]);
                                setRemovedNoticeDocumentURLs([]);
                            }}
                            options={REQUEST_TYPE_OPTIONS.map((opt) => ({ label: opt.name, value: opt.id }))}
                            error={errors.RequestType}
                        />
                    </div>

                    {requestFormData.RequestType === 'Notice' && (
                        <>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <SinglePageSelection
                                        label="Select Authority Type"
                                        placeholder='Select Authority Type'
                                        required
                                        value={requestFormData.AuthorityType || ''}
                                        onChange={(e) => handleRequestFieldChange('AuthorityType', String(e))}
                                        options={AUTHORITY_OPTIONS.map((opt) => ({ label: opt.name, value: opt.id }))}
                                        error={errors.AuthorityType}
                                    />
                                </div>

                                <div>
                                    <Input
                                        type="text"
                                        label="Officer Name"
                                        placeholder="Officer Name"
                                        required
                                        value={requestFormData.OfficerName ?? ""}
                                        onChange={(e) => handleRequestFieldChange("OfficerName", e.target.value)}
                                        error={errors.OfficerName}
                                        maxLength={250} />
                                </div>
                                <div>
                                    <MultiFilePicker
                                        label={`Document`}
                                        required
                                        placeholder={`Select Document`}
                                        value={noticeDocumentURLFiles}
                                        onChange={setNoticeDocumentURLFiles}
                                        availableFilesURL={noticeDocumentURL ?? ""}
                                        allowedTypes={["image/jpeg", "image/png", "image/jpg", "application/pdf"]}
                                        maxFiles={5}
                                        maxSizeMB={10}
                                        onRemoveExisting={(url) => {
                                            setRemovedNoticeDocumentURLs((prev) => [...prev, url]);
                                        }}
                                        error={errors.NoticeDocumentURL}
                                    />
                                </div>
                                <div>
                                    <DatePickerInput
                                        label={`Date`}
                                        placeholder={`Enter ${requestFormData.RequestType} Date`}
                                        value={formatDate_dd_mm_yyyy(requestFormData.AmountUnderDisputeDate)}
                                        onChange={(val) => handleRequestFieldChange("AmountUnderDisputeDate", convert_dd_mm_yyyy_To_Yyyy_mm_dd(val))}
                                        required
                                        error={errors.AmountUnderDisputeDate}
                                        minDate={appealSourceRow?.NoticeDate ? new Date(appealSourceRow.NoticeDate) : undefined}
                                    />
                                </div>

                            </div>
                            <div className="mt-5 -mb-4">
                                <TextArea
                                    label="Divisional Address"
                                    placeholder="Divisional Address"
                                    required
                                    className='thin-scroll'
                                    value={requestFormData.OfficerAddress || ''}
                                    onChange={(e) => handleRequestFieldChange("OfficerAddress", e.target.value)}
                                    error={errors.OfficerAddress}
                                    maxLength={200} />
                            </div>
                        </>
                    )}

                    <div>
                        {requestFormData.RequestType === 'Appeal' && (() => {
                            const lastOrderRecord = appealSourceRow?.TaxTrackerDocumentDetailsData
                                ?.filter(d => d.RequestType === 'Order')
                                ?.at(-1) ?? null;

                            const isNonFavourable = lastOrderRecord?.OrderStatus === 'Non-Favourable';

                            return (
                                <>
                                    {lastOrderRecord && isNonFavourable && (
                                        <div
                                            style={{
                                                background: '#f9fafb',
                                                border: '1px solid #93c5fd',
                                                borderLeft: '4px solid #3b82f6',
                                                borderRadius: '10px',
                                                padding: '14px 16px',
                                                marginBottom: '4px',
                                            }}
                                        >
                                            <p style={{ fontSize: '11px', fontWeight: 700, color: '#111111f1', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
                                                Order Details
                                            </p>
                                            <div>
                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 2fr)', gap: '20px' }}>
                                                    <div>
                                                        <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '2px' }}>Order Date</p>
                                                        <p style={{ fontSize: '14px', fontWeight: 500, color: '#111111f1' }}>
                                                            {lastOrderRecord.AmountUnderDisputeDate
                                                                ? formatDate_dd_MonthName_yy(lastOrderRecord.AmountUnderDisputeDate)
                                                                : '—'}
                                                        </p>
                                                    </div>

                                                    <div style={{ textAlign: 'left' }}>
                                                        <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '2px' }}>Order Status</p>
                                                        <p style={{ fontSize: '14px', fontWeight: 500, color: '#111111f1' }}>
                                                            {lastOrderRecord.OrderStatus || '—'}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '2px' }}>Amount Under Dispute (₹)</p>
                                                        <p style={{ fontSize: '14px', fontWeight: 500, color: '#111111f1' }}>
                                                            {lastOrderRecord.AmountUnderDispute
                                                                ? formatCurrency(lastOrderRecord.AmountUnderDispute)
                                                                : '₹0'}
                                                        </p>
                                                    </div>

                                                    <div style={{ textAlign: 'left' }}>
                                                        <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '2px' }}>Authority Type</p>
                                                        <p style={{ fontSize: '14px', fontWeight: 500, color: '#111111f1' }}>
                                                            {lastOrderRecord.AuthorityType || '—'}
                                                        </p>
                                                    </div>
                                                </div>
                                                {/* Description */}
                                                <div style={{ marginTop: '12px' }}>
                                                    <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '2px' }}>Description</p>
                                                    <p
                                                        className="break-all whitespace-pre-wrap"
                                                        style={{
                                                            fontSize: '14px',
                                                            fontWeight: 500,
                                                            color: '#111111f1',
                                                            wordBreak: 'break-word',
                                                            overflowWrap: 'anywhere'
                                                        }}
                                                    >
                                                        {lastOrderRecord.NoticeDescription || '—'}
                                                    </p>
                                                </div>
                                            </div>

                                            {lastOrderRecord.NoticeDocumentURL && (
                                                <div className="mt-4">
                                                    <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '6px' }}>Order Document</p>
                                                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-blue-200 rounded-md text-xs font-medium cursor-pointer transition-all bg-blue-50 text-blue-600 hover:bg-blue-100 hover:border-blue-300">
                                                        <MultiImageViewer
                                                            images={parseDocumentUrls(lastOrderRecord.NoticeDocumentURL ?? "")}
                                                            title="Document"
                                                            isIcon={true}
                                                            triggerLabel="Document"
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 gap-4 mt-4">
                                        <div>
                                            <DatePickerInput
                                                label="Date of Appeal"
                                                placeholder="Enter Date Of Appeal"
                                                value={formatDate_dd_mm_yyyy(requestFormData.AmountUnderDisputeDate)}
                                                onChange={(val) => {
                                                    const appealDueDate = convert_dd_mm_yyyy_To_Yyyy_mm_dd(val);
                                                    const appealDate = getDateOfAppeal(appealDueDate);
                                                    handleRequestFieldChange("AmountUnderDisputeDate", appealDueDate);
                                                    handleRequestFieldChange("DateOfAppeal", appealDate);
                                                }}
                                                required
                                                error={errors.AmountUnderDisputeDate}
                                                minDate={appealSourceRow?.NoticeDate ? new Date(appealSourceRow.NoticeDate) : undefined}
                                            />
                                        </div>

                                        <div>
                                            <DatePickerInput
                                                label="Appeal Due Date"
                                                placeholder="Enter Appeal Due Date"
                                                value={formatDate_dd_mm_yyyy(requestFormData.DateOfAppeal)}
                                                onChange={() => { }}
                                                disabled
                                                error={errors.DateOfAppeal}
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-5">
                                        <MultiFilePicker
                                            label="Documents"
                                            required
                                            placeholder="Select Documents"
                                            value={noticeDocumentURLFiles}
                                            onChange={setNoticeDocumentURLFiles}
                                            availableFilesURL={noticeDocumentURL ?? ""}
                                            allowedTypes={["image/jpeg", "image/png", "image/jpg", "application/pdf"]}
                                            maxFiles={5}
                                            maxSizeMB={10}
                                            onRemoveExisting={(url) => {
                                                setRemovedNoticeDocumentURLs((prev) => [...prev, url]);
                                            }}
                                            error={errors.NoticeDocumentURL}
                                        />

                                    </div>

                                </>
                            );
                        })()}

                    </div>


                    <div className="grid grid-cols-2 gap-4  pb-3">
                        {requestFormData.RequestType === 'Reply' && (
                            <>
                                <div>
                                    <DatePickerInput
                                        label="Date"
                                        placeholder="Enter Date"
                                        value={formatDate_dd_mm_yyyy(requestFormData.AmountUnderDisputeDate)}
                                        onChange={(val) => handleRequestFieldChange("AmountUnderDisputeDate", convert_dd_mm_yyyy_To_Yyyy_mm_dd(val))}
                                        required
                                        error={errors.AmountUnderDisputeDate}
                                        minDate={appealSourceRow?.NoticeDate ? new Date(appealSourceRow.NoticeDate) : undefined}
                                    />
                                </div>
                                <div className="">
                                    <MultiFilePicker
                                        label="Documents"
                                        required
                                        placeholder="Select Documents"
                                        value={noticeDocumentURLFiles}
                                        onChange={setNoticeDocumentURLFiles}
                                        availableFilesURL={noticeDocumentURL ?? ""}
                                        allowedTypes={["image/jpeg", "image/png", "image/jpg", "application/pdf"]}
                                        maxFiles={5}
                                        maxSizeMB={10}
                                        onRemoveExisting={(url) => {
                                            setRemovedNoticeDocumentURLs((prev) => [...prev, url]);
                                        }}
                                        error={errors.NoticeDocumentURL}

                                    />
                                </div>
                            </>
                        )}

                    </div>

                    <div >
                        {requestFormData.RequestType === 'Order' && (
                            <>
                                <div >
                                    <div className="grid grid-cols-2 gap-4 -mt-2">
                                        <div className="-mt-2">
                                            <SinglePageSelection
                                                label="Order Status"
                                                placeholder="Select Order Status"
                                                required
                                                value={requestFormData.OrderStatus || ""}
                                                onChange={(e) => handleRequestFieldChange("OrderStatus", String(e))}
                                                options={ORDER_STATUS_OPTIONS.map((opt) => ({
                                                    label: opt.name,
                                                    value: opt.id,
                                                }))}
                                                error={errors.OrderStatus}
                                            />
                                        </div>

                                        {requestFormData.OrderStatus && (
                                            <div className="-mt-2">
                                                <DatePickerInput
                                                    label="Date"
                                                    placeholder="Enter Date"
                                                    value={formatDate_dd_mm_yyyy(requestFormData.AmountUnderDisputeDate)}
                                                    onChange={(val) =>
                                                        handleRequestFieldChange(
                                                            "AmountUnderDisputeDate",
                                                            convert_dd_mm_yyyy_To_Yyyy_mm_dd(val)
                                                        )
                                                    }
                                                    required
                                                    error={errors.AmountUnderDisputeDate}
                                                    minDate={appealSourceRow?.NoticeDate ? new Date(appealSourceRow.NoticeDate) : undefined}
                                                />
                                            </div>
                                        )}

                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mt-4">
                                        {requestFormData.OrderStatus === "Non-Favourable" && (
                                            <>
                                                <div>
                                                    <SinglePageSelection
                                                        label="Select Authority Type"
                                                        placeholder='Select Authority Type'
                                                        required
                                                        value={requestFormData.AuthorityType || ''}
                                                        onChange={(e) => handleRequestFieldChange('AuthorityType', String(e))}
                                                        options={AUTHORITY_OPTIONS.map((opt) => ({ label: opt.name, value: opt.id }))}
                                                        error={errors.AuthorityType}
                                                    />
                                                </div>

                                                <div className="">
                                                    <Input
                                                        label="Amount Under Dispute (₹)"
                                                        placeholder="Enter Amount Under Dispute"
                                                        value={requestFormData.AmountUnderDispute || ''}
                                                        required
                                                        onChange={(e) =>
                                                            handleRequestFieldChange(
                                                                "AmountUnderDispute",
                                                                filterNumbersWithDecimal(e.target.value) || ""
                                                            )
                                                        }
                                                        error={errors.AmountUnderDispute}
                                                        rightIcon="₹"
                                                    />
                                                </div>
                                            </>
                                        )}

                                    </div>


                                </div>
                                <div className="mt-1 pb-4">
                                    <MultiFilePicker
                                        label={
                                            requestFormData.OrderStatus === "Non-Favourable"
                                                ? "Document"
                                                : requestFormData.OrderStatus === "Favourable"
                                                    ? "Document"
                                                    : `Document`
                                        }
                                        required
                                        placeholder={`Select Document`}
                                        value={noticeDocumentURLFiles}
                                        onChange={setNoticeDocumentURLFiles}
                                        availableFilesURL={noticeDocumentURL ?? ""}
                                        allowedTypes={["image/jpeg", "image/png", "image/jpg", "application/pdf"]}
                                        maxFiles={5}
                                        maxSizeMB={10}
                                        onRemoveExisting={(url) => {
                                            setRemovedNoticeDocumentURLs((prev) => [...prev, url]);
                                        }}
                                        error={errors.NoticeDocumentURL}
                                    />
                                </div>

                            </>
                        )}

                    </div>

                    {requestFormData.RequestType === 'Close-Notice' && (
                        <>
                            <div className="-mt-8 pb-4">
                                <MultiFilePicker
                                    label={`Document`}
                                    required
                                    placeholder={`Select Document`}
                                    value={noticeDocumentURLFiles}
                                    onChange={setNoticeDocumentURLFiles}
                                    availableFilesURL={noticeDocumentURL ?? ""}
                                    allowedTypes={["image/jpeg", "image/png", "image/jpg", "application/pdf"]}
                                    maxFiles={5}
                                    maxSizeMB={10}
                                    onRemoveExisting={(url) => {
                                        setRemovedNoticeDocumentURLs((prev) => [...prev, url]);
                                    }}
                                    error={errors.NoticeDocumentURL}

                                />
                            </div>

                        </>
                    )}
                    <div className="-mt-4">
                        <TextArea
                            label="Description"
                            placeholder="Enter Description"
                            required
                            className='thin-scroll'
                            value={requestFormData.NoticeDescription || ''}
                            onChange={(e) => handleRequestFieldChange("NoticeDescription", e.target.value)}
                            error={errors.NoticeDescription}
                            maxLength={500} />
                    </div>
                </div>
            </Modal >
            <Modal
                isOpen={showFilterPopup}
                onClose={() => {
                    setShowFilterPopup(false);
                }}
                title="Filter - Tax Tracker"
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
                <div className="space-y-10">
                    <div className="space-y-4">
                        <div>
                            <SingleSelectDropdownWithPagination
                                label="Company Name"
                                title="All Companies"
                                size="lg"
                                dataFetchCallBack={fetchCompanyMasterDropdown}
                                onSelected={(item) => {
                                    const companyId = item ? Number(item.value) : 0;
                                    setSelectedCompanyName(item?.label || "");

                                    setTempFilters((prev) => ({
                                        ...prev,
                                        CompanyId: companyId ? String(companyId) : "",
                                    }));
                                }}
                                initialValue={
                                    tempFilters.CompanyId && selectedCompanyName
                                        ? { value: tempFilters.CompanyId, label: selectedCompanyName }
                                        : undefined
                                }
                            />
                            <div className="mt-5">
                                <Input
                                    type="text"
                                    label='Notice Title'
                                    value={tempFilters.NoticeType || ''}
                                    onChange={(e) => {
                                        setTempFilters({
                                            ...tempFilters,
                                            NoticeType: e.target.value
                                        });
                                    }}
                                    placeholder="Enter Notice Title"
                                    maxLength={70}

                                />
                            </div>
                            <div className="mt-5">

                                <Input
                                    label='Notice U/S'
                                    type="text"
                                    value={tempFilters.NoticeSection || ''}
                                    maxLength={100}
                                    onChange={e => handleFilterChange("NoticeSection", e.target.value)}
                                    placeholder="Enter Notice U/S"
                                />
                            </div>
                            <div className="mt-5">
                                <Input
                                    label='Authority'
                                    type="text"
                                    value={tempFilters.Authority || ''}
                                    onChange={e => handleFilterChange("Authority", e.target.value)}
                                    placeholder="Enter Authority"
                                    maxLength={70}
                                />
                            </div>
                            <div className="mt-5">
                                <Input
                                    label='Financial Year'
                                    type="text"
                                    value={tempFilters.FinancialYear || ''}
                                    onChange={e => handleFilterChange("FinancialYear", e.target.value)}
                                    placeholder="Enter Financial Year"
                                    maxLength={9}
                                />
                            </div>
                            <div className="mt-5">
                                <Input
                                    label='Government Compliance'
                                    type="text"
                                    value={tempFilters.GovernmentCompliance || ''}
                                    onChange={e => handleFilterChange("GovernmentCompliance", e.target.value)}
                                    placeholder="Enter Government Compliance"
                                    maxLength={70}
                                />
                            </div>

                            <div className="mt-5">
                                <DatePickerInput
                                    label='From Notice Date'
                                    value={formatDate_dd_mm_yyyy(tempFilters.FromNoticeDate)}
                                    onChange={(value) => handleFilterChange('FromNoticeDate', convert_dd_mm_yyyy_To_Yyyy_mm_dd(value) ?? '')}
                                />
                            </div>

                            <div className="mt-5">
                                <DatePickerInput
                                    label='To Notice Date'
                                    value={formatDate_dd_mm_yyyy(tempFilters.ToNoticeDate)}
                                    onChange={(value) => handleFilterChange('ToNoticeDate', convert_dd_mm_yyyy_To_Yyyy_mm_dd(value) ?? '')}
                                />
                            </div>

                            <div className="mt-5">
                                <SinglePageSelection
                                    label="Notice Status"
                                    onChange={(e) => {
                                        setTempFilters({
                                            ...tempFilters,
                                            NoticeStatus: String(e)
                                        });
                                    }}
                                    options={NOTICE_STATUS_OPTIONS.map((opt) => ({ label: opt.name, value: opt.id }))}
                                    value={tempFilters.NoticeStatus}
                                    placeholder="Select Status"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </Modal>
        </div >
    )
}

export default TaxTracker;