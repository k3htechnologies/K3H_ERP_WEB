import React, { useEffect, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from '../ui/layouts/Layout';
import ErrorFallbackPage from '@/features/errorFallbackPage/pages/ErrorFallbackPage'
import { useNetworkStatus } from '@/core/hooks/useNetworkStatus';
import { SignIn } from '@/features/authentication/pages/signIn';
import Dashboard from '@/features/dashboard/pages/Dashboard';
import { Profile } from '@/features/profile/page/profile';
import { LocalStorageHelper } from '@/core/utils/localStorageHelper';
import EmployeeModuleAccess from '@/features/employeeModuleAccess/pages/EmployeeModuleAccess';
import { DesignationMaster } from '@/features/designationMaster/pages/DesignationMaster';
import { EmployeeMaster } from '@/features/employeeMaster/pages/EmployeeMaster';
import { BranchMaster } from '@/features/branchMaster/pages/BranchMaster';
import BranchAssociationsMaster from '@/features/branchAssociationsMaster/pages/BranchAssociationsMaster';
import AssetMaster from '@/features/assetMaster/pages/AssetMaster';
import AssetMappingMaster from '@/features/assetMappingMaster/pages/AssetMappingMaster';
import DeductionMaster from '@/features/deductionMaster/pages/DeductionMaster';
import HolidayMaster from '@/features/holidayMaster/pages/HolidayMaster';
import HolidayMappingMaster from '@/features/holidayMappingMaster/pages/HolidayMappingMaster';
import LeaveEncashmentMaster from '@/features/leaveEncashmentMaster/pages/LeaveEncashmentMaster';
import LeaveTypeMaster from '@/features/leaveTypeMaster/pages/LeaveTypeMaster';
import ShiftMaster from '@/features/shiftMaster/pages/ShiftMaster';
import ShiftMappingMaster from '@/features/shiftMappingMaster/pages/ShiftMappingMaster';
import WeekOffMasterMaster from '@/features/weekOffMaster/pages/WeekOffMaster';
import WeekOffMappingMaster from '@/features/weekOffMappingMaster/pages/WeekOffMappingMaster';
import Vendor from '@/features/vendor/pages/Vendor';
import TncMaster from '@/features/tnc/pages/TncMaster';
import BankListMaster from '@/features/bankListMaster/pages/BankListMaster';
import AddCompany from '@/features/companyMaster/pages/AddCompany';
import { CountryStateCityDistrictVillage } from '@/core/hooks/useCountryStateCityDistrictVillage';
import ProjectMaster from '@/features/projectMaster/pages/ProjectMaster';
import AddUpdateEmployeeMaster from '@/features/employeeMaster/pages/AddUpdateEmployeeMaster';
import { MaterialMaster } from '@/features/materialMaster/pages/MaterialMaster';
import ViewEmployeeMaster from '@/features/employeeMaster/pages/ViewEmployeeMaster';
import ViewProjectMaster from '@/features/projectMaster/pages/ViewProjectMaster';
import AddUpdateProjectMaster from '@/features/projectMaster/pages/AddUpdateProjectMaster';
import { AddUpdateAssetMaster } from '@/features/assetMaster/pages/AddUpdateAssetMaster';
import ViewAssetMaster from '@/features/assetMaster/pages/ViewAssetMaster';
import { AddUpdateWeekOffMaster } from '@/features/weekOffMaster/pages/AddUpdateWeekOffMaster';
import AddUpdateAssetMappingMaster from '@/features/assetMappingMaster/pages/AddUpdateAssetMappingMaster';
import AddUpdateDeductionMaster from '@/features/deductionMaster/pages/AddUpdateDeductionMaster';
import AddUpdateShiftMaster from '@/features/shiftMaster/pages/AddUpdateShiftMaster';
import ViewAssetMappingMaster from '@/features/assetMappingMaster/pages/ViewAssetMappingMaster';
import ViewShiftMaster from '@/features/shiftMaster/pages/ViewShiftMaster';
import ViewDeductionMaster from '@/features/deductionMaster/pages/ViewDeductionMaster';
import ViewWeekOffMaster from '@/features/weekOffMaster/pages/ViewWeekOffPage';
import SubMaterialMaster from '@/features/subMaterialMaster/pages/SubMaterialMaster';
import { UomMaster } from '@/features/uomMaster/pages/UomMaster';
import ProjectDocumentCategoryMaster from '@/features/projectDocumentCategory/pages/ProjectDocumentCategoryMaster';
import ProjectDocument from '@/features/projectDocument/pages/ProjectDocument';
import ApprovalDocumentCategoryMaster from '@/features/approvalDocumentCategory/pages/ApprovalDocumentCategoryMaster';
import ApprovalDocument from '@/features/approvalDocument/pages/ApprovalDocument';
import ProjectRERADocumentCategoryMaster from '@/features/projectRERADocumentCategory/pages/ProjectRERADocumentCategoryMaster';
import ProjectRERADocument from '@/features/projectRERADocument/pages/ProjectRERADocument';
import ViewCompanyMaster from '@/features/companyMaster/pages/ViewCompanyMaster';
import Inventory from '@/features/inventory/pages/Inventory';
import InventorySpecification from '@/features/inventory/pages/InventorySpecification';
import { OutDoor } from '@/features/outdoor/pages/OutDoor';
import { ViewVendor } from '@/features/vendor/pages/ViewVendor';
import SiteProgress from '@/features/siteProgress/pages/SiteProgress';
import SiteProgressSubConstruction from '@/features/siteProgress/pages/SiteProgressSubConstruction';
import SiteProgressWingConstruction from '@/features/siteProgress/pages/SiteProgressWingConstruction';
import SiteProgressFloorConstruction from '@/features/siteProgress/pages/SiteProgressFloorConstruction';
import SiteProgressFlatConstruction from '@/features/siteProgress/pages/SiteProgressFlatConstruction';
import SiteProgressConstructionActivity from '@/features/siteProgress/pages/SiteProgressConstructionActivity';
import SiteProgressConstructionSubActivity from '@/features/siteProgress/pages/SiteProgressConstructionSubActivity';
import { Building } from '@/features/building/pages/Building';
import ViewBuilding from '@/features/building/pages/ViewBuilding';
import AddUpdateBuilding from '@/features/building/pages/AddUpdateBuilding';
import Tenant from '@/features/tenant/pages/Tenant';
import AddUpdateTenant from '@/features/tenant/pages/AddUpdateTenant';
import ViewTenant from '@/features/tenant/pages/ViewTenant';
import { AddUpdateVendor } from '@/features/vendor/pages/AddUpdateVendor';
import { ChannelPartner } from '@/features/ChannelPartner/pages/ChannelPartner';
import { AddUpdateChannelPartner } from '@/features/ChannelPartner/pages/AddUpdateChannelPartner';
import { ChannelPartnerSourcing } from '@/features/ChannelPartnerSourcing/pages/ChannelPartnerSourcing';

import ViewChannelPartnerSourcing from '@/features/ChannelPartnerSourcing/pages/ViewChannelPartnerSourcing';
import BuildingDescription from '@/features/building/pages/BuildingDescription';
import BuildingDocument from '@/features/building/pages/BuildingDocument';
import { BuildingListStateProvider } from '@/features/building/context/BuildingListStateContext';
import { OutDoorListStateProvider } from '@/features/outdoor/context/OutDoorListStateContext';
import { LeaveListStateProvider } from '@/features/leave/context/LeaveListStateContext';
import { TenantListStateProvider } from '@/features/tenant/context/TenantListStateContext';
import { EmployeeListStateProvider } from '@/features/employeeMaster/context/EmployeeListStateContext';
import { CompanyListStateProvider } from '@/features/companyMaster/context/CompanyListStateContext';
import { VendorListStateProvider } from '@/features/vendor/context/VendorListStateContext';
import { ChannelPartnerListStateProvider } from '@/features/ChannelPartner/context/ChannelPartnerListStateContext';
import { ChannelPartnerSourcingListStateProvider } from '@/features/ChannelPartnerSourcing/context/ChannelPartnerSourcingListStateContext';
import { ProjectMasterListStateProvider } from '@/features/projectMaster/context/ProjectMasterListStateContext';
import { AssetMasterListStateProvider } from '@/features/assetMaster/context/AssetMasterListStateContext';
import { AssetMappingMasterListStateProvider } from '@/features/assetMappingMaster/context/AssetMappingMasterListStateContext';
import { DeductionMasterListStateProvider } from '@/features/deductionMaster/context/DeductionMasterListStateContext';
import { ShiftMasterListStateProvider } from '@/features/shiftMaster/context/ShiftMasterListStateContext';
import { WeekOffMasterListStateProvider } from '@/features/weekOffMaster/context/WeekOffMasterListStateContext';
import TenantDocument from '@/features/tenant/pages/TenantDocument';
import ProposedOffer from '@/features/proposedOffer/pages/ProposedOffer';
import Company from '@/features/projectMaster/pages/Company';
import Bank from '@/features/projectMaster/pages/Bank';
import Employee from '@/features/projectMaster/pages/Employee';
import EmployeeDocument from '@/features/employeeMaster/pages/EmployeeDocument';
import Rent from '@/features/rent/pages/Rent';
import AttendanceCalendar from '@/features/attendanceCalendar/pages/AttendanceCalendar';
import CompOff from '@/features/compOff/pages/compoff';
import LeaveCreditConfiguration from '@/features/leaveCreditConfiguration/pages/LeaveCreditConfiguration';
import AddUpdateLeaveCreditConfiguration from '@/features/leaveCreditConfiguration/pages/AddUpdateLeaveCreditConfiguration';
import ViewLeaveCreditConfiguration from '@/features/leaveCreditConfiguration/pages/ViewLeaveCreditConfiguration';
import { LeaveCreditConfigurationListStateProvider } from '@/features/leaveCreditConfiguration/context/LeaveCreditConfigurationListStateContext';
import { AddUpdateOutDoorPage } from '@/features/outdoor/pages/AddUpdateOutDoor';
import Leave from '@/features/leave/pages/Leave';
import AddUpdateLeave from '@/features/leave/pages/AddUpdateLeave';
import ViewLeave from '@/features/leave/pages/ViewLeave';
import ViewEnquiry from '@/features/enquiry/pages/ViewEnquiry';
import Enquiry from '@/features/enquiry/pages/Enquiry';
import AddUpdateEnquiry from '@/features/enquiry/pages/AddUpdateEnquiry';
import { EnquiryListStateProvider } from '@/features/enquiry/context/EnquiryListStateContext';
import EarningMaster from '@/features/earningMaster/pages/EarningMaster';
import ProposedPlan from '@/features/proposedOffer/pages/ProposedPlan';
import EmployeeResignation from '@/features/resignation/pages/EmployeeResignation';
import PayrollReport from '@/features/payrollReport/pages/PayrollReport';
import DepartmentMaster from '@/features/departmentMaster/pages/DepartmentMaster';
import Parking from '@/features/parking/pages/Parking';
import RedevelopmentDashboard from '@/features/redevelopmentDashboard/pages/RedevelopmentDashboard';
import InventoryDashboard from '@/features/inventoryDashboard/pages/InventoryDashboard';
import { LitigationListStateProvider } from '@/features/litigation/context/LitigationListStateContext';
import Litigation from '@/features/litigation/pages/Litigation';
import AddUpdateLitigation from '@/features/litigation/pages/AddUpdateLitigation';
import ViewLitigation from '@/features/litigation/pages/ViewLitigation';
import LitigationDocument from '@/features/litigation/pages/LitigationDocument';
import { ApprovedBankListStateProvider } from '@/features/approvedBank/context/ApprovedBankListStateContext';
import ApprovedBankFolder from '@/features/approvedBank/pages/ApprovedBankFolder';
import ApprovedBankFile from '@/features/approvedBank/pages/ApprovedBankFile';
import { MarketingContentListStateProvider } from '@/features/marketingContent/context/MarketingContentListStateContext';
import MarketingContentFolder from '@/features/marketingContent/pages/MarketingContentFolder';
import MarketingContent from '@/features/marketingContent/pages/MarketingContent';
import AddUpdatePayTrackRent from '@/features/payTrackRent/pages/AddUpdatePayTrackRent';
import ViewPayTrackRent from '@/features/payTrackRent/pages/ViewPayTrackRent';
import { RentListStateProvider } from '@/features/rent/context/RentListStateContext';
import { BookingListStateProvider } from '@/features/booking/context/BookingListStateContext';
import Booking from '@/features/booking/pages/Booking';
import AddUpdateBooking from '@/features/booking/pages/AddUpdateBooking';
import ViewBooking from '@/features/booking/pages/ViewBooking';
import CallTracker from '@/features/callTracker/pages/CallTracker';
import OtherCharges from '@/features/otherCharges/pages/OtherCharges';
import SettingsDashboard from '@/features/settingsDashboard/pages/SettingsDashboard';
import PayrollDashboard from '@/features/payrollDashboard/pages/PayrollDashboard';
import SalesDashboard from '@/features/salesDashboard/pages/SalesDashboard';
import EnquiryReport from '@/features/enquiryReport/pages/EnquiryReport';
import CPEnquiryReport from '@/features/cpEnquiryReport/pages/CPEnquiryReport';
import PaymentScheduleMaster from '@/features/paymentScheduleMaster/pages/PaymentScheduleMaster';
import Target from '@/features/target/pages/Target';
import IncentiveReport from '@/features/incentiveReport/pages/IncentiveReport';
import { IncentiveReportListStateProvider } from '@/features/incentiveReport/context/IncentiveReportListStateContext';
import PaymentScheduleSchemeMaster from '@/features/paymentScheduleSchemeMaster/pages/PaymentScheduleSchemeMaster';
import LitigationDashboard from '@/features/litigationDashboard/pages/litigationDashboard';
import ClassificationParameter from '@/features/classificationParameter/pages/ClassificationParameter';
import Approval from '@/features/projectMaster/pages/Approval';
import PerformanceReport from '@/features/performanceReport/pages/PerformanceReport';
import ChannelPartnerDashboard from '@/features/channelPartnerDashboard/pages/ChannelPartnerDashboard';
import Brokerage from '@/features/brokerage/pages/Brokerage';
import ViewBrokerageInvoice from '@/features/brokerage/pages/ViewBrokerageInvoice';
import AddUpdateBrokerageInvoice from '@/features/brokerage/pages/AddBrokerageInvoice';
import AddUpdatePaidBrokerageBooking from '@/features/brokerage/pages/AddBrokeragePayment';
import PrivacyPolicy from '@/features/privacyPolicy/pages/PrivacyPolicy';
import Terms from '@/features/terms/pages/TermsAndCondition';
import CompanyPolicy from '@/features/companyPolicy/pages/companyPolicy';
import PayTrack from '@/features/crmPayTrack/pages/PayTrack';
import ViewPayTrack from '@/features/crmPayTrack/pages/ViewPayTrack';
import { PayTrackBookingListStateProvider } from '@/features/crmPayTrack/context/PayTrackBookingListStateContext';
import { InwardOutwardListStateProvider } from '@/features/inwardOutward/context/InwardOutwardListStateContext';
import InwardOutward from '@/features/inwardOutward/pages/InwardOutward';
import AddUpdateInwardOutward from '@/features/inwardOutward/pages/AddUpdateInwardOutward';
import ViewInwardOutward from '@/features/inwardOutward/pages/ViewInwardOutward';
import { BookingBrokerageListStateProvider } from '@/features/brokerage/context/BookingBrokerageListStateContext';
import { ChannelPartnerUniverseListStateProvider } from '@/features/channelPartnerUniverse/context/ChannelPartnerUniverseListStateContext';
import ChannelPartnerUniverse from '@/features/channelPartnerUniverse/pages/ChannelPartnerUniverse';
import ViewChannelPartnerUniverse from '@/features/channelPartnerUniverse/pages/ViewChannelPartnerUniverse';
import CrmDashboard from '@/features/crmDashboard/pages/CrmDashboard';
import InventoryParkingOverallReport from '@/features/inventoryParkingOverallReport/pages/InventoryParkingOverallReport';
import AchievementReport from '@/features/achievement/pages/AchievementReport';
import { PayTrackReportListStateProvider } from '@/features/crmPayTrackReport/context/PayTrackReportListStateContext';
import PayTrackReport from '@/features/crmPayTrackReport/pages/PayTrackReport';
import AddRefundDetails from '@/features/crmPayTrack/pages/AddRefundDetails';
import Ticket from '@/features/ticket/pages/Ticket';
import ViewTicket from '@/features/ticket/pages/ViewTicket';
import { TicketListStateProvider } from '@/features/ticket/context/TicketListStateContext';
import ViewAssignTicket from '@/features/ticket/pages/ViewAssignTicket';
import ChannelPartnerCategory from '@/features/channelPartnerCategory/pages/ChannelPartnerCategory';
import CollectionReport from '@/features/collectionReport/pages/CollectionReport';
import IbmObmReport from '@/features/ibmObmReport/pages/IbmObmReport';
import DailyCollectionReport from '@/features/dailyCollectionReport/pages/DailyCollectionReport';
import Budget from '@/features/budget/pages/Budget';
import SummaryMIS from '@/features/summaryMIS/SummaryMIS';
import SpecificationMaster from '@/features/specificationMaster/pages/SpecificationMaster';
import ViewChannelPartner from '@/features/ChannelPartner/pages/ViewChannelPartner';
import ChannelPartnerSalesMetrics from '@/features/ChannelPartner/pages/ChannelPartnerSalesMetrics';
import AopAchievementReport from '@/features/aopAchievement/pages/AopAchievementReport';
import OTPLogs from '@/features/oTPLogs/pages/OTPLogs';
import CompanyBank from '@/features/companyMaster/pages/CompanyBank';
import { TermSheetListStateProvider } from '@/features/termSheet/context/TermSheetListStateContext';
import TermSheet from '@/features/termSheet/pages/TermSheet';
import { TermSheetDocument } from '@/features/termSheet/pages/TermSheetDocument';
import ViewTermSheet from '@/features/termSheet/pages/ViewTermSheet';
import CompareTermSheet from '@/features/termSheet/pages/CompareTermSheet';
import { TaxTrackerListStateProvider } from '@/features/taxTracker/context/TaxTrackerListStateContext';
import TaxTracker from '@/features/taxTracker/pages/TaxTracker';
import AddUpdateTaxTracker from '@/features/taxTracker/pages/AddUpdateTaxTracker';
import { ViewTaxTracker } from '@/features/taxTracker/pages/ViewTaxTracker';
import NoticeSectionMaster from '@/features/noticeSectionMaster/pages/NoticeSectionMaster';
import AddUpdateTermSheet from '@/features/termSheet/pages/AddUpdateTermSheet';
import TermSheetReport from '@/features/termSheetReport/pages/TermSheetReport';
import TestDocumentCategoryMaster from '@/features/testDocumentCategory/pages/TestDocumentCategoryMaster';
import TestDocument from '@/features/testDocument/pages/TestDocument';
import DrawingDocumentCategoryMaster from '@/features/drawingDocumentCategory/pages/DrawingDocumentCategoryMaster';
import DrawingDocument from '@/features/drawingDocument/pages/DrawingDocument';
import ProjectDrawing from '@/features/inventory/pages/ProjectDrawing';
import { GatePass } from '@/features/gatePass/pages/GatePass';
import { ProjectLandListStateProvider } from '@/features/projectLead/context/ProjectLandListStateContext';
import { ProjectRedevelopmentListStateProvider } from '@/features/projectLead/context/ProjectRedevelopmentListStateContext';
import AddUpdateProjectLand from '@/features/projectLead/components/AddUpdateProjectLand';
import AddUpdateProjectRedevelopment from '@/features/projectLead/components/AddUpdateProjectRedevelopment';
import { ViewProjectLand } from '@/features/projectLead/components/ViewProjectLand';
import ViewProjectRedevelopment from '@/features/projectLead/components/ViewProjectRedevelopment';
import ViewProjectLead from '@/features/projectLead/pages/ViewProjectLead';
import { JobRoleMasterListStateProvider } from '@/features/hireSpace/JobRoleMaster/context/JobRoleMasterListStateContext';
import JobRoleMaster from '@/features/hireSpace/JobRoleMaster/pages/JobRoleMaster';
import AddUpdateJobRoleMaster from '@/features/hireSpace/JobRoleMaster/pages/AddUpdateJobRoleMaster';
import { JobOpeningListStateProvider } from '@/features/hireSpace/jobOpening/context/JobOpeningListStateContext';
import JobOpening from '@/features/hireSpace/jobOpening/pages/JobOpening';
import AddUpdateJobOpening from '@/features/hireSpace/jobOpening/pages/AddUpdateJobOpening';
import JobApplicationDetails from '@/features/hireSpace/jobOpening/pages/JobApplicationDetails';
import { MaterialRequisitionListStateProvider } from '@/features/materialRequisition/context/MaterialRequisitionListStateContext';
import MaterialRequisition from '@/features/materialRequisition/pages/MaterialRequisition';
import { AddUpdateMaterialRequisition } from '@/features/materialRequisition/pages/AddUpdateMaterialRequisition';
import ViewMaterialRequisition from '@/features/materialRequisition/pages/ViewMaterialRequisition';
import AddUpdateGRN from '@/features/materialRequisition/components/GRN/AddUpdateGRN';
import InvoicePayment from '@/features/materialRequisition/components/invoice/InvoicePayment';

import MakePayment from '@/features/materialRequisition/components/invoice/MakePayment';
import HireSpaceDashboard from '@/features/hireSpaceDashboard/pages/HireSpaceDashboard';
import ViewMaterialRequisitionReport from '@/features/materialRequisitionReport/pages/ViewMaterialRequisitionReport';
import PurchaseMasterReport from '@/features/purchaseMasterReport/pages/PurchaseMasterReport';
import { StockManagementListStateProvider } from '@/features/stockManagement/context/StockManagementListStateContext';
import StockManagement from '@/features/stockManagement/pages/StockManagement';
import ViewStockManagement from '@/features/stockManagement/pages/ViewStockManagement';
import { ErpRoadmap } from '@/features/erpRoadmap/pages/ErpRoadmap';
import TenantBooking from '@/features/tenantBooking/pages/TenantBooking';
import { TenantBookingListStateProvider } from '@/features/tenantBooking/context/TenantBookingListStateContext';
import { AddUpdateTenantBooking } from '@/features/tenantBooking/pages/AddUpdateTenantBooking';
import ViewTenantBooking from '@/features/tenantBooking/pages/ViewTenantBooking';
import VisitorManagementDashboard from '@/features/visitorManagementDashboard/pages/VisitorManagementDashboard';
import BaselineCostPlanDocument from '@/features/baselineCostPlanDocument/pages/BaselineCostPlanDocument';
import ConstructionAreaDetails from '@/features/constructionArea/pages/ConstructionAreaDetails';
import ViewDashboardApprovals from '@/features/dashboard/pages/ViewDashboardApprovals';
import EmployeeLetter from '@/features/employeeMaster/pages/EmployeeLetter';
import { CostToCompanyListStateProvider } from '@/features/costToCompany/context/CostToCompanyListStateContext';
import CostToCompany from '@/features/costToCompany/pages/CostToCompany';
import AddUpdateCostToCompany from '@/features/costToCompany/pages/AddUpdateCostToCompany';
import ViewCostToCompany from '@/features/costToCompany/pages/ViewCostToCompany';
import CrmMilestoneView from '@/features/crmDashboard/pages/CrmMilestoneView';
import CrmCollectionSummaryView from '@/features/crmDashboard/pages/CrmCollectionSummaryView';
import CompanyDocument from '@/features/companyMaster/pages/CompanyDocument';
import ViewCompanyMasterWithBank from '@/features/companyMaster/pages/ViewCompanyMasterWithBank';
import { DarAllocation } from '@/features/darAllocation/pages/DarAllocation';
import ClientLoanReport from '@/features/clientLoanReport/pages/ClientLoanReport';
import VendorManagementDashboard from '@/features/vendorManagementDashboard/pages/VendorManagementDashboard';
import { ProcessSalaryListStateProvider } from '@/features/processSalary/context/ProcessSalaryListStateContext';
import ProcessSalary from '@/features/processSalary/pages/ProcessSalary';
import ViewProcessSalaryDetails from '@/features/processSalary/pages/ViewProcessSalaryDetails';
import AddUpdateInvoice from '@/features/materialRequisition/components/invoice/AddUpdateInvoice';
import VerifyAssetMaster from '@/features/assetMaster/pages/VerifyAssetMaster';
import MaterialRequisitionStagesSummary from '@/features/materialRequisition/pages/MaterialRequisitionStagesSummary';
import { PreSaleEnquiryListStateProvider } from '@/features/preSaleEnquiry/context/PreSaleEnquiryListStateContext';
import PreSaleEnquiry from '@/features/preSaleEnquiry/pages/PreSaleEnquiry';
import ViewPreSaleEnquiry from '@/features/preSaleEnquiry/pages/ViewPreSaleEnquiry';
import AddUpdatePreSaleEnquiry from '@/features/preSaleEnquiry/pages/AddUpdatePreSaleEnquiry';
import { ModuleApprovalReportListStateProvider } from '@/features/moduleApprovalReport/context/ModuleApprovalReportListStateContext';
import ModuleApprovalReport from '@/features/moduleApprovalReport/pages/ModuleApprovalReport';
import ViewModuleApprovalReport from '@/features/moduleApprovalReport/pages/ViewModuleApprovalReport';
import { InterviewerListStateProvider } from '@/features/hireSpace/interviewer/context/InterviewerListStateContext';
import CandidateEvaluation from '@/features/hireSpace/interviewer/pages/CandidateEvaluation';
import Interviewer from '@/features/hireSpace/interviewer/pages/Interviewer';
import AgreementPlan from '@/features/agreementPlan/pages/AgreementPlan';
import RentTracking from '@/features/rentTracking/pages/RentTracking';
import { RentTrackingListStateProvider } from '@/features/rentTracking/context/RentTrackingListStateContext';
import AddUpdateRentTracking from '@/features/rentTracking/pages/AddUpdateRentTracking';

// Loading component for Suspense fallback
const LoadingSpinner = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
      <p className="mt-4 text-gray-600">Loading...</p>
    </div>
  </div>
)

function ProtectedRoute({ children }: { children: React.ReactNode }) {

  const token = LocalStorageHelper.getStoredTokenData();

  if (!token) {

    LocalStorageHelper.clearLocalStorageData();

    return <Navigate to="/sign-in" replace />
  }

  return <>{children}</>
}

function App() {

  useNetworkStatus();

  useEffect(() => {
    const token = LocalStorageHelper.getStoredTokenData()
    if (!token) {

    }
  }, [])


  return (
    <CountryStateCityDistrictVillage>
      <Suspense fallback={<LoadingSpinner />}>

        <Routes>
          {/* Public Routes */}

          <Route path="sign-in" element={<SignIn />} />
          <Route path="error" element={<ErrorFallbackPage />} />
          <Route path="/" element={<ProtectedRoute> <Layout /></ProtectedRoute>}>

            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="dashboard/view" element={<ViewDashboardApprovals />} />
            <Route path="erpRoadmap" element={<ErpRoadmap />} />

            {/* SETTING -> COMPANY SETUP */}
            <Route path="settingDashboard" element={<SettingsDashboard />} />

            <Route path="departmentMaster" element={<DepartmentMaster />} />

            <Route path="designationMaster" element={<DesignationMaster />} />
            <Route path="designationMaster/employeeModuleAccess/:designationMasterId" element={<EmployeeModuleAccess />} />

            <Route path="employeeMaster" element={<EmployeeListStateProvider><EmployeeMaster /></EmployeeListStateProvider>} />
            <Route path="employeeMaster/view" element={<EmployeeListStateProvider><ViewEmployeeMaster /></EmployeeListStateProvider>} />
            <Route path="employeeMaster/add/:employeeId?" element={<EmployeeListStateProvider><AddUpdateEmployeeMaster /></EmployeeListStateProvider>} />
            <Route path="employeeMaster/document" element={<EmployeeListStateProvider><EmployeeDocument /></EmployeeListStateProvider>} />
            <Route path="employeeMaster/letter" element={<EmployeeListStateProvider><EmployeeLetter /></EmployeeListStateProvider>} />

            <Route path="companyMaster" element={<CompanyListStateProvider><ViewCompanyMasterWithBank /></CompanyListStateProvider>} />
            <Route path="companyMaster/view" element={<CompanyListStateProvider><ViewCompanyMaster /></CompanyListStateProvider>} />
            <Route path="companyMaster/add/:companyId?" element={<CompanyListStateProvider><AddCompany /></CompanyListStateProvider>} />
            <Route path='companyMaster/bank' element={<CompanyListStateProvider><CompanyBank /></CompanyListStateProvider>} />

            <Route path='companyMaster/document' element={<CompanyListStateProvider><CompanyDocument /></CompanyListStateProvider>} />

            <Route path="tnc" element={<TncMaster />} />

            <Route path="bankListMaster" element={<BankListMaster />} />

            {/* SETTING -> COMPANY SETUP -> PROCUREMENT MASTER */}

            <Route path="materialMaster" element={<MaterialMaster />} />
            <Route path="subMaterialMaster" element={<SubMaterialMaster />} />
            <Route path="uomMaster" element={<UomMaster />} />



            {/* SETTING -> COMPANY SETUP -> PROJECT */}
            <Route path="projectMaster" element={<ProjectMasterListStateProvider><ProjectMaster /></ProjectMasterListStateProvider>} />
            <Route path="projectMaster/view" element={<ProjectMasterListStateProvider><ViewProjectMaster /></ProjectMasterListStateProvider>} />
            <Route path="projectMaster/add/:projectId?" element={<ProjectMasterListStateProvider><AddUpdateProjectMaster /></ProjectMasterListStateProvider>} />
            <Route path="projectMaster/employee" element={<ProjectMasterListStateProvider><Employee /></ProjectMasterListStateProvider>} />
            <Route path="projectMaster/bank" element={<ProjectMasterListStateProvider><Bank /></ProjectMasterListStateProvider>} />
            <Route path="projectMaster/Company" element={<ProjectMasterListStateProvider><Company /></ProjectMasterListStateProvider>} />
            <Route path="projectMaster/Approval" element={<ProjectMasterListStateProvider><Approval /></ProjectMasterListStateProvider>} />

            {/* SETTING -> COMPANY SETUP -> VENDOR */}
            <Route path="vendor" element={<VendorListStateProvider><Vendor /></VendorListStateProvider>} />
            <Route path="vendor/view" element={<VendorListStateProvider><ViewVendor /></VendorListStateProvider>} />
            <Route path="vendor/add/:vendorId?" element={<VendorListStateProvider><AddUpdateVendor /></VendorListStateProvider>} />
            <Route path="vendorManagementDashboard" element={<VendorManagementDashboard />} />

            {/* SETTING -> COMPANY SETUP -> PAYROLL MASTER */}
            <Route path="branchMaster" element={<BranchMaster />} />

            <Route path="branchAssociationsMaster" element={<BranchAssociationsMaster />} />

            <Route path="assetMaster" element={<AssetMasterListStateProvider><AssetMaster /></AssetMasterListStateProvider>} />
            <Route path="assetMaster/view" element={<AssetMasterListStateProvider><ViewAssetMaster /></AssetMasterListStateProvider>} />
            <Route path="assetMaster/add/:AssetMasterId?" element={<AssetMasterListStateProvider><AddUpdateAssetMaster /></AssetMasterListStateProvider>} />

            <Route path="assetMappingMaster" element={<AssetMappingMasterListStateProvider><AssetMappingMaster /></AssetMappingMasterListStateProvider>} />
            <Route path="assetMappingMaster/view" element={<AssetMappingMasterListStateProvider><ViewAssetMappingMaster /></AssetMappingMasterListStateProvider>} />
            <Route path="assetMappingMaster/add/:AssetMasterMappingId?" element={<AssetMappingMasterListStateProvider><AddUpdateAssetMappingMaster /></AssetMappingMasterListStateProvider>} />

            <Route path="deductionMaster" element={<DeductionMasterListStateProvider><DeductionMaster /></DeductionMasterListStateProvider>} />
            <Route path="deductionMaster/view" element={<DeductionMasterListStateProvider><ViewDeductionMaster /></DeductionMasterListStateProvider>} />
            <Route path="deductionMaster/add/:DeductionMasterId?" element={<DeductionMasterListStateProvider><AddUpdateDeductionMaster /></DeductionMasterListStateProvider>} />

            <Route path="earningMaster" element={<EarningMaster />} />

            <Route path="holidayMaster" element={<HolidayMaster />} />

            <Route path="holidayMappingMaster" element={<HolidayMappingMaster />} />

            <Route path="leaveEncashmentMaster" element={<LeaveEncashmentMaster />} />

            <Route path="leaveTypeMaster" element={<LeaveTypeMaster />} />

            <Route path="shiftMaster" element={<ShiftMasterListStateProvider><ShiftMaster /></ShiftMasterListStateProvider>} />
            <Route path="shiftMaster/view" element={<ShiftMasterListStateProvider><ViewShiftMaster /></ShiftMasterListStateProvider>} />
            <Route path="shiftMaster/add/:ShiftManagementMasterId?" element={<ShiftMasterListStateProvider><AddUpdateShiftMaster /></ShiftMasterListStateProvider>} />

            <Route path="shiftMappingMaster" element={<ShiftMappingMaster />} />

            <Route path="weekOffMaster" element={<WeekOffMasterListStateProvider><WeekOffMasterMaster /></WeekOffMasterListStateProvider>} />

            <Route path="weekOffMaster/view" element={<WeekOffMasterListStateProvider><ViewWeekOffMaster /></WeekOffMasterListStateProvider>} />
            <Route path="weekOffMaster/add/:WeekOffMasterId?" element={<WeekOffMasterListStateProvider><AddUpdateWeekOffMaster /></WeekOffMasterListStateProvider>} />
            <Route path="weekOffMappingMaster" element={<WeekOffMappingMaster />} />

            {/* PAYROLL */}

            <Route path="payrollDashboard" element={<PayrollDashboard />} />
            <Route path="compOff" element={<CompOff />} />

            <Route path="outdoor/add/:outdoorId?" element={<OutDoorListStateProvider><AddUpdateOutDoorPage /></OutDoorListStateProvider>} />
            <Route path="outdoor" element={<OutDoorListStateProvider><OutDoor /></OutDoorListStateProvider>} />

            <Route path="leaveCreditConfiguration" element={<LeaveCreditConfigurationListStateProvider><LeaveCreditConfiguration /></LeaveCreditConfigurationListStateProvider>} />
            <Route path="leaveCreditConfiguration/add/:id?" element={<LeaveCreditConfigurationListStateProvider><AddUpdateLeaveCreditConfiguration /></LeaveCreditConfigurationListStateProvider>} />
            <Route path="leaveCreditConfiguration/view/:id?" element={<LeaveCreditConfigurationListStateProvider><ViewLeaveCreditConfiguration /></LeaveCreditConfigurationListStateProvider>} />

            <Route path="leave" element={<LeaveListStateProvider><Leave /></LeaveListStateProvider>} />
            <Route path="leave/add/:id?" element={<LeaveListStateProvider><AddUpdateLeave /></LeaveListStateProvider>} />
            <Route path="leave/view/:id?" element={<LeaveListStateProvider><ViewLeave /></LeaveListStateProvider>} />

            <Route path="resignation" element={<EmployeeResignation />} />
            <Route path="payrollReport" element={<PayrollReport />} />

            <Route path="attendance" element={<AttendanceCalendar />} />

            <Route path='costToCompany' element={<CostToCompanyListStateProvider><CostToCompany /></CostToCompanyListStateProvider>} />
            <Route path='costToCompany/add/:CostToCompanyId?' element={<CostToCompanyListStateProvider><AddUpdateCostToCompany /></CostToCompanyListStateProvider>} />
            <Route path='costToCompany/view' element={<CostToCompanyListStateProvider><ViewCostToCompany /></CostToCompanyListStateProvider>} />

            <Route path='processSalary' element={<ProcessSalaryListStateProvider><ProcessSalary /></ProcessSalaryListStateProvider>} />
            <Route path='processSalary/view' element={<ProcessSalaryListStateProvider><ViewProcessSalaryDetails /></ProcessSalaryListStateProvider>} />


            {/* INVENTORY */}
            <Route path="inventoryDashboard" element={<InventoryDashboard />} />

            <Route path="inventory" element={<BookingListStateProvider> <TenantBookingListStateProvider>   <Inventory /> </TenantBookingListStateProvider> </BookingListStateProvider>} />
            <Route path="inventory" element={<BookingListStateProvider><Inventory></Inventory></BookingListStateProvider>} />
            <Route path="inventory/inventorySpecification" element={<InventorySpecification></InventorySpecification>}></Route>
            <Route path="inventory/projectDrawing" element={<ProjectDrawing></ProjectDrawing>}></Route>

            <Route path="parking" element={<BookingListStateProvider> <TenantBookingListStateProvider><Parking></Parking></TenantBookingListStateProvider></BookingListStateProvider>} />

            <Route path="inventoryParkingOverallReport" element={<InventoryParkingOverallReport />} />

            {/* DOCUMENT */}
            <Route path="category" element={<ProjectDocumentCategoryMaster />} />
            <Route path="document" element={<ProjectDocument />} />
            <Route path="approvalCategory" element={<ApprovalDocumentCategoryMaster />} />
            <Route path="approvalDocument" element={<ApprovalDocument />} />
            <Route path="reraCategory" element={<ProjectRERADocumentCategoryMaster />} />
            <Route path="rera" element={<ProjectRERADocument />} />
            <Route path="testCategory" element={<TestDocumentCategoryMaster />} />
            <Route path="testDocument" element={<TestDocument />} />
            <Route path="drawingCategory" element={<DrawingDocumentCategoryMaster />} />
            <Route path="drawing" element={<DrawingDocument />} />

            {/* PROFILE */}
            <Route path="profile" element={<EmployeeListStateProvider><Profile /></EmployeeListStateProvider>} />

            {/* COMMAN */}
            <Route path="inwardOutward" element={<InwardOutwardListStateProvider><InwardOutward /></InwardOutwardListStateProvider>} />
            <Route path='inwardOutward/add/:InwardOutwardId?' element={<InwardOutwardListStateProvider><AddUpdateInwardOutward /></InwardOutwardListStateProvider>} />
            <Route path='inwardOutward/view' element={<InwardOutwardListStateProvider><ViewInwardOutward /></InwardOutwardListStateProvider>} />

            <Route path='ticket' element={<TicketListStateProvider><Ticket /></TicketListStateProvider>} />
            <Route path='ticket/view' element={<TicketListStateProvider><ViewTicket /></TicketListStateProvider>} />
            <Route path='ticket/assignTicketView' element={<TicketListStateProvider><ViewAssignTicket /></TicketListStateProvider>} />


            {/* Account Dashbaord */}
            {/* <Route path="accountDashboard" element={<AccountDashboard />} /> */}

            {/* TAX TRACKER */}
            <Route path='taxTracker' element={<TaxTrackerListStateProvider><TaxTracker /></TaxTrackerListStateProvider>} />
            <Route path='taxTracker/add/:TaxTrackerId?' element={<TaxTrackerListStateProvider><AddUpdateTaxTracker /></TaxTrackerListStateProvider>} />
            <Route path='taxTracker/view' element={<TaxTrackerListStateProvider><ViewTaxTracker /></TaxTrackerListStateProvider>} />


            <Route path='otplogs' element={<OTPLogs />} />

            {/* SALES */}
            <Route path="saleDashboard" element={<SalesDashboard />} />

            <Route path="channelPartnerDashboard" element={<ChannelPartnerDashboard />} />

            <Route path="channelPartner" element={<ChannelPartnerListStateProvider><ChannelPartner /></ChannelPartnerListStateProvider>} />
            <Route path="channelPartner/view" element={<ChannelPartnerListStateProvider><ViewChannelPartner /></ChannelPartnerListStateProvider>} />
            <Route path="channelPartner/add/:ChannelPartnerId?" element={<ChannelPartnerListStateProvider><AddUpdateChannelPartner /></ChannelPartnerListStateProvider>} />
            <Route path="channelPartner/salesMetrics" element={<ChannelPartnerListStateProvider><ChannelPartnerSalesMetrics /></ChannelPartnerListStateProvider>} />
            <Route path="darallocation" element={<DarAllocation />} />

            <Route path="cpUniverse" element={<ChannelPartnerUniverseListStateProvider><ChannelPartnerUniverse /></ChannelPartnerUniverseListStateProvider>} />
            <Route path="cpUniverse/view" element={<ChannelPartnerUniverseListStateProvider><ViewChannelPartnerUniverse /></ChannelPartnerUniverseListStateProvider>} />

            <Route path="sourcing" element={<ChannelPartnerSourcingListStateProvider><ChannelPartnerSourcing /></ChannelPartnerSourcingListStateProvider>} />
            <Route path="sourcing/view" element={<ChannelPartnerSourcingListStateProvider><ViewChannelPartnerSourcing /></ChannelPartnerSourcingListStateProvider>} />

            <Route path="enquiry" element={<EnquiryListStateProvider><Enquiry /></EnquiryListStateProvider>} />
            <Route path="enquiry/view/:EnquiryId?" element={<EnquiryListStateProvider><ViewEnquiry /></EnquiryListStateProvider>} />
            <Route path="enquiry/add/:EnquiryId?" element={<EnquiryListStateProvider><AddUpdateEnquiry /></EnquiryListStateProvider>} />

            <Route path="callTracker" element={<CallTracker />} />

            <Route path="otherCharges" element={<OtherCharges />} />

            <Route path="paymentSchedules" element={<PaymentScheduleMaster />} />
            <Route path="paymentScheduleScheme" element={<PaymentScheduleSchemeMaster />} />

            <Route path="target" element={<Target />} />
            <Route path="classificationParameter" element={<ClassificationParameter />} />

            <Route path="booking" element={<BookingListStateProvider><Booking /></BookingListStateProvider>} />
            <Route path="booking/view" element={<BookingListStateProvider><ViewBooking /></BookingListStateProvider>} />
            <Route path="booking/add" element={<BookingListStateProvider><AddUpdateBooking /></BookingListStateProvider>} />

            <Route path="enquiryReport" element={<EnquiryReport />} />
            <Route path="cpEnquiryReport" element={<CPEnquiryReport />} />
            <Route path="ibmObmReport" element={<IbmObmReport />} />
            <Route path="incentiveReport" element={<IncentiveReportListStateProvider><IncentiveReport /></IncentiveReportListStateProvider>} />

            <Route path="performance" element={<PerformanceReport />} />
            <Route path="achievement" element={<AchievementReport />} />
            <Route path="aopAchievement" element={<AopAchievementReport />} />

            <Route path='channelPartnerCategory' element={<ChannelPartnerCategory />} />

            <Route path="darAllocation" element={<DarAllocation />} />
            {/* REDEVELOPMENT */}

            <Route path="redevelopmentDashboard" element={<RedevelopmentDashboard />} />

            <Route path="building" element={<BuildingListStateProvider><Building /></BuildingListStateProvider>} />
            <Route path="building/view" element={<BuildingListStateProvider><ViewBuilding /></BuildingListStateProvider>} />
            <Route path="building/add/:buildingId?" element={<BuildingListStateProvider><AddUpdateBuilding /></BuildingListStateProvider>} />
            <Route path="building/description" element={<BuildingListStateProvider><BuildingDescription /></BuildingListStateProvider>} />
            <Route path="building/document" element={<BuildingListStateProvider><BuildingDocument /></BuildingListStateProvider>} />

            <Route path="tenant" element={<TenantListStateProvider><TenantBookingListStateProvider><Tenant /></TenantBookingListStateProvider></TenantListStateProvider>} />
            <Route path="tenant/view" element={<TenantListStateProvider><TenantBookingListStateProvider><ViewTenant /></TenantBookingListStateProvider></TenantListStateProvider>} />
            <Route path="tenant/add/:TenantId?" element={<TenantListStateProvider><TenantBookingListStateProvider><AddUpdateTenant /></TenantBookingListStateProvider></TenantListStateProvider>} />
            <Route path="tenant/document" element={<TenantListStateProvider><TenantBookingListStateProvider><TenantDocument /></TenantBookingListStateProvider></TenantListStateProvider>} />

            <Route path="rent" element={<RentListStateProvider><Rent /></RentListStateProvider>} />
            <Route path="rent/pay/:PayTrackRentId?" element={<RentListStateProvider><AddUpdatePayTrackRent /></RentListStateProvider>} />
            <Route path="rent/paymentLedger" element={<RentListStateProvider><ViewPayTrackRent /></RentListStateProvider>} />

            <Route path="proposedOffer" element={<ProposedOffer />} />

            <Route path="proposedPlan" element={<ProposedPlan />} />

            <Route path="tenantBooking" element={<TenantBookingListStateProvider><TenantBooking /></TenantBookingListStateProvider>} />
            <Route path="tenantBooking/view" element={<TenantBookingListStateProvider><ViewTenantBooking /></TenantBookingListStateProvider>} />
            <Route path="tenantBooking/add" element={<TenantBookingListStateProvider><AddUpdateTenantBooking /></TenantBookingListStateProvider>} />


            {/* OPERATION */}
            <Route path="siteProgress" element={<SiteProgress />} />
            <Route path="siteProgress/SiteProgressSubConstruction" element={<SiteProgressSubConstruction />} />
            <Route path="siteProgress/SiteProgressWingConstruction" element={<SiteProgressWingConstruction />} />
            <Route path="siteProgress/SiteProgressFloorConstruction" element={<SiteProgressFloorConstruction />} />
            <Route path="siteProgress/SiteProgressFlatConstruction" element={<SiteProgressFlatConstruction />} />
            <Route path="siteProgress/SiteProgressConstructionActivity" element={<SiteProgressConstructionActivity />} />
            <Route path="siteProgress/SiteProgressConstructionSubActivity" element={<SiteProgressConstructionSubActivity />} />


            {/* LITIGATION */}
            <Route path='litigation' element={<LitigationListStateProvider><Litigation /></LitigationListStateProvider>} />
            <Route path='litigation/add/:LitigationId?' element={<LitigationListStateProvider><AddUpdateLitigation /></LitigationListStateProvider>} />
            <Route path='litigation/view' element={<LitigationListStateProvider><ViewLitigation /></LitigationListStateProvider>} />
            <Route path='litigation/document' element={<LitigationListStateProvider><LitigationDocument /></LitigationListStateProvider>} />
            <Route path="legalDashboard" element={<LitigationDashboard />} />


            {/* PROJECT */}
            <Route path='approvedBank' element={<ApprovedBankListStateProvider><ApprovedBankFolder /></ApprovedBankListStateProvider>} />
            <Route path='approvedBank/approvedBankFile/:ApprovedBankFolderId?' element={<ApprovedBankListStateProvider><ApprovedBankFile /></ApprovedBankListStateProvider>} />

            {/* MARKETING */}
            <Route path='content' element={<MarketingContentListStateProvider><MarketingContentFolder /></MarketingContentListStateProvider>} />
            <Route path='content/contentDocument/:MarketingContentFolderId?' element={<MarketingContentListStateProvider><MarketingContent /></MarketingContentListStateProvider>} />

            {/* CRM */}
            <Route path="crmDashboard" element={<CrmDashboard />} />
            <Route path="crmDashboard/collectionMilestone/view" element={<CrmMilestoneView />} />
            <Route path="crmDashboard/collectionSummary/view" element={<CrmCollectionSummaryView />} />
            <Route path="payTrack" element={<PayTrackBookingListStateProvider><PayTrack /></PayTrackBookingListStateProvider>} />
            <Route path="payTrack/view" element={<PayTrackBookingListStateProvider><ViewPayTrack /></PayTrackBookingListStateProvider>} />
            <Route path="payTrack/view/addRefundDetails" element={<PayTrackBookingListStateProvider><AddRefundDetails /></PayTrackBookingListStateProvider>} />
            <Route path="payTrackReport" element={<PayTrackReportListStateProvider><PayTrackReport /></PayTrackReportListStateProvider>} />
            <Route path="collectionReport" element={<CollectionReport />} />
            <Route path="dailyCollectionReport" element={<DailyCollectionReport />} />
            <Route path="clientLoanReport" element={<ClientLoanReport />} />


            <Route path="brokerage" element={<BookingBrokerageListStateProvider><Brokerage /></BookingBrokerageListStateProvider>} />
            <Route path="brokerage/brokerageInvoice/view" element={<BookingBrokerageListStateProvider><ViewBrokerageInvoice /></BookingBrokerageListStateProvider>} />
            <Route path="brokerage/brokerageInvoice/add/:BrokerageInvoiceId" element={<BookingBrokerageListStateProvider><AddUpdateBrokerageInvoice /></BookingBrokerageListStateProvider>} />
            <Route path="brokerage/PaidBrokerageBooking/add/:BrokerageInvoiceId" element={<BookingBrokerageListStateProvider><AddUpdatePaidBrokerageBooking /></BookingBrokerageListStateProvider>} />

            {/* TAX TRACKER */}
            <Route path="noticeSection" element={<NoticeSectionMaster />} />

            {/* ESTIMATION AND BUDGET */}
            <Route path='budget' element={<Budget />} />
            <Route path='summaryMis' element={<SummaryMIS />} />
            <Route path='specificationMaster' element={<SpecificationMaster />} />
            <Route path="baselineCostPlan" element={<BaselineCostPlanDocument />} />
            <Route path="constructionArea" element={<ConstructionAreaDetails />} />

            {/* FINANCE */}
            <Route path='termSheet' element={<TermSheetListStateProvider><TermSheet /></TermSheetListStateProvider>} />
            <Route path='termSheet/add/:TermSheetId?' element={<TermSheetListStateProvider><AddUpdateTermSheet /></TermSheetListStateProvider>} />
            <Route path='termSheet/view' element={<TermSheetListStateProvider><ViewTermSheet /></TermSheetListStateProvider>} />
            <Route path='termSheet/compare' element={<TermSheetListStateProvider><CompareTermSheet /></TermSheetListStateProvider>} />
            <Route path='termSheet/document' element={<TermSheetListStateProvider><TermSheetDocument /></TermSheetListStateProvider>} />
            <Route path='termSheetReport' element={<TermSheetReport />} />

            {/* VISITOR MANAGEMENT */}
            <Route path='gatePass' element={<GatePass />} />
            <Route path='visitorManagementDashboard' element={<VisitorManagementDashboard />} />

            {/* PROJECT LAND */}
            <Route path='projectLead' element={<ProjectLandListStateProvider><ProjectRedevelopmentListStateProvider><ViewProjectLead /></ProjectRedevelopmentListStateProvider></ProjectLandListStateProvider>} />
            <Route path="projectLead/addProjectLand/:ProjectLandId?" element={<ProjectLandListStateProvider><AddUpdateProjectLand /></ProjectLandListStateProvider>} />
            <Route path="projectLead/addProjectRedevelopment/:ProjectRedevelopmentId?" element={<ProjectRedevelopmentListStateProvider><AddUpdateProjectRedevelopment /></ProjectRedevelopmentListStateProvider>} />
            <Route path="projectLead/viewProjectLand" element={<ProjectLandListStateProvider><ViewProjectLand /></ProjectLandListStateProvider>} />
            <Route path="projectLead/viewProjectRedevelopment" element={<ProjectRedevelopmentListStateProvider><ViewProjectRedevelopment /></ProjectRedevelopmentListStateProvider>} />

            {/* HIRESPACE & JON OPENING */}
            {/* HireSpace */}
            <Route path="hireSpaceDashboard" element={<JobOpeningListStateProvider><HireSpaceDashboard /></JobOpeningListStateProvider>} />
            <Route path="jobRoleMaster" element={<JobRoleMasterListStateProvider><JobRoleMaster /></JobRoleMasterListStateProvider>} />
            <Route path="jobRoleMaster/add/:jobRoleId?" element={<JobRoleMasterListStateProvider><AddUpdateJobRoleMaster /></JobRoleMasterListStateProvider>} />
            <Route path="jobOpenings" element={<JobOpeningListStateProvider><JobOpening /></JobOpeningListStateProvider>} />
            <Route path="jobOpenings/add/:jobOpeningId?" element={<JobOpeningListStateProvider><AddUpdateJobOpening /></JobOpeningListStateProvider>} />
            <Route path="jobOpenings/JobApplicationDetails" element={<JobOpeningListStateProvider><JobApplicationDetails /></JobOpeningListStateProvider>} />
            <Route path="interviewManagement" element={<InterviewerListStateProvider><Interviewer /></InterviewerListStateProvider>} />
            <Route path="interviewManagement/evaluation/:interviewId?" element={<InterviewerListStateProvider><CandidateEvaluation /></InterviewerListStateProvider>} />

            {/* {TEAM WORK SPACE} */}


            {/* MATERIAL REQUISITION */}
            <Route path="materialRequisition" element={<MaterialRequisitionListStateProvider><MaterialRequisition /></MaterialRequisitionListStateProvider>} />
            <Route path="materialRequisition/add/:MaterialRequisitionId?" element={<MaterialRequisitionListStateProvider><AddUpdateMaterialRequisition /></MaterialRequisitionListStateProvider>} />
            <Route path="materialRequisition/view" element={<MaterialRequisitionListStateProvider><ViewMaterialRequisition /></MaterialRequisitionListStateProvider>} />
            <Route path="materialRequisition/stagesSummary" element={<MaterialRequisitionListStateProvider><MaterialRequisitionStagesSummary /></MaterialRequisitionListStateProvider>} />
            <Route path="materialRequisition/grn/add/:MaterialRequisitionId?/:MaterialRequisitionGRNId?" element={<MaterialRequisitionListStateProvider><AddUpdateGRN /></MaterialRequisitionListStateProvider>} />
            <Route path="materialRequisition/invoicePayment/:MaterialRequisitionGRNId?" element={<MaterialRequisitionListStateProvider><InvoicePayment /></MaterialRequisitionListStateProvider>} />
            <Route path="finalizeVendor/add" element={<MaterialRequisitionListStateProvider><AddUpdateGRN /></MaterialRequisitionListStateProvider>} />
            <Route path="/materialRequisition/addInvoice/add/:MaterialRequisitionGRNId/:MaterialRequisitionInvoiceId?" element={<MaterialRequisitionListStateProvider><AddUpdateInvoice /></MaterialRequisitionListStateProvider>} />
            <Route path="/materialRequisition/makePayment/add/:MaterialRequisitionInvoiceId?" element={<MaterialRequisitionListStateProvider><MakePayment /></MaterialRequisitionListStateProvider>} />
            <Route path="materialRequisitionReports" element={<ViewMaterialRequisitionReport />} />

            <Route path="purchaseMasterReport" element={<PurchaseMasterReport />} />


            {/* Stock Management */}
            <Route path="stock" element={<StockManagementListStateProvider><StockManagement /></StockManagementListStateProvider>} />
            <Route path="stock/view" element={<StockManagementListStateProvider><ViewStockManagement /></StockManagementListStateProvider>} />

            {/* PRE - SALE */}
            <Route path='customerInfo' element={<PreSaleEnquiryListStateProvider><PreSaleEnquiry /></PreSaleEnquiryListStateProvider>} />
            <Route path='customerInfo/view/:PreSaleEnquiryId?' element={<PreSaleEnquiryListStateProvider><ViewPreSaleEnquiry /></PreSaleEnquiryListStateProvider>} />
            <Route path='customerInfo/add/:PreSaleEnquiryId?' element={<PreSaleEnquiryListStateProvider><AddUpdatePreSaleEnquiry /></PreSaleEnquiryListStateProvider>} />

            {/* MANAGMENT REPORT */}
            <Route path='moduleApprovalReport' element={<ModuleApprovalReportListStateProvider><ModuleApprovalReport /></ModuleApprovalReportListStateProvider>} />
            <Route path='moduleApprovalReport/view' element={<ModuleApprovalReportListStateProvider><ViewModuleApprovalReport /></ModuleApprovalReportListStateProvider>} />

            {/* DESIGN & DEVELOPMENT */}
            <Route path="agreementPlan" element={<AgreementPlan />} />

            {/* Rent Tracking System */}
            <Route path="rentTracking" element={<RentTrackingListStateProvider><RentTracking /></RentTrackingListStateProvider>} />
            <Route path="/rentTracking/add" element={<RentTrackingListStateProvider><AddUpdateRentTracking /></RentTrackingListStateProvider>} />
          </Route>

          <Route path="*" element={<Navigate to="/sign-in" replace />} />

          <Route path='Terms' element={<Terms />} />
          <Route path='Privacy-Policy' element={<PrivacyPolicy />} />
          <Route path='companyPolicy' element={<CompanyPolicy />} />
          <Route path="/verifyAsset/:assetMasterId/:uniqueKey" element={<VerifyAssetMaster />} />
        </Routes>

      </Suspense>
    </CountryStateCityDistrictVillage>
  )
}

export default App