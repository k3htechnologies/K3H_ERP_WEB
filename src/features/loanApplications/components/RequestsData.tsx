import { Loader } from "@/core/utils/loader";
import { DataTable, type TableColumn } from "@/ui/components/DataTable/DataTable";
import type React from "react";
import { useMemo, useState } from "react";

const RequestsData: React.FC = () => {

    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');

    const RequestedColumns = useMemo<TableColumn[]>(
        () => [
            {
                key: "RequestID",
                label: "Request ID",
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
            {
                key: "RequestedModification",
                label: "Requested Modification",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "RequestedDate ",
                label: "Requested Date",
                width: "16",
                sortable: false,
                align: "left",
                render: (value) => value || "-",
            },
            {
                key: "Remarks ",
                label: "Remarks",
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
        ], []
    )


    return (
        <div>
            <Loader loading={isLoading} title={loadingMessage}> <div /></Loader>

            <div className="pt-5">
                <DataTable
                    data={[]}
                    columns={RequestedColumns}
                    // pagination={InwardOutwardDataPaginationInfo}
                    emptyMessage="No Rrquests Data Found"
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

export default RequestsData;