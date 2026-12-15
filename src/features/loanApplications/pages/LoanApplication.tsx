import { Loader } from "@/core/utils/loader"
import { useCallback, useEffect, useMemo, useState } from "react";
import type { FilterWithPaginationLoanApplicationRequest, LoanApplicationData } from "../models/LoanApplicationModel";
import { DataTable, type FilterInfo, type SortInfo, type TableColumn } from "@/ui/components/DataTable/DataTable";
import { runApiWithLoader } from "@/core/utils";
import usePagination from "@/core/hooks/usePagination";
import { getSortByParam } from "@/core/constants/sortingColumnDetails";
import { loanApplicationService } from "../services/LoanApplicationService";

import useToast from "@/core/hooks/useToast";
import { useLoanApplicationListState } from "../context/LoanApplicationListStateContext";
import TableActionToolbar from "@/ui/components/TableAction/TableActionToolbar";
import TooltipText from "@/ui/components/Tooltip/TooltipText";
import { useNavigate } from "react-router-dom";
import Tabs from "@/ui/components/Tab/Tab";
import ApplicationsTab from "../components/ApplicationsTab";
import RequestsMainTab from "../components/RequestsMainTab";

export const LoanApplication: React.FC = () => {

    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');

    const { listState, updateListState, resetFilters, clearLoanContext } = useLoanApplicationListState();

    const [loanApplicationDataList, setLoanApplicationDataList] = useState<LoanApplicationData[]>([]);

    const { page, filters, sortInfo, searchTerm } = listState;





    const loanApplicationMainTabList = [
        { id: "Applications", label: "Applications" },
        { id: "Requests", label: "Requests" },
    ];

    const [activeTab, setActiveTab] = useState<string>(loanApplicationMainTabList[0].id);

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">

            <TableActionToolbar
                isShowSearchBar
                searchTerm={searchTerm}
                searchPlaceholder="Search By Employee Name"
                // onSearchChange={searchLitigation}
                // onClearSearch={clearSearchLitigation}
                isShowFilterButton
                filters={filters}
                // onOpenFilter={() => {
                //     setTempFilters(filters);
                //     setShowFilterPopup(true);
                // }}
                // 
                isShowImportButton={false}
                // EXPORT
                // isShowExportButton={canExport && LoanApplicationTable.length > 0}
                isShowExportButton={true}
                onExportExcel={() => { }}
                // onExportExcel={handleExportLitigationExcel}
                onExportPdf={() => { }}
                exportLoading={isLoading}
            />

            <Tabs
                tabs={loanApplicationMainTabList}
                defaultActive={activeTab}
                islarge={true}
                onTabChange={(t) => {
                    setActiveTab(t.id);

                }}
            />
            <div className="mt-6">
                {activeTab === "Applications" && (
                    <ApplicationsTab />
                )}

                {activeTab === "Requests" && (
                    <RequestsMainTab />
                )}


            </div>


        </div>
    )
}

export default LoanApplication