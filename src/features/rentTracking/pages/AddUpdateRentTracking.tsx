import { Loader } from "@/core/utils/loader";
import { SinglePageSelection } from "@/ui/components/DropDown/SinglePageSelection";
import { useState } from "react";
import type { AddUpdateRentTrackingRequest } from "../models/RentTrackingModel";
import { BUILDINGS, BUSINESS_CATEGORY_OPTIONS, FLOORS, PROJECT_NAME } from "@/core/constants";
import { Input } from "@/ui/components/forms";


const initialFormState = (): AddUpdateRentTrackingRequest => ({
    RentTrackingId: 0,
    Uniquekey: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    ClientId: 0,
    ProjectName: '',
    Building: '',
    Wing: '',
    PropertyType: '',
    Floor: '',
    Unit: '',
    CarpetArea: '',
    PropertyAddress: '',
    ClientName: '',
    ClientMobileNumber: '',
    ClientEmailId: '',
    AgreementNumber: '',
    AgreementDate: '',
    AgreementStartDate: '',
    AgreementEndDate: '',
    MonthlyRentAmount: '',
    IsGstApplicable: false,
    GSTPercentage: 0,
    GSTAmount: 0,
    TotalRent: 0,
    RentDueDate: '',
    IsLatePaymentInterestApplicable: false,
    LatePaymentInterestType: '',
    UploadRentAgreementURL: null,
    RemoveUploadRentDocumentURL: '',
    Remark: '',

    IsRequireSecurityDeposit: false,
    DepositAmount: 0,
    DepositReceivedDate: '',
    ModeOfPayment: '',
    TransactionNo: '',
    IsAutoRenewAgreement: false,
    RenewalOption: '',

    EscalationType: '',
    IncreasePercentage: '',
    IncreaseFrequency: '',
    BankName: ''
})

export const AddUpdateRentTracking: React.FC = () => {

    const [formData, setFormData] = useState<AddUpdateRentTrackingRequest>(() => initialFormState());

    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');

    const [errors, setErrors] = useState<{ [k: string]: string }>({});

    const handleAddUpdateRentTracking = async () => {
        console.log(" Add Update Rent Tracking");

    }

    const handleFieldChange = (field: keyof AddUpdateRentTrackingRequest, value: any) => {
        setFormData((prev) => ({ ...prev, [field]: value }));

        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: "" }));
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <Loader loading={isLoading} title={loadingMessage} > <div></div> </Loader>

            <div className="flex-1 space-y-2 px-6 py-3 overflow-y-auto thin-scroll" >

                <form onSubmit={handleAddUpdateRentTracking}>
                    {/* Basic Building Details */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* LEFT SIDE - CLIENT & PROPERTY DETAILS */}
                        <div className="lg:col-span-8 xl:col-span-9 bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                            <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-3 mb-5">
                                Client & Property Details
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                                <SinglePageSelection
                                    label="Project Name"
                                    placeholder="Select Project Name"
                                    required
                                    value={formData.ProjectName}
                                    onChange={(e) => handleFieldChange('ProjectName', String(e))}
                                    options={PROJECT_NAME.map((opt) => ({ label: opt.name, value: opt.id }))}
                                    error={errors.ProjectName} // Fixed from errors.ApprovalDocumentStatus
                                />

                                {formData.ProjectName === "Others" ? (
                                    <>
                                        <Input
                                            type="text"
                                            required
                                            label="Building"
                                            value={formData.Building ?? ""}
                                            onChange={(e) => handleFieldChange("Building", e.target.value)}
                                            placeholder="Enter Building"
                                            maxLength={100}
                                            error={errors.Building}
                                        />
                                        <Input
                                            type="text"
                                            required
                                            label="Wing"
                                            value={formData.Wing ?? ""}
                                            onChange={(e) => handleFieldChange("Wing", e.target.value)}
                                            placeholder="Enter Wing"
                                            maxLength={100}
                                            error={errors.Wing}
                                        />
                                        <SinglePageSelection
                                            label="Property Type"
                                            placeholder="Select Property Type"
                                            required
                                            value={formData.PropertyType}
                                            onChange={(e) => handleFieldChange('PropertyType', String(e))}
                                            options={BUSINESS_CATEGORY_OPTIONS.map((opt) => ({ label: opt.name, value: opt.id }))}
                                            error={errors.PropertyType}
                                        />
                                        <Input
                                            type="text"
                                            required
                                            label="Floor"
                                            value={formData.Floor ?? ""}
                                            onChange={(e) => handleFieldChange("Floor", e.target.value)}
                                            placeholder="Enter Floor"
                                            maxLength={100}
                                            error={errors.Floor}
                                        />
                                        <Input
                                            type="text"
                                            required
                                            label="Unit"
                                            value={formData.Unit ?? ""}
                                            onChange={(e) => handleFieldChange("Unit", e.target.value)}
                                            placeholder="Enter Unit"
                                            maxLength={100}
                                            error={errors.Unit}
                                        />
                                    </>
                                ) : (
                                    <>
                                        <SinglePageSelection
                                            label="Building"
                                            placeholder="Select Building"
                                            required
                                            value={formData.Building}
                                            onChange={(e) => handleFieldChange('Building', String(e))}
                                            options={BUILDINGS.map((opt) => ({ label: opt.name, value: opt.id }))}
                                            error={errors.Building}
                                        />
                                        <SinglePageSelection
                                            label="Wing"
                                            placeholder="Select Wing"
                                            required
                                            value={formData.Wing}
                                            onChange={(e) => handleFieldChange('Wing', String(e))}
                                            options={BUILDINGS.map((opt) => ({ label: opt.name, value: opt.id }))}
                                            error={errors.Wing} // Fixed from errors.Building
                                        />
                                        <SinglePageSelection
                                            label="Property Type"
                                            placeholder="Select Property Type"
                                            required
                                            value={formData.PropertyType}
                                            onChange={(e) => handleFieldChange('PropertyType', String(e))}
                                            options={BUSINESS_CATEGORY_OPTIONS.map((opt) => ({ label: opt.name, value: opt.id }))}
                                            error={errors.PropertyType}
                                        />
                                        <SinglePageSelection
                                            label="Floor"
                                            placeholder="Select Floor"
                                            required
                                            value={formData.Floor}
                                            onChange={(e) => handleFieldChange('Floor', String(e))}
                                            options={FLOORS.map((opt) => ({ label: opt.name, value: opt.id }))}
                                            error={errors.Floor}
                                        />
                                        <Input
                                            type="text"
                                            required
                                            label="Unit"
                                            value={formData.Unit ?? ""}
                                            onChange={(e) => handleFieldChange("Unit", e.target.value)}
                                            placeholder="Enter Unit"
                                            maxLength={100}
                                            error={errors.Unit}
                                        />
                                    </>
                                )}

                                {/* Common Fields (Dono cases me same hain, isliye bahar nikal diye) */}
                                <Input
                                    type="text"
                                    required
                                    label="Carpet Area"
                                    value={formData.CarpetArea ?? ""}
                                    onChange={(e) => handleFieldChange("CarpetArea", e.target.value)}
                                    placeholder="Enter Carpet Area"
                                    maxLength={100}
                                    error={errors.CarpetArea}
                                />
                                <Input
                                    type="text"
                                    required
                                    label="Property Address"
                                    value={formData.PropertyAddress ?? ""}
                                    onChange={(e) => handleFieldChange("PropertyAddress", e.target.value)}
                                    placeholder="Enter Property Address"
                                    maxLength={100}
                                    error={errors.PropertyAddress}
                                />
                                <Input
                                    type="text"
                                    required
                                    label="Client ID"
                                    value={formData.ClientId ?? ""}
                                    onChange={(e) => handleFieldChange("ClientId", e.target.value)}
                                    placeholder="Enter Client ID"
                                    maxLength={100}
                                    error={errors.ClientId}
                                />
                                <Input
                                    type="text"
                                    required
                                    label="Client Name"
                                    value={formData.ClientName ?? ""}
                                    onChange={(e) => handleFieldChange("ClientName", e.target.value)}
                                    placeholder="Enter Client Name"
                                    maxLength={100}
                                    error={errors.ClientName}
                                />
                                <Input
                                    type="text"
                                    required
                                    label="Client Mobile Number"
                                    value={formData.ClientMobileNumber ?? ""}
                                    onChange={(e) => handleFieldChange("ClientMobileNumber", e.target.value)}
                                    placeholder="Enter Client Mobile Number"
                                    maxLength={100}
                                    error={errors.ClientMobileNumber}
                                />
                                <Input
                                    type="text"
                                    required
                                    label="Client E-mail ID"
                                    value={formData.ClientEmailId ?? ""}
                                    onChange={(e) => handleFieldChange("ClientEmailId", e.target.value)}
                                    placeholder="Enter Client E-mail ID"
                                    maxLength={100}
                                    error={errors.ClientEmailId}
                                />
                            </div>
                        </div>

                        {/* RIGHT SIDE - AGREEMENT SUMMARY */}
                        <div className="lg:col-span-4 xl:col-span-3 bg-white rounded-xl border border-gray-200 p-5 shadow-sm h-[442px]">
                            <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-4">
                                <h3 className="text-base font-semibold text-gray-900">
                                    Agreement Summary
                                </h3>
                                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                            </div>

                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400">Client Name</span>
                                    <span className="font-medium text-gray-900">{formData.ClientName || "-"}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400">Unit Number</span>
                                    <span className="font-medium text-gray-900">{formData.Unit || "-"}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400">Project</span>
                                    <span className="font-medium text-gray-900">{formData.ProjectName || "-"}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400">Rent Tenure</span>
                                    {/* <span className="font-medium text-gray-900">{formData.RentTenure || "5 Years"}</span> */}
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400">Monthly Rent</span>
                                    <span className="font-medium text-gray-900">₹ 50,000</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400">GST (18%)</span>
                                    <span className="font-medium text-gray-900">₹ 9,000</span>
                                </div>

                                {/* Highlighted Total Row */}
                                <div className="flex justify-between items-center bg-blue-50 text-blue-600 font-semibold px-3 py-2.5 rounded-lg my-2">
                                    <span>Total Monthly Rent</span>
                                    <span>₹ 59,000</span>
                                </div>

                                <div className="flex justify-between items-center pt-1">
                                    <span className="text-gray-400">Security Deposit</span>
                                    <span className="font-medium text-gray-900">₹ 2,00,000</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400">Rent Due Date</span>
                                    <span className="font-medium text-gray-900">5th of Month</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400">Interest Rate</span>
                                    <span className="font-medium text-gray-900">18%</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

        </div>

    )

}

export default AddUpdateRentTracking;