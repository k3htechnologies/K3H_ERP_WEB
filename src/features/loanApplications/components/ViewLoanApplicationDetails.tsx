
import { Loader } from "@/core/utils/loader";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useLoanApplicationListState } from "@/features/loanApplications/context/LoanApplicationListStateContext";
import HeaderActionBar from "@/ui/components/forms/HeaderActionBar";
import Tabs from "@/ui/components/Tab/Tab";
import { runApiWithLoader } from "@/core/utils";
import type { FilterWithPaginationLoanApplicationRequest, LoanApplicationData } from "../models/LoanApplicationModel";
import { loanApplicationService } from "@/features/loanApplications/services/LoanApplicationService";
import * as E from "fp-ts/Either";
import useToast from "@/core/hooks/useToast";
import RepaymentScheduleData from "./RepaymentScheduleData";
import RequestsData from "@/features/loanApplications/components/RequestsData";
import OverViewData from "@/features/loanApplications/components/OverViewData";

const ViewLoanApplicationDetails: React.FC = () => {

    const { LoanId } = useParams<{ LoanId?: string }>();
    const { listState } = useLoanApplicationListState();
    const currentLoanId = LoanId ? String(LoanId) : listState.loanId;

    const [loanApplicationData, setLoanApplicationData] = useState<LoanApplicationData[]>([]);

    const { addToast } = useToast();

    // USE NAVIGATE
    const navigate = useNavigate();

    const { loanId } = listState;

    const [loadingMessage, setLoadingMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const loanApplicationTabList = [
        { id: "Overview", label: "Overview" },
        { id: "Repayment Schedule", label: "Repayment Schedule" },
        { id: "Requests", label: "Requests" },
    ];

    const [activeTab, setActiveTab] = useState<string>(loanApplicationTabList[0].id);

    const handleBackToListViewLoanApplicationDetails = () => {
        navigate('/loanApplication');
    };

    const fetchOverviewDetails = async () => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {
                const params: FilterWithPaginationLoanApplicationRequest = {
                    PageNumber: 1,
                    PageSize: 1,
                    LoanId: String(currentLoanId),
                };
                const response = await loanApplicationService.apiCallPullLoanApplicationService(params);

                if (E.isRight(response)) {
                    const data = response.right.Data;

                    setLoanApplicationData(data);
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
            "Loading Loan Application",
        );
    };



    return (
        <div className="bg-white rounded-lg shadow-sm p-6">
            <Loader loading={isLoading} title={loadingMessage}> {" "}<div></div>{" "}</Loader>

            <div className="flex items-center gap-3 mb-6 border-b border-gray-300 pb-3">
                <HeaderActionBar
                    titleText={'Loan Details : '}
                    subTitleText={loanId}
                    cancelText="Cancel"
                    onCancel={() => handleBackToListViewLoanApplicationDetails()}
                    canAction={false}
                    isLoading={isLoading}
                />

            </div>
            <Tabs
                tabs={loanApplicationTabList}
                defaultActive={activeTab}
                islarge={true}
                onTabChange={(t) => {
                    setActiveTab(t.id);

                    if (t.id === "Overview") {
                        fetchOverviewDetails();
                    }
                }}
            />

            <div className="mt-6">
                {activeTab === "Overview" && (
                    <OverViewData />
                )}

                {activeTab === "Repayment Schedule" && (
                    <RepaymentScheduleData />
                )}

                {activeTab === "Requests" && (
                    <RequestsData />
                )}
            </div>
        </div>
    )
}

export default ViewLoanApplicationDetails;