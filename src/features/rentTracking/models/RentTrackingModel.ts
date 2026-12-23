import type { ApiResponse } from "@/core/api/ApiResponse";

export interface FilterWithPaginationRentTracking {
    PageSize: number
    PageNumber: number
    RentTrackingId?: number
    ProjectId?: number
    ProjectName?: string
    SortBy?: string
    ExportType?: 'Excel' | 'PDF'
}


export interface RentTrackingData {
    ClientId: number | 0
    ClientName: string | ''
    ProjectName?: string | ''
    Wing: string | ''
    Floor: string | ''
    UnitNo: string | ''
    AgreementNo: string | ''
    StartDate: string | ''
    EndDate: string | ''
    Tenure: string | ''
    MonthlyRent: string | ''
    NextRentDueDate: string | ''
    Status: string | ''
    CarpetArea: string | ''
    PropertyAddress: string | '';
    ClientMobileNumber: string | '';
    ClientEmailId: string | '';
    AgreementNumber: string | '';
    AgreementDate: string | '';
    AgreementStartDate: string | '';
    AgreementEndDate: string | '';
    MonthlyRentAmount: string | '';
    IsGstApplicable: boolean;
    GSTPercentage: number | 0;
    GSTAmount: number | 0;
    TotalRent: number | 0;
    RentDueDate: string | '';
    IsLatePaymentInterestApplicable: boolean;
    LatePaymentInterestType: string | '';
    UploadRentAgreementURL: File[] | null;
    RemoveUploadRentDocumentURL?: string | ''
    Remark: string | '';
    RentTenure: string | '',

    IsRequireSecurityDeposit: boolean;
    DepositAmount: number | 0;
    DepositReceivedDate: string | '';
    ModeOfPayment: string | '';
    TransactionNo: string | '';
    IsAutoRenewAgreement: boolean;
    RenewalOption: string | '';

    EscalationType: string | '';
    IncreasePercentage: string | '';
    IncreaseFrequency: string | '';

    BankName: string | '';
}

export interface AddUpdateRentTrackingRequest {
    RentTrackingId: number | 0
    Uniquekey: string | null
    ClientId: number | 0
    ProjectName: string | ''
    Building?: string | ''
    Wing: string | ''
    PropertyType: string | '';
    Floor: string | ''
    Unit: string | ''
    CarpetArea: string | ''
    PropertyAddress: string | '';
    ClientName: string | '';
    ClientMobileNumber: string | '';
    ClientEmailId: string | '';
    AgreementNumber: string | '';
    AgreementDate: string | '';
    AgreementStartDate: string | '';
    AgreementEndDate: string | '';
    MonthlyRentAmount: string | '';
    IsGstApplicable: boolean;
    GSTPercentage: number | 0;
    GSTAmount: number | 0;
    TotalRent: number | 0;
    RentDueDate: string | '';
    IsLatePaymentInterestApplicable: boolean;
    LatePaymentInterestType: string | '';
    UploadRentAgreementURL: File[] | null;
    RemoveUploadRentDocumentURL?: string | ''
    Remark: string | '';

    IsRequireSecurityDeposit: boolean;
    DepositAmount: number | 0;
    DepositReceivedDate: string | '';
    ModeOfPayment: string | '';
    TransactionNo: string | '';
    IsAutoRenewAgreement: boolean;
    RenewalOption: string | '';

    EscalationType: string | '';
    IncreasePercentage: string | '';
    IncreaseFrequency: string | '';

    BankName: string | '';
}

export interface DeleteRentTrackingRequest {
    RentTrackingId: number,
    projectId: number;
    Uniquekey: string,
    RentTrackingRequestId: number
}

export type RentTrackingListResponse = ApiResponse<RentTrackingData[]>;
export type RentTrackingSaveReponse = ApiResponse<RentTrackingData[]>;
export type RentTrackingDeleteResponse = ApiResponse<number>;

