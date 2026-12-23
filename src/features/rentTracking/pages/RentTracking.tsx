import { Loader } from "@/core/utils/loader";
import { useRentTrackingListState } from "@/features/rentTracking/context/RentTrackingListStateContext";
import { DataTable, type PaginationInfo, type SortInfo, type TableColumn } from "@/ui/components/DataTable/DataTable";
import TableActionToolbar from "@/ui/components/TableAction/TableActionToolbar";
import { useCallback, useMemo, useState } from "react";
import type { FilterWithPaginationRentTracking, RentTrackingData } from "../models/RentTrackingModel";
import { LocalStorageHelper } from "@/core/utils/localStorageHelper";
import usePagination from "@/core/hooks/usePagination";
import CustomizeColumnsModal from "@/ui/components/CustomizeColumns/CustomizeColumnsModal";
import { useNavigate } from "react-router-dom";
import { useMenuPermissions } from "@/features/menu/hooks/useMenuPermissions";
import { runApiWithLoader } from "@/core/utils";
import { getSortByParam } from "@/core/constants/sortingColumnDetails";
import { rentTrackingService } from "../services/RentTrackingService";
import { handleExportFile } from "@/core/utils/exportFile";
import useToast from "@/core/hooks/useToast";

export const RentTracking: React.FC = () => {

    const [rentTrackingList, setRentTrackingList] = useState<RentTrackingData[]>([]);

    const [isShowRentTrackingColumnsModal, setIsRentTrackingColumnsModal] = useState(false);

    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState("");
    const { pagination, setPagination } = usePagination(20);
    const { addToast } = useToast();

    const { listState, updateListState, resetFilters } = useRentTrackingListState();
    const { page, filters, sortInfo, searchTerm } = listState;

    const stored = LocalStorageHelper.getSelectedProject();
    console.log('Stored', stored);

    // const { canAction, canExport } = useMenuPermissions();

    const navigate = useNavigate();

    const RentTrackingColumns = useMemo<TableColumn[]>(
        () => [
            {
                key: "ClientId",
                label: "Client Id",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "ClientName",
                label: "Client  Name",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "Project",
                label: "Project",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "Wing",
                label: "Wing",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "Floor",
                label: "Floor",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "UnitNo",
                label: "Unit No",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "AgreementNo",
                label: "Agreement No",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "StartDate",
                label: "Start Date",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "EndDate",
                label: "End Date",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "Tenure",
                label: "Tenure",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "MonthlyRent",
                label: "Monthly Rent",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "NextRentDueDate",
                label: "Next Rent Due Date",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },

            {
                key: "Status",
                label: "Status",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "Action",
                label: "Action",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
        ], []
    )

    const requiredRentTrackingColumnKeys: string[] = ["Status", "Actions"];

    const allRentTrackingColumnKeys: string[] = RentTrackingColumns.map((c) => c.key);


    //#region COLUMN CUSTOMIZATION
    const [selectedRentTrackingColumnKeys, setSelectedRentTrackingColumnKeys] =
        useState<string[]>(() => {
            try {
                const saved = LocalStorageHelper.getRentTrackingTableColumns?.();

                if (saved) {
                    const parsed = JSON.parse(saved) as string[];

                    const withRequired = Array.from(
                        new Set([...parsed, ...requiredRentTrackingColumnKeys]),
                    );

                    return withRequired.filter((k) =>
                        allRentTrackingColumnKeys.includes(k),
                    );
                }
            } catch { }
            return allRentTrackingColumnKeys;
        });

    const visibleRentTrackingColumns = useMemo(
        () =>
            RentTrackingColumns.filter((col) =>
                selectedRentTrackingColumnKeys.includes(col.key),
            ),
        [RentTrackingColumns, setSelectedRentTrackingColumnKeys],
    );
    //#endregion

    const RentTrackingForTable = useMemo(() => rentTrackingList, [rentTrackingList]);

    const handlePageChange = useCallback((newPage: number) => {
        updateListState({ page: newPage });
    }, [updateListState],
    );

    const handleSortColumn = useCallback((sort: SortInfo) => {
        updateListState({ sortInfo: sort, page: 1 });
    }, [updateListState],
    );

    const RentTrackingPaginationInfo: PaginationInfo = useMemo(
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

    const handleAddRentTracking = useCallback(() => {
        navigate("/rentTracking/add");
    }, [navigate]);

    const handleExportRentTracking = async (exportType: 'Excel' | 'PDF') => {

        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {
                const params: FilterWithPaginationRentTracking = {
                    PageNumber: 1,
                    PageSize: pagination.totalRecords,
                    ProjectName: filters.ProjectName ?? undefined,
                    SortBy: getSortByParam(sortInfo ?? null, RentTrackingColumns),
                    ExportType: exportType,
                };

                const response = await rentTrackingService.apiCallPullRentTrackingDocument(params);

                handleExportFile(response, exportType, "Rent Tracking", addToast);

                return response;
            },
            undefined,
            (error: any) =>
                addToast({ type: "error", title: error.message || "Export failed" }),
            undefined,
            "Preparing Export",
        );
    }

    const handleExportRentTrackingExcel = () => handleExportRentTracking("Excel");
    const handleExportRentTrackingPdf = () => handleExportRentTracking("PDF");

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            {/* Loader */}
            <Loader loading={isLoading} title={loadingMessage}>
                {" "}
                <div></div>{" "}
            </Loader>

            {/* Tabel Action Tool Bar */}

            <TableActionToolbar
                isShowSearchBar
                searchTerm={searchTerm}
                searchPlaceholder="Search By Client Name"
                isShowCustomizeButton
                onCustomize={() => setIsRentTrackingColumnsModal(true)}
                // onSearchChange = {searchLitigation}

                // Excel
                isShowExportButton={true}
                onExportExcel={handleExportRentTrackingExcel}
                onExportPdf={handleExportRentTrackingPdf}
                exportLoading={isLoading}

                // Add
                isShowAddButton={true}
                addTitle="Add"
                onAdd={handleAddRentTracking}


            />

            {/* Data table Rent Tracking */}
            <DataTable
                data={RentTrackingForTable}
                columns={visibleRentTrackingColumns}
                pagination={RentTrackingPaginationInfo}
                emptyMessage="No Rent Tracking Data found"
                fixedHeight
                recordsPerPage={20}
                className="flex-1"
                sortInfo={sortInfo}
                onSort={handleSortColumn}
            />

            {/* CUSTOMIZE COLUMNS MODAL */}
            <CustomizeColumnsModal
                isOpen={isShowRentTrackingColumnsModal}
                onClose={() => setIsRentTrackingColumnsModal(false)}
                onApply={(keys) => {
                    const withRequired = Array.from(
                        new Set([...keys, ...requiredRentTrackingColumnKeys]),
                    );
                    setSelectedRentTrackingColumnKeys(withRequired);

                    try {
                        LocalStorageHelper.storeRentTrackingTableColumns?.(
                            JSON.stringify(withRequired),
                        );
                    } catch { }
                }}
                columns={RentTrackingColumns}
                selectedKeys={selectedRentTrackingColumnKeys}
                requiredKeys={requiredRentTrackingColumnKeys}
                title="Customize Table Columns"
            />
        </div>
    )

}

export default RentTracking;