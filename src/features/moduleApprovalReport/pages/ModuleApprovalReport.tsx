import { useCallback, useEffect, useMemo, useState } from "react";
import type { FilterWithPaginationModuleApprovalReport, ModuleApprovalReportData } from "@/features/moduleApprovalReport/models/ModuleApprovalReportModel";
import { runApiWithLoader } from "@/core/utils";
import usePagination from "@/core/hooks/usePagination";
import { DataTable, type PaginationInfo, type TableColumn } from "@/ui/components/DataTable/DataTable";
import { moduleApprovalReportService } from "@/features/moduleApprovalReport/services/ModuleApprovalReportService";
import * as E from 'fp-ts/Either';
import useToast from "@/core/hooks/useToast";
import { Loader } from "@/core/utils/loader";
import { useModuleApprovalReportListState } from "@/features/moduleApprovalReport/context/ModuleApprovalReportListStateContext";
import useDebouncedCallback from "@/core/hooks/useDebouncedCallback";
import TableActionToolbar from "@/ui/components/TableAction/TableActionToolbar";
import TooltipText from "@/ui/components/Tooltip/TooltipText";
import { useNavigate } from "react-router-dom";
import { handleExportFile } from "@/core/utils/exportFile";
import { useMenuPermissions } from "@/features/menu/hooks/useMenuPermissions";

export const ModuleApprovalReport: React.FC = () => {

    const [moduleApprovalReportList, setModuleApprovalReportList] = useState<ModuleApprovalReportData[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const { pagination, setPagination } = usePagination(20);
    const { addToast } = useToast();
    const { listState, updateListState, clearModuleApprovalReportContext } = useModuleApprovalReportListState();
    const { page, searchTerm } = listState;
    const navigate = useNavigate();
    const { canExport } = useMenuPermissions();

    useEffect(() => {

        if (searchTerm && searchTerm.trim()) {

            loadModuleApprovalReport(page, searchTerm?.trim());
        } else {
            loadModuleApprovalReport(page);
        }
    }, [page, searchTerm, clearModuleApprovalReportContext]);

    useEffect(() => {
        setPagination({ currentPage: page });
    }, [page]);

    const debouncedSearch = useDebouncedCallback((value: string) => {

        if (value.trim() === '') {
            updateListState({ searchTerm: '', page: 1 });
            return;
        }
        updateListState({ searchTerm: value, page: 1 });
    }, 350);

    const loadModuleApprovalReport = async (page: number, searchtext?: string) => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {

                const params: FilterWithPaginationModuleApprovalReport = {
                    PageNumber: page,
                    PageSize: pagination.pageSize,
                    EmployeeName: searchtext?.trim() || undefined,
                }

                const response = await moduleApprovalReportService.apiCallModuleApprovalReport(params);

                if (E.isRight(response)) {

                    setModuleApprovalReportList(response.right.Data);

                    setPagination({
                        currentPage: page,
                        totalRecords: response.right.TotalNumberOfRecord,
                        totalPages: Math.ceil(response.right.TotalNumberOfRecord / pagination.pageSize),
                    });
                } else {
                    addToast({ type: 'error', title: response.left.message });
                    return response;
                }
            },
            undefined,
            (error: any) => addToast({ type: 'error', title: error.message }),
            undefined,
            "Loading Module Approval Report"
        )
    }

    const searchModuleApprovalReport = (searchValue: string) => {
        updateListState({ searchTerm: searchValue, page: 1 });
    };

    const clearSearchModuleApprovalReport = () => {
        debouncedSearch.cancel?.();
        updateListState({ searchTerm: '', page: 1 });
    };

    const handlePageChange = useCallback((newPage: number) => {
        updateListState({ page: newPage });
    }, [updateListState]);

    const ModuleApprovalReportPaginationInfo: PaginationInfo = useMemo(
        () => ({
            currentPage: pagination.currentPage,
            totalPages: pagination.totalPages,
            totalRecords: pagination.totalRecords,
            pageSize: pagination.pageSize,
            onPageChange: handlePageChange
        }),
        [pagination, handlePageChange]
    );

    const ModuleApprovalReportForTable = useMemo(() => moduleApprovalReportList, [moduleApprovalReportList]);

    const handleViewModuleApprovalReport = useCallback((row: ModuleApprovalReportData) => {
        updateListState({
            EmployeeId: row.EmployeeId ?? 0,
            EmployeeName: row.EmployeeName ?? ''
        })
        navigate("/moduleApprovalReport/view");
    }, [navigate, updateListState]);

    const ModuleApprovalReportColumns = useMemo<TableColumn[]>(() => [
        {
            key: 'EmployeeName',
            label: 'Name',
            width: '20',
            sortable: false,
            fixed: 'left',
            align: 'left',
            render: (value, row) => (
                <TooltipText
                    text={value || '-'}
                    maxWidth="400px"
                    tooltipThreshold={25}
                    onClick={() => handleViewModuleApprovalReport(row)}
                />
            )
        },
        {
            key: 'EmailId',
            label: 'Email Id',
            width: '20',
            sortable: false,
            fixed: 'left',
            align: 'left',
            render: value => value || ""
        },
        {
            key: 'OfficeEmailId',
            label: 'Office Email Id',
            width: '20',
            sortable: false,
            fixed: 'left',
            align: 'left',
            render: value => value || ""
        },
        {
            key: 'MobileNumber',
            label: 'Mobile Number',
            width: '10',
            sortable: false,
            align: 'center',
            render: value => value ? `+91 ${value}` : '-'
        },
        {
            key: 'MyApprovalCount',
            label: 'Number Of Approval',
            width: '10',
            sortable: false,
            align: 'center',
            render: (value) => {

                return (
                    <span className="inline-flex items-center rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 whitespace-nowrap">
                        {value}
                    </span>
                );
            }
        },
    ], [handleViewModuleApprovalReport])

    const handleExportModuleApprovalReport = async (exportType: 'Excel' | 'PDF') => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {

                const params: FilterWithPaginationModuleApprovalReport = {
                    PageNumber: 1,
                    PageSize: pagination.totalRecords,
                    ExportType: exportType
                };

                const response = await moduleApprovalReportService.apiCallModuleApprovalReport(params);

                handleExportFile(response, exportType, 'Approval Report', addToast);

                return response;
            },
            undefined,
            (error: any) => addToast({ type: 'error', title: error.message || 'Export failed' }),
            undefined,
            'Preparing Export'
        );
    };

    const handleExportModuleApprovalReportExcel = () => handleExportModuleApprovalReport('Excel');
    const handleExportModuleApprovalReportPdf = () => handleExportModuleApprovalReport('PDF');

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <Loader loading={isLoading} title={loadingMessage} > <div></div> </Loader>

            <TableActionToolbar
                isShowSearchBar
                searchTerm={searchTerm}
                searchPlaceholder="Search By Employee Name"
                onSearchChange={searchModuleApprovalReport}
                onClearSearch={clearSearchModuleApprovalReport}

                isShowExportButton={canExport && ModuleApprovalReportForTable.length > 0}
                onExportExcel={handleExportModuleApprovalReportExcel}
                onExportPdf={handleExportModuleApprovalReportPdf}
                exportLoading={isLoading}
            />

            <DataTable
                columns={ModuleApprovalReportColumns}
                data={ModuleApprovalReportForTable}
                pagination={ModuleApprovalReportPaginationInfo}
                emptyMessage="No Module Approval Report Data Found"
                fixedHeight={true}
                recordsPerPage={20}
                className="flex-1"
            />
        </div>
    )
}
export default ModuleApprovalReport;
