import { useCallback, useEffect, useMemo, useState } from "react";
import usePagination from "@/core/hooks/usePagination";
import useToast from "@/core/hooks/useToast";
import { Loader } from "@/core/utils/loader";
import { runApiWithLoader } from "@/core/utils";
import { DataTable, type FilterInfo, type PaginationInfo, type SortInfo } from "@/ui/components/DataTable/DataTable";
import { getSortByParam } from "@/core/constants/sortingColumnDetails";
import type { TableColumn } from "@/ui/components/DataTable/DataTableWithoutBorder";
import * as E from 'fp-ts/Either';
import { useMenuPermissions } from "@/features/menu/hooks/useMenuPermissions";
import TableActionToolbar from "@/ui/components/TableAction/TableActionToolbar";
import useDebouncedCallback from "@/core/hooks/useDebouncedCallback";
import { updateFilter } from "@/core/utils/filterHelper";
import { Modal } from "@/ui/components/Modal/Modal";
import { Button, Input } from "@/ui/components/forms";
import { handleExportFile } from "@/core/utils/exportFile";
import type { FilterWithPaginationVendorOutstandingReport, VendorOutstandingReportData } from "@/features/vendorOutstandingReport/models/VendorOutstandingReportModel";
import { vendorOutstandingReportService } from "@/features/vendorOutstandingReport/services/VendorOutstandingReportService";
import { convert_dd_mm_yyyy_To_Yyyy_mm_dd, formatDate_dd_MonthName_yy_hh_mm } from "@/core/utils/dateFormat";
import DatePickerInput from "@/ui/components/forms/Datepicker";
import MultiImageViewer from "@/ui/components/ImageViewer/ImageViewer";
import { parseDocumentUrls } from "@/core/utils/documentUtils";
import { Copy } from "lucide-react";
import { copyToClipboard, formatCurrency } from "@/core/utils/comman";
import TooltipText from "@/ui/components/Tooltip/TooltipText";

export const VendorOutstandingReport: React.FC = () => {

    const [vendorOutstandingReportList, setVendorOutstandingReportList] = useState<VendorOutstandingReportData[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const { pagination, setPagination } = usePagination(20);
    const { addToast } = useToast();
    const [searchTerm, setSearchTerm] = useState('');
    const [sortInfo, setSortInfo] = useState<SortInfo | undefined>();
    const [showFilterPopup, setShowFilterPopup] = useState(false);
    const [tempFilters, setTempFilters] = useState<FilterInfo>({});
    const [filters, setFilters] = useState<FilterInfo>({});
    const { canExport } = useMenuPermissions();

    useEffect(() => {
        loadVendorOutstandingReport(1, filters, sortInfo, searchTerm);
    }, []);

    const searchVendorOutstandingReport = async (searchValue: string) => {
        setSearchTerm(searchValue);
        await loadVendorOutstandingReport(1, filters, sortInfo, searchValue);
    }

    const debouncedSearch = useDebouncedCallback((value: string) => {
        searchVendorOutstandingReport(value)
    }, 350);

    useEffect(() => {
        return () => {
            debouncedSearch.cancel?.()
        }
    }, [debouncedSearch]);

    const loadVendorOutstandingReport = useCallback(async (page: number, filterParams: FilterInfo, sortInfo?: SortInfo, searchtext?: string) => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {
                const params: FilterWithPaginationVendorOutstandingReport = {
                    PageNumber: page,
                    PageSize: pagination.pageSize,
                    VendorName: filterParams.VendorName?.trim() || undefined,
                    ProjectName: filterParams.ProjectName?.trim() || undefined,
                    CompanyName: filterParams.CompanyName?.trim() || undefined,
                    SystemGeneratedCode: searchtext || filterParams.SystemGeneratedCode?.trim() || undefined,
                    FromDate: filterParams.FromDate ? convert_dd_mm_yyyy_To_Yyyy_mm_dd(filterParams.FromDate) || undefined : undefined,
                    ToDate: filterParams.ToDate ? convert_dd_mm_yyyy_To_Yyyy_mm_dd(filterParams.ToDate) || undefined : undefined,
                    SortBy: getSortByParam(sortInfo ?? null, VendorOutstandingReportColumns)
                }

                const response = await vendorOutstandingReportService.apiCallPullVendorOutstandingReport(params);

                if (E.isRight(response)) {

                    setVendorOutstandingReportList(response.right.Data);

                    setPagination({
                        currentPage: page,
                        totalRecords: response.right.TotalNumberOfRecord,
                        totalPages: Math.ceil(response.right.TotalNumberOfRecord / pagination.pageSize),
                    });
                } else {
                    addToast({ type: "error", title: response.left.message });
                    return response;
                }
            },
            undefined,
            (error: any) => addToast({ type: "error", title: error.message }),
            undefined,
            "Loading Material Purchase Report"
        )
    }, [])

    const VendorOutstandingReportColumns = useMemo<TableColumn[]>(() => [
        {
            key: 'SystemGeneratedCode',
            label: 'MR Code',
            sortable: true,
            width: '20',
            fixed: 'left',
            align: 'left',
            render: (value) => {
                return (
                    <div className="flex items-center gap-2">

                        <TooltipText
                            text={value || '-'}
                            maxWidth="180px"
                            tooltipThreshold={30}
                            tooltipClassName="inline-block px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 overflow-hidden text-ellipsis whitespace-nowrap"

                        />

                        {value && (
                            <Button
                                onClick={async (e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    const success = await copyToClipboard(value);
                                    if (success) {
                                        addToast({ type: 'success', title: `${value} Copied!` });
                                    }
                                }}
                                color="transparent"
                                size="sm"
                                style={{
                                    padding: '2px 6px',
                                    color: '#6B7280',
                                    cursor: 'pointer'
                                }}
                                title="Copy"
                            >
                                <Copy className="h-3.5 w-3.5" />
                            </Button>
                        )}
                    </div>
                );
            }
        },
        {
            key: 'ProjectName',
            label: 'Project',
            width: '15',
            sortable: false,
            align: 'left',
            render: (value) => value || '-'
        },
        {

            key: "FinalVendor",
            label: "Vendor / Company Name",
            align: "left",
            width: "20",
            render: (value: string, row: any) => (
                <div className="flex flex-col items-start gap-0.5">

                    <span className="text-xs font-semibold text-slate-800">
                        {value || "-"}
                    </span>

                    {row.CompanyName && (
                        <span className="inline-block max-w-full rounded-sm bg-blue-50 px-1.5 py-0.5 text-[11px] leading-tight text-slate-500 whitespace-normal break-words">
                            {row.CompanyName}
                        </span>
                    )}

                </div>
            )
        },

        {
            key: 'POSystemGeneratedCode',
            label: 'PO Code',
            sortable: false,
            width: '20',
            align: 'left',
            render: (value) => {

                if (!value?.trim()) {
                    return <span className="text-xs text-gray-400">-</span>;
                }

                return (
                    <div className="flex items-center gap-2">

                        <TooltipText
                            text={value || '-'}
                            maxWidth="180px"
                            tooltipThreshold={30}
                            tooltipClassName="inline-block px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 overflow-hidden text-ellipsis whitespace-nowrap" />

                        {value && (
                            <Button
                                onClick={async (e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    const success = await copyToClipboard(value);
                                    if (success) {
                                        addToast({ type: 'success', title: `${value} Copied!` });
                                    }
                                }}
                                color="transparent"
                                size="sm"
                                style={{
                                    padding: '2px 6px',
                                    color: '#6B7280',
                                    cursor: 'pointer'
                                }}
                                title="Copy"
                            >
                                <Copy className="h-3.5 w-3.5" />
                            </Button>
                        )}
                    </div>
                );
            },

        },

        {
            key: 'PurchaseOrderURL',
            label: 'PO',
            width: '15',
            sortable: false,
            align: 'left',
            render: (value: string, row: any) => {
                return (
                    <div className="flex items-center justify-between w-full">
                        <MultiImageViewer
                            images={parseDocumentUrls(row.PurchaseOrderURL)}
                            title="Purchase Order "
                            isIcon={false}
                            triggerLabel={value === '' || 'Purchase Order'}
                        />

                    </div>
                );
            },
        },

        {
            key: "POCreatedDate",
            label: "PO Created Date",
            align: "left",
            width: '15',
            render: (value?: string) => value ? formatDate_dd_MonthName_yy_hh_mm(value) : '-'
        },
        {
            key: "TotalPoAmount",
            label: "Po Amount (₹)",
            width: '15',
            align: "right",
            sortable: false,
            render: (value) => (
                <span className="inline-flex items-center rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 whitespace-nowrap">
                    {formatCurrency(value ?? 0) || "-"}
                </span>
            )
        },
        {
            key: "TotalInvoiceAmount",
            label: "Invoice Amount (₹)",
            width: '15',
            align: "right",
            sortable: false,
            render: (value) => (
                <span className="inline-flex items-center rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 whitespace-nowrap">
                    {formatCurrency(value ?? 0) || "-"}
                </span>
            )
        },

        {
            key: "PaidAmount",
            label: "Paid Amount (₹)",
            width: '15',
            align: "right",
            sortable: false,
            render: (value) => (
                <span className="inline-flex items-center rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 whitespace-nowrap">
                    {formatCurrency(value ?? 0) || "-"}
                </span>
            )
        },
        {
            key: "TotalTDSAmountPaid",
            label: "TDS Amount (₹)",
            width: '15',
            align: "right",
            sortable: false,
            render: (value) => (
                <span className="inline-flex items-center rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 whitespace-nowrap">
                    {formatCurrency(value ?? 0) || "-"}
                </span>
            )
        },
        {
            key: "TotalCreditNoteAmount",
            label: "Credit Note (₹)",
            width: '15',
            align: "right",
            sortable: false,
            render: (value) => (
                <span className="inline-flex items-center rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 whitespace-nowrap">
                    {formatCurrency(value ?? 0) || "-"}
                </span>
            )
        },
        {
            key: "TotalDebitNoteAmount",
            label: "Debit Note (₹)",
            width: '15',
            align: "right",
            sortable: false,
            render: (value) => (
                <span className="inline-flex items-center rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 whitespace-nowrap">
                    {formatCurrency(value ?? 0) || "-"}
                </span>
            )
        },
        {
            key: "TotalRetentionAmount",
            label: "Retention Amount (₹)",
            width: '15',
            align: "right",
            sortable: false,
            render: (value) => (
                <span className="inline-flex items-center rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 whitespace-nowrap">
                    {formatCurrency(value ?? 0) || "-"}
                </span>
            )
        },
        {
            key: "OutstandingAmount",
            label: "Outstanding Amount (₹)",
            width: "15",
            align: "right",
            sortable: false,
            render: (_, row) => {

                const outstandingAmount =
                    Number(row.TotalInvoiceAmount ?? 0)
                    - Number(row.PaidAmount ?? 0)
                    - Number(row.TotalTDSAmountPaid ?? 0)
                    - Number(row.TotalCreditNoteAmount ?? 0)
                    - Number(row.TotalDebitNoteAmount ?? 0)
                    - Number(row.TotalRetentionAmount ?? 0);

                return (
                    <span className={`font-semibold ${outstandingAmount > 0 ? "text-red-600" : "text-green-600"}`}>
                        {formatCurrency(outstandingAmount) || "-"}
                    </span>
                );
            }
        },


    ], []);

    const ClearSearchTerm = () => {
        setSearchTerm(""),
            debouncedSearch.cancel?.();
        loadVendorOutstandingReport(1, filters, sortInfo, "");
    }

    const handleSortColumn = useCallback((sort: SortInfo) => {
        setSortInfo(sort)
        loadVendorOutstandingReport(1, filters, sort, searchTerm);
    }, [filters, searchTerm]);

    const handlePageChange = useCallback((page: number) => {

        loadVendorOutstandingReport(page, filters, sortInfo, searchTerm);
    }, [sortInfo, filters, searchTerm]);

    const VendorOutstandingReportPaginationInfo: PaginationInfo = useMemo(
        () => ({
            currentPage: pagination.currentPage,
            totalPages: pagination.totalPages,
            totalRecords: pagination.totalRecords,
            pageSize: pagination.pageSize,
            onPageChange: handlePageChange
        }),
        [pagination, handlePageChange]
    );

    const VendorOutstandingReportForTable = useMemo(() => vendorOutstandingReportList, [vendorOutstandingReportList]);

    const applyFilters = () => {
        debouncedSearch.cancel?.();
        setFilters(tempFilters);
        setPagination({ currentPage: 1 });
        loadVendorOutstandingReport(1, tempFilters, sortInfo, searchTerm);
        setShowFilterPopup(false);
    }

    const clearFilters = () => {
        debouncedSearch.cancel?.();
        setFilters({})
        setTempFilters({})
        setPagination({ currentPage: 1 });
        loadVendorOutstandingReport(1, {}, sortInfo, searchTerm)
    }

    const handleFilterChange = (key: string, value: string) => {
        setTempFilters(prev => updateFilter(prev, key, value))
    }

    const handleExportVendorOutstandingReport = async (exportType: 'Excel' | 'PDF') => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {
                const params: FilterWithPaginationVendorOutstandingReport = {
                    PageNumber: 1,
                    PageSize: pagination.totalRecords,
                    SystemGeneratedCode: filters.SystemGeneratedCode?.trim() || undefined,
                    VendorName: filters.VendorName?.trim() || undefined,
                    CompanyName: filters.CompanyName?.trim() || undefined,
                    ProjectName: filters.ProjectName?.trim() || undefined,
                    FromDate: filters.FromDate ? convert_dd_mm_yyyy_To_Yyyy_mm_dd(filters.FromDate) || undefined : undefined,
                    ToDate: filters.ToDate ? convert_dd_mm_yyyy_To_Yyyy_mm_dd(filters.ToDate) || undefined : undefined,
                    SortBy: getSortByParam(sortInfo ?? null, VendorOutstandingReportColumns),
                    ExportType: exportType
                };

                const response = await vendorOutstandingReportService.apiCallPullVendorOutstandingReport(params);

                handleExportFile(response, exportType, "Material Purchase Report", addToast);

                return response;
            },
            undefined,
            (error: any) => addToast({ type: 'error', title: error.message || 'Export failed' }),
            undefined,
            'Preparing Export'
        )
    }

    const handleExportVendorOutstandingReportExcel = () => handleExportVendorOutstandingReport("Excel");
    const handleExportVendorOutstandingReportPdf = () => handleExportVendorOutstandingReport("PDF");

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 h-full flex flex-col">
            <Loader loading={isLoading} title={loadingMessage}> <div></div></Loader>

            <TableActionToolbar
                isShowSearchBar
                searchTerm={searchTerm}
                searchPlaceholder="Search By MR Code"
                onSearchChange={(v) => {
                    setSearchTerm(v);
                    debouncedSearch(v);
                }}
                onClearSearch={ClearSearchTerm}

                isShowFilterButton
                filters={filters}
                onOpenFilter={() => {
                    setTempFilters(filters);
                    setShowFilterPopup(true);
                }}

                isShowExportButton={canExport && VendorOutstandingReportForTable.length > 0}
                onExportExcel={handleExportVendorOutstandingReportExcel}
                onExportPdf={handleExportVendorOutstandingReportPdf}
                exportLoading={isLoading}
            />

            <DataTable
                columns={VendorOutstandingReportColumns}
                data={VendorOutstandingReportForTable}
                pagination={VendorOutstandingReportPaginationInfo}
                recordsPerPage={20}
                emptyMessage="No Material Purchase Report Found"
                fixedHeight={true}
                className="flex-1"
                sortInfo={sortInfo}
                onSort={handleSortColumn}
                loading={isLoading}
            />

            <Modal
                isOpen={showFilterPopup}
                onClose={() => setShowFilterPopup(false)}
                title="Filter - Material Purchase Report"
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

                <div className="space-y-6">
                    <div>
                        <Input
                            type="text"
                            label="Project Name"
                            value={tempFilters?.ProjectName ?? ""}
                            onChange={e => handleFilterChange("ProjectName", e.target.value)}
                            placeholder="Enter Project Name"
                        />
                    </div>
                    <div>
                        <Input
                            type="text"
                            label="Vendor Name"
                            value={tempFilters?.VendorName ?? ""}
                            onChange={e => handleFilterChange("VendorName", e.target.value)}
                            placeholder="Enter Vendor Name"
                        />
                    </div>
                     <div>
                        <Input
                            type="text"
                            label="Company Name"
                            value={tempFilters?.CompanyName ?? ""}
                            onChange={e => handleFilterChange("CompanyName", e.target.value)}
                            placeholder="Enter Company Name"
                        />
                    </div>
                    <div>
                        <Input
                            type="text"
                            label="MR Code"
                            value={tempFilters?.SystemGeneratedCode ?? ""}
                            onChange={e => handleFilterChange("SystemGeneratedCode", e.target.value)}
                            placeholder="Enter MR Code"
                        />
                    </div>

                    <div>
                        <DatePickerInput
                            label='From Date'
                            value={tempFilters.FromDate || ''}
                            onChange={(value) => handleFilterChange('FromDate', value || '')}
                        />
                    </div>

                    <div>
                        <DatePickerInput
                            label='To Date'
                            value={tempFilters.ToDate || ''}
                            onChange={(value) => handleFilterChange('ToDate', value || '')}
                        />
                    </div>

                </div>
            </Modal>

        </div>
    )
}
export default VendorOutstandingReport;