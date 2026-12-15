import { Loader } from "@/core/utils/loader"
import { DataTable, type TableColumn } from "@/ui/components/DataTable/DataTable";
import { useMemo, useState } from "react";
import type { LoanApplicationPaymentScheduleData } from "@/features/loanApplications/models/LoanApplicationPaymentScheduleModel";

const RepaymentScheduleData: React.FC = () => {

    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');


    const [repaymentScheduleListData, setRepaymentScheduleListData] = useState<LoanApplicationPaymentScheduleData[]>([]);

    const cards =
        [
            {
                title: "Total Sanctioned Loan",
                value: `₹ 125000`,
            },
            {
                title: "Total Repaid",
                value: `₹ 125000`,
            },
            {
                title: "Outstanding Balance",
                value: `₹ 125000`,
            },
            {
                title: "Remaining EMIs",
                value: `₹ 125000`,
            }
        ];

    const RepaymentScheduleColumns = useMemo<TableColumn[]>(
        () => [
            {
                key: "EMINo.",
                label: "EMI No.",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "EMIMonth",
                label: "EMI Month",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "DueDate",
                label: "Due Date",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "Scheduled ",
                label: "Date Of Joining (₹)",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "PaidAmount ",
                label: "Paid Amount (₹)",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "PaymentDate",
                label: "Payment Date",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
        ], []
    )


    return (
        <div>
            <Loader loading={isLoading} title={loadingMessage}> <div /></Loader>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map((c, i) => (
                    <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100" style={{ boxShadow: "0px 1px 2px rgba(0,0,0,0.05)" }} >
                        <div className="flex items-start gap-3">
                            <div>
                                <p className="text-sm font-medium text-gray-500">{c.title}</p>
                                <p className="text-2xl font-semibold text-gray-900 mt-3">
                                    {c.value}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="pt-5">
                <DataTable
                    data={[]}
                    columns={RepaymentScheduleColumns}
                    // pagination={InwardOutwardDataPaginationInfo}
                    emptyMessage="No Repayment Schedule Data Found"
                    fixedHeight={true}
                    recordsPerPage={20}
                    className="flex-1"
                // sortInfo={sortInfo}
                // onSort={handleSortColumn}
                />

            </div>



        </div>
    )
}

export default RepaymentScheduleData;