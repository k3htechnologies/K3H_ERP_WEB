import { DataTable, type TableColumn } from "@/ui/components/DataTable/DataTable";
import TooltipText from "@/ui/components/Tooltip/TooltipText";
import { useMemo } from "react";

const RequestsMainTab: React.FC = () => {

    const LoanApplicationCRequestsMainColumns = useMemo<TableColumn[]>(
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
                    //    onClick={() => handleLoanApplicationViewDetails(row)}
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
                key: "RequestID",
                label: "RequestId",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "Type",
                label: "Type",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },

        ], []
    )

    return (
        <>
            <div className="">
                <DataTable
                    data={[]}
                    columns={LoanApplicationCRequestsMainColumns}
                    // pagination={InwardOutwardDataPaginationInfo}
                    emptyMessage="No Rrquests Data Found"
                    fixedHeight={true}
                    recordsPerPage={20}
                    className="flex-1"
                // sortInfo={sortInfo}
                // onSort={handleSortColumn}
                />

            </div>
        </>
    )
}

export default RequestsMainTab;