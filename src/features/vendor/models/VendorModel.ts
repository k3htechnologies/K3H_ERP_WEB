import type { ApiResponse } from "@/core/api/ApiResponse"

export interface FilterWithPaginationVendorRequest {
    PageSize: number
    PageNumber: number
    IsCheckPermission?: boolean
    VendorId?: number
    SystemGeneratedCode?: string
    VendorType?:string | ''
    VendorName?: string
    OwnershipType?: string
    VendorBusinessType?: string
    Specialist?: string
    CompanyName?: string
    CompanyType?: string
    MobileNumber?: string
    CityName?: string 
    GSTNumber?: string 
    AadharCardNumber?: string
    PanCardNumber?: string
    FromDate?: string | null
    ToDate?: string | null
    SortBy?: string
    ExportType?: 'Excel' | 'PDF'
}

export interface VendorData {
    VendorId: number | 0
    Uniquekey: string
    SystemGeneratedCode: string| ''
    VerifiedNonVerified: string
    CompanyName: string | ''
    CompanyType: string | ''
    VendorType:string | ''
    VendorName: string | ''
    OwnershipType?: string
    VendorBusinessType?: string
    Specialist?: string
    MobileNumberCountryCode: string | ''
    MobileNumber: string | ''
    EmailId: string | ''
    AadharCardNumber: string | ''
    AadharCardURL: string | ''
    PanCardNumber: string | ''
    PanCardURL: string | ''
    GSTNumber: string | ''
    GSTCertificateURL: string | ''
    Address: string | ''

    CountryMasterId: number | 0
    CountryName: string | ''
    StateMasterId: number | 0
    StateName: string | ''
    DistrictMasterId: number | 0
    DistrictName: string | ''
    CityMasterId: number | 0
    CityName: string | ''

    AvailableMaterialList: string | ''
    AvailableContractList: string | ''

    IsApproval: boolean | false
    IsFinalized: boolean | false

    VendorFinalizationApproval: string | ''
    
    MaterialRequisitionQuotationTermsData: any[] | []
    SubMaterialMasterData: any[] | []
    SpecificationMasterData: any[] | []

    MagicLinkURL: string | ''
    ProjectName: string | ''
    CreatedById: number | 0
    CreatedBy: string | ''
    CreatedDate: string | null
    ModifiedById: number | 0
    ModifiedBy: string | ''
    ModifiedDate: string | null
    LastModifiedBy: string | ''
    LastModifiedDate: string | null

    CancelledChequeURL: string | null
    BankListMasterId: number | 0
    BankName: string | ''
    AccountNumber: string 
    IFSCCode: string | ''
}

export interface AddUpdateVendorRequest {
    VendorId: number | 0
    Uniquekey: string
    CompanyName: string | ''
    CompanyType: string | ''
    VendorType:string | ''
    VendorName: string | ''
    OwnershipType: string
    VendorBusinessType: string
    MobileNumberCountryCode: string | ''
    MobileNumber: string | ''
    EmailId: string | ''
    AadharCardNumber: string | ''

    AadharCardURL: (File | string)[] | null;
    RemoveAadharCardURL: string | ''

    PanCardNumber: string | ''
    PanCardURL: (File | string)[] | null;
    RemovePanCardURL: string | ''

    GSTNumber: string | ''
    GSTCertificateURL: (File | string)[] | null;
    RemoveGSTCertificateURL: string | ''

    Address: string | ''

    CountryMasterId: number | 0
    StateMasterId: number | 0
    DistrictMasterId: number | 0
    CityMasterId: number | 0

    AvailableMaterialList: string | ''
    AvailableContractList: string | ''

    MagicLinkUniquekey: string | null
    ClientRegistrationId: number | 0
    
    CancelledChequeURL: string | null
    RemoveCancelledChequeURL: string | ''
    BankListMasterId: number | 0
    AccountNumber: string 
    IFSCCode: string | ''
}

export interface DeleteVendorRequest {
    VendorId: number
    UniqueKey: string
}

export type VendorListResponse = ApiResponse<VendorData[]>;
export type VendorSaveResponse = ApiResponse<VendorData[]>;
export type VendorDeleteResponse = ApiResponse<number>;