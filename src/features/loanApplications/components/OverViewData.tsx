import { filterNumbersWithDecimal } from "@/core/utils/fileValidation";
import { Input } from "@/ui/components/forms";
import BottomActionBar from "@/ui/components/forms/BottomActionBar";
import { FieldItem } from "@/ui/components/forms/FieldItem";
import RangeSelector from "@/ui/components/forms/RangeSelector";
import { TextArea } from "@/ui/components/forms/Textarea";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { AddUpdateSanctionLoanDetails } from "@/features/loanApplications/models/LoanApplicationOverviewModel";

const OverViewData: React.FC = () => {

    const initialFormState = (): AddUpdateSanctionLoanDetails => ({
        Uniquekey: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
        RevisedLoanAmount: 0,
        RevisedTenure: 0,
        Remark: ''
    });

    const [revisedTenure, setRevisedTenure] = useState(24);
    const [formData, setFormData] = useState<AddUpdateSanctionLoanDetails>(() => initialFormState());
    const navigate = useNavigate();
    const [errors, setErrors] = useState<{ [k: string]: string }>({});

    const interestRate = 10; // Annual interest rate (%)


    const handleFieldChange = (field: keyof AddUpdateSanctionLoanDetails, value: any) => {

        setFormData((prev) => ({ ...prev, [field]: value }));

        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: "" }));
        }
    };

    const calculateLoanDetails = (
        principal: number,
        annualInterestRate: number,
        tenureMonths: number
    ) => {
        if (!principal || !tenureMonths) {
            return {
                monthlyEMI: 0,
                totalInterest: 0,
                totalRepayment: 0,
            };
        }

        const monthlyInterestRate = annualInterestRate / 12 / 100;

        const monthlyEMI =
            principal *
            monthlyInterestRate *
            Math.pow(1 + monthlyInterestRate, tenureMonths) /
            (Math.pow(1 + monthlyInterestRate, tenureMonths) - 1);

        const totalRepayment = monthlyEMI * tenureMonths;
        const totalInterest = totalRepayment - principal;

        return {
            monthlyEMI: Math.round(monthlyEMI),
            totalInterest: Math.round(totalInterest),
            totalRepayment: Math.round(totalRepayment),
        };
    };

    const loanAmount = Number(formData.RevisedLoanAmount) || 0;

    const repaymentDetails = calculateLoanDetails(
        loanAmount,
        interestRate,
        revisedTenure
    );

    return (
        <>
            <div className="grid grid-cols-2 gap-4">

                {/* Approval Log left to be implemented */}

                <section className="border-[0.1px] rounded-xl border-[#33333321] rounded-sm overflow-hidden">

                    <div className="bg-[#E7F2FF] px-3 py-2 border-b border-[#D0D7DE]">
                        <h4 className="text-sm font-semibold text-[#1D4ED8]">
                            Employee Details
                        </h4>
                    </div>
                    <div className="p-4 bg-white">
                        <div className="grid grid-cols-2 gap-4">
                            <FieldItem label="Employee Name" value={""} />
                            <FieldItem label="Employee Code" value={""} />
                            <FieldItem label="Department" value={""} />
                            <FieldItem label="Designation" value={""} />
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-2">
                            <FieldItem label="Employee Status" value={""} />
                            <FieldItem label="Date Of Joining" value={""} />
                            <FieldItem label="Employee Tenure" value={""} />
                        </div>
                    </div>
                </section>

                <section className="border-[0.1px] rounded-xl border-[#33333321] rounded-sm overflow-hidden">

                    <div className="bg-[#FFF6EB] px-3 py-2 border-b border-[#D0D7DE]">
                        <h4 className="text-sm font-semibold text-[#C2410C]">
                            Requested Loan Details
                        </h4>
                    </div>
                    <div className="p-4 bg-white">
                        <div className="grid grid-cols-2 gap-4">
                            <FieldItem label="Employee Name" value={""} />
                            <FieldItem label="Employee Code" value={""} />
                            <FieldItem label="Department" value={""} />
                            <FieldItem label="Designation" value={""} />
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-2">
                            <FieldItem label="Employee Status" value={""} />
                            <FieldItem label="Date Of Joining" value={""} />
                            <FieldItem label="Employee Tenure" value={""} />
                        </div>
                    </div>
                </section>

            </div>

            <section className="border-[0.1px] rounded-xl border-[#33333321] rounded-sm overflow-hidden mt-5 ">

                <div className="bg-[#FCF1FF] px-3 py-2 border-b border-[#D0D7DE]">
                    <h4 className="text-sm font-semibold text-[#561F64]">
                        Sanctioned Loan Details
                    </h4>
                </div>

                <div className="gap-x-4 rounded-lg border border-gray-300 p-4 mb-4 mt-5 bg-blue-50 m-3 ">
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <Input
                                label="Revised Loan Amount (₹)"
                                value={formData.RevisedLoanAmount ?? 0}
                                required
                                onChange={(e) => {
                                    const val = filterNumbersWithDecimal(e.target.value);
                                    if (val !== null) {
                                        const loanAmount = filterNumbersWithDecimal(e.target.value);

                                        handleFieldChange("RevisedLoanAmount", loanAmount);
                                    }
                                }}
                                placeholder="Enter Invoice Amount"
                                rightIcon="₹"
                            // error={errors.InvoiceAmount}
                            />

                            <div className="mt-3">
                                <RangeSelector
                                    label="Revised Tenure"
                                    required
                                    value={revisedTenure}
                                    onChange={(value) => setRevisedTenure(value)}
                                    min={12}
                                    max={30}
                                    step={6}
                                    options={[
                                        { id: 12, name: "12M" },
                                        { id: 18, name: "18M" },
                                        { id: 24, name: "24M" },
                                        { id: 30, name: "30M" },
                                    ]}
                                    suffix="M"
                                />
                            </div>


                        </div>

                        <div className="rounded-lg border border-gray-300 p-4 mb-4 mt-5 bg-[#FFFFFFB2]">

                            <div className="text-sm font-medium mb-4">
                                Revised Repayment{" "}
                                <span className="text-gray-400 text-xs">
                                    (Auto-calculated)
                                </span>
                            </div>

                            <div className="space-y-3">

                                <div className="flex justify-between items-center">
                                    <p className="text-sm text-gray-500">
                                        Monthly EMI
                                    </p>

                                    <p className="text-sm font-semibold">
                                        ₹{repaymentDetails.monthlyEMI.toLocaleString("en-IN")}
                                    </p>
                                </div>

                                <div className="flex justify-between items-center">
                                    <p className="text-sm text-gray-500">
                                        Total Interest
                                    </p>

                                    <p className="text-sm font-semibold">
                                        ₹{repaymentDetails.totalInterest.toLocaleString("en-IN")}
                                    </p>
                                </div>

                                <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
                                    <p className="text-sm font-medium">
                                        Total Repayment
                                    </p>

                                    <p className="text-sm font-bold">
                                        ₹{repaymentDetails.totalRepayment.toLocaleString("en-IN")}
                                    </p>
                                </div>

                            </div>
                        </div>

                        <div>
                            <TextArea label="Remarks"
                                className="thin-scroll"
                                value={""}
                                placeholder="Enter Remarks"
                                onChange={(e) => e.target.value}
                            // onChange={(e) => handleFieldChange("Remarks", e.target.value)} error={errors.Remarks}
                            />

                            <BottomActionBar
                                cancelText="Cancel"
                                // saveText={formData.AssetMasterMappingId ? "Update" : "Add"}
                                saveText="Save"
                                onCancel={() => navigate(-1)}
                                // canAction={canAction}
                                canAction={true}
                            // onSave={() => {
                            //     handleAddUpdateAssetMappingMaster();
                            // }}
                            // isLoading={isLoading}
                            />
                        </div>
                        <div>

                        </div>
                    </div>
                </div>

                <div className="p-4 bg-white">
                    <div className="grid grid-cols-4 gap-4">
                        <FieldItem label="Sanction Amount" value={""} />
                        <FieldItem label="Sanction Date" value={""} />
                        <FieldItem label="First EMI Start Date" value={""} />
                        <FieldItem label="Last EMI Start Date" value={""} />
                        <FieldItem label="Employee Status" value={""} />
                        <FieldItem label="Date Of Joining" value={""} />
                        <FieldItem label="Employee Tenure" value={""} />
                    </div>

                    <div className="grid grid-cols-4 gap-4 mt-2">
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2 ml-2">
                    <section
                        key={1}
                        className="relative bg-white rounded-2xl border border-gray-200 shadow-sm p-5 mb-5 overflow-hidden"
                    >
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#2563EB]" />
                        <div className="flex justify-between">
                            <div className="flex items-center gap-3 pb-4">
                                <div>
                                    <h4 className="text-[16px] font-semibold text-gray-600">
                                        Bank Details
                                    </h4>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-5">
                            <FieldItem label="Bank Name" value={'-'} />
                            <FieldItem label="Account Number" value={'-'} />
                            <FieldItem label="Bank Branch Number" value={'-'} />
                            <FieldItem label="IFSC Code " value={'-'} />
                        </div>

                    </section>

                </div>
            </section>


            <section className="border-[0.1px] rounded-xl border-[#33333321] rounded-sm overflow-hidden mt-5">

                <div className="bg-[#E1E2E4] px-3 py-2 border-b border-[#D0D7DE]">
                    <h4 className="text-sm font-semibold text-[#333333]">
                        Action Details
                    </h4>
                </div>
                <div className="p-4 bg-white">
                    <div className="grid grid-cols-4 gap-4">
                        <FieldItem label="Sanction Amount" value={""} />
                        <FieldItem label="Sanction Date" value={""} />
                        <FieldItem label="First EMI Start Date" value={""} />
                        <FieldItem label="Last EMI Start Date" value={""} />
                        <FieldItem label="Employee Status" value={""} />
                        <FieldItem label="Date Of Joining" value={""} />
                        <FieldItem label="Employee Tenure" value={""} />
                    </div>

                    <div className="grid grid-cols-4 gap-4 mt-2">
                    </div>
                </div>
            </section>

        </>
    )
}

export default OverViewData;