import { DataTable, type FilterInfo, type SortInfo, type TableColumn } from "@/ui/components/DataTable/DataTable";
import type { FilterWithPaginationLoanApplicationRequest, LoanApplicationData } from "@/features/loanApplications/models/LoanApplicationModel";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLoanApplicationListState } from "@/features/loanApplications/context/LoanApplicationListStateContext";
import TooltipText from "@/ui/components/Tooltip/TooltipText";
import { useNavigate } from "react-router-dom";
import usePagination from "@/core/hooks/usePagination";
import { runApiWithLoader } from "@/core/utils";
import { getSortByParam } from "@/core/constants/sortingColumnDetails";
import { loanApplicationService } from "@/features/loanApplications/services/LoanApplicationService";
import * as E from "fp-ts/Either";
import useToast from "@/core/hooks/useToast";
import { Loader } from "@/core/utils/loader";
const ApplicationsTab: React.FC = () => {

    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');

    const [loanApplicationDataList, setLoanApplicationDataList] = useState<LoanApplicationData[]>([]);

    const { addToast } = useToast();

    const navigate = useNavigate();

    const { listState, updateListState, resetFilters, clearLoanContext } = useLoanApplicationListState();

    const { page, filters, sortInfo, searchTerm } = listState;

    const { pagination, setPagination } = usePagination(20);

    const handleLoanApplicationViewDetails = useCallback((row: LoanApplicationData) => {
        updateListState({
            loanId: row.LoanId ?? '',
        });
        navigate("/loanApplication/view");
    }, [navigate, updateListState],);

    const LoanApplicationTable = useMemo(() => loanApplicationDataList, [loanApplicationDataList]);

    const LoanApplicationColumns = useMemo<TableColumn[]>(
        () => [
            {
                key: "LoanId",
                label: "Loan Id",
                width: "16",
                sortable: false,
                align: "left",
                render: (value, row) => (
                    <TooltipText
                        text={value || "-"}
                        maxWidth="250px"
                        tooltipThreshold={25}
                        onClick={() => handleLoanApplicationViewDetails(row)}
                    />
                ),
            },
            {
                key: "EmployeeName",
                label: "Employee Name",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "DeptDesignation",
                label: "Dept Designation",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "DateOfJoining",
                label: "Date Of Joining",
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
                key: "RequestedAmount",
                label: "Requested Amount",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
        ], []
    )

    const loadLoanApplication = async (page: number, filterParams: FilterInfo, sortInfo?: SortInfo, searchtext?: string) => {
        await runApiWithLoader(

            setIsLoading,
            setLoadingMessage,

            async () => {
                const params: FilterWithPaginationLoanApplicationRequest = {
                    PageNumber: page,
                    PageSize: pagination.pageSize,
                    LoanId: filterParams.LoanId,
                    SortBy: getSortByParam(sortInfo ?? null, LoanApplicationColumns)
                };

                const response = await loanApplicationService.apiCallPullLoanApplicationService(params);

                if (E.isRight(response)) {

                    setLoanApplicationDataList(response.right.Data);

                    setPagination({
                        currentPage: page,
                        totalRecords: response.right.TotalNumberOfRecord,
                        totalPages: Math.ceil(
                            response.right.TotalNumberOfRecord / pagination.pageSize,
                        ),

                    });

                } else {
                    addToast({ type: "error", title: response.left.message });
                    return response;
                }
            },
            undefined,
            (error: any) => addToast({ type: "error", title: error.message }),
            undefined,
            "Loading Loan Application",
        );
    };

    useEffect(() => {
        loadLoanApplication(1, {});
    }, [])

    return (
        <>
            <Loader loading={isLoading} title={loadingMessage}> <div /></Loader>

            <DataTable
                data={LoanApplicationTable}
                columns={LoanApplicationColumns}
                // pagination={InwardOutwardDataPaginationInfo}
                emptyMessage="No Loan Application Data Found"
                fixedHeight={true}
                recordsPerPage={20}
                className="flex-1"
                sortInfo={sortInfo}
            // onSort={handleSortColumn}
            />
        </>
    )
}

export default ApplicationsTab;