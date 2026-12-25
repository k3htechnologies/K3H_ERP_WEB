import { useCallback, useEffect, useMemo, useState } from "react";
import useToast from "@/core/hooks/useToast";
import { useNavigate, useParams } from "react-router-dom";
import { useMaterialRequisitionListState } from "@/features/materialRequisition/context/MaterialRequisitionListStateContext";
import { runApiWithLoader } from "@/core/utils";
import * as E from "fp-ts/Either";
import { Loader } from "@/core/utils/loader";
import { FieldItem } from "@/ui/components/forms/FieldItem";
import HeaderActionBar from "@/ui/components/forms/HeaderActionBar";
import type { FilterWithPaginationMaterialRequisitionGRN, MaterialRequisitionDetailGRNData, MaterialRequisitionGRNData } from "@/features/materialRequisition/models/MaterialRequisitionGRNModel";
import { materialRequisitionGRNService } from "@/features/materialRequisition/services/MaterialRequisitionGRNService";
import type { TableColumn } from "@/ui/components/DataTable/DataTable";
import { materialRequisitionInvoiceService } from "@/features/materialRequisition/services/MaterialRequisitionInvoiceService";
import type { FilterWithPaginationMaterialRequisitionInvoice, MaterialRequisitionInvoiceData } from "@/features/materialRequisition/models/MaterialRequisitionInvoiceModel";
import { Button } from "@/ui/components/forms";
import { formatDate_dd_MonthName_yy, formatDate_dd_MonthName_yy_hh_mm } from "@/core/utils/dateFormat";
import TooltipText from "@/ui/components/Tooltip/TooltipText";
import { DataTableWithHeadColor } from "@/ui/components/DataTable/DataTableWithHeadColor";
import ApprovalActions from "@/features/modulesWorkflowApproval/components/ApprovalActionsButton";
import type { ModulesApprovalStatusRequest } from "@/features/modulesWorkflowApproval/models/ModulesWorkflowApprovalModel";
import { ApprovalLogModal } from "@/features/modulesWorkflowApproval/components/ApprovalLogModal";
import type { DeleteMaterialRequisitionPayment, FilterWithPaginationMaterialRequisitionPayment, MaterialRequisitionPaymentData } from "@/features/materialRequisition/models/MaterialRequisitionPaymentModel";
import { materialRequisitionPaymentService } from "@/features/materialRequisition/services/MaterialRequisitionPaymentService";
import { formatCurrency } from "@/core/utils/comman";
import FieldInfoTooltip from "@/ui/components/forms/FieldInfoTooltip";
import { useMenuPermissions } from "@/features/menu/hooks/useMenuPermissions";
import { Trash2 } from "lucide-react";
import { DeleteDialog } from "@/ui/components/forms/DeleteDialog";
import { ExpandableCard } from "@/ui/components/Card/ExpandableCard";

const InvoicePayment: React.FC = () => {

    const [materialRequisitionGRNData, setMaterialRequisitionGRNData] = useState<MaterialRequisitionGRNData | null>(null);
    const [matrialRequisitionDetailGRNData, setMaterialRequisitionDetailGRNData] = useState<MaterialRequisitionDetailGRNData[]>([]);
    const [invoiceData, setInvoiceData] = useState<MaterialRequisitionInvoiceData | null>(null);
    const [loadingMessage, setLoadingMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const { addToast } = useToast();
    const { MaterialRequisitionId: listMaterialRequisitionId } = useParams<{ MaterialRequisitionId?: string }>();
    const { MaterialRequisitionGRNId } = useParams<{ MaterialRequisitionGRNId?: string; }>();
    const { listState } = useMaterialRequisitionListState();
    const projectId = listState.projectId;
    const materialRequisitionStatus = ["COMPLETED", "CLOSED"].includes(listState.materialRequisitionStatus?.toUpperCase())
    const currentMaterialRequisitionId = listMaterialRequisitionId ? Number(listMaterialRequisitionId) : listState.materialRequisitionId;
    const currentUniquekey = listState.uniquekey
    const navigate = useNavigate();
    const [isApprovalLogModalOpen, setIsApprovalLogModalOpen] = useState(false);
    const [approvalLogRequest, setApprovalLogRequest] = useState<ModulesApprovalStatusRequest | null>(null);
    const [paymentData, setPaymentData] = useState<MaterialRequisitionPaymentData[]>([]);
    const [invoiceNumber, setInvoiceNumber] = useState<string | null>("");
    const [invoiceAmount, setInvoiceAmount] = useState<number | null>(0);

    const [deletePaymentData, setDeletePaymentData] = useState<MaterialRequisitionPaymentData | null>(null);
    const [isConfirmationDialogBoxOpenForPayment, setIsConfirmationDialogBoxOpenForPayment] = useState(false)
    const { canAction } = useMenuPermissions('Make Payments');


    useEffect(() => {
        if (!projectId) return;

        loadmaterialRequisitionGRNData();
        loadInvoiceData();
    }, [projectId, currentMaterialRequisitionId]);

    const handleMakePayment = useCallback((row: MaterialRequisitionInvoiceData) => {
        navigate(`/materialRequisition/makePayment/add/${row.MaterialRequisitionInvoiceId}`);
    }, [navigate]);

    const handleApprovalLog = (row: MaterialRequisitionInvoiceData) => {
        const request: ModulesApprovalStatusRequest = {
            ModuleName: "INVOICE APPROVAL",
            Id: currentMaterialRequisitionId ?? 0,
            SubId: row.MaterialRequisitionInvoiceId ?? 0,
            ProjectId: projectId ?? 0,
        };
        setInvoiceNumber(row.InvoiceNumber);
        setInvoiceAmount(row.InvoiceAmount);
        setApprovalLogRequest(request);
        setIsApprovalLogModalOpen(true);
    };

    const loadmaterialRequisitionGRNData = async () => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {
                const params: FilterWithPaginationMaterialRequisitionGRN = {
                    ProjectId: Number(projectId),
                    MaterialRequisitionId: currentMaterialRequisitionId,
                    Uniquekey: currentUniquekey,
                    MaterialRequisitionGRNId: MaterialRequisitionGRNId ? Number(MaterialRequisitionGRNId) : 0,
                };

                const response = await materialRequisitionGRNService.apiCallPullMaterialRequisitionGRN(params);

                if (E.isRight(response)) {

                    const data = response.right.Data;

                    setMaterialRequisitionGRNData(Array.isArray(data) ? (data[0] ?? null) : data);

                    const Item = Array.isArray(data) ? data[0] : data;

                    setMaterialRequisitionDetailGRNData(Item?.MaterialRequisitionDetailGRNData ?? []);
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
            "Loading GRN Data",
        );
    };

    const loadInvoiceData = async () => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {
                const params: FilterWithPaginationMaterialRequisitionInvoice = {
                    PageNumber: 1,
                    PageSize: 1,
                    ProjectId: Number(projectId),
                    MaterialRequisitionId: currentMaterialRequisitionId,
                    Uniquekey: currentUniquekey,
                    MaterialRequisitionGRNId: MaterialRequisitionGRNId ? Number(MaterialRequisitionGRNId) : 0,
                };

                const response = await materialRequisitionInvoiceService.apiCallPullMaterialRequisitionInvoice(params);

                if (E.isRight(response)) {

                    const data = response.right.Data;

                    const invoice = Array.isArray(data) ? (data[0] ?? null) : data;

                    setInvoiceData(invoice);

                    if (invoice?.MaterialRequisitionInvoiceId) {
                        await loadPaymentData(invoice.MaterialRequisitionInvoiceId);
                    }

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
            "Loading Invoice",
        );
    };

    const loadPaymentData = async (invoiceId: number) => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {
                const params: FilterWithPaginationMaterialRequisitionPayment = {
                    PageNumber: 1,
                    PageSize: 1,
                    ProjectId: Number(projectId),
                    MaterialRequisitionId: currentMaterialRequisitionId,
                    MaterialRequisitionInvoiceId: invoiceId,
                };

                const response = await materialRequisitionPaymentService.apiCallPullMaterialRequisitionPayment(params);

                if (E.isRight(response)) {

                    setPaymentData(response.right.Data);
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
            "Loading Payment",
        );
    };

    const MatrialRequisitionDetailColumns = useMemo<TableColumn[]>(() => {

        const isDirect = matrialRequisitionDetailGRNData?.[0]?.MaterialRequisitionType?.toUpperCase() === "DIRECT";

        const columns: TableColumn[] = [];

        if (isDirect) {
            columns.push(
                {
                    key: "Level1Name",
                    label: "Category",
                    align: "left",
                    width: "30",
                    render: (value) => value || "-"
                },
                {
                    key: "Level2Name",
                    label: "Sub Category",
                    align: "left",
                    width: "30",
                    render: (value) => value || "-"
                },
                {
                    key: "Level3Name",
                    label: "Description",
                    align: "left",
                    width: "30",
                    render: (value) => (
                        <TooltipText
                            text={value || "-"}
                            maxWidth="250px"
                            tooltipThreshold={25}
                        />
                    )
                },
                {
                    key: "Level4Name",
                    label: "Sub Material",
                    align: "left",
                    width: "30",
                    render: (value) => (
                        <TooltipText
                            text={value || "-"}
                            maxWidth="250px"
                            tooltipThreshold={25}
                        />
                    )
                },
            );
        } else {
            columns.push(
                {
                    key: "MaterialName",
                    label: "Material",
                    align: "left",
                    width: "30",
                    render: (value) => (
                        <TooltipText
                            text={value || "-"}
                            maxWidth="250px"
                            tooltipThreshold={25}
                        />
                    )
                },
                {
                    key: "SubMaterialName",
                    label: "Sub Material",
                    align: "left",
                    width: "30",
                    render: (value) => (
                        <TooltipText
                            text={value || "-"}
                            maxWidth="250px"
                            tooltipThreshold={25}
                        />
                    )
                },

            );
        }
        columns.push(
            {
                key: "RequiredDate",
                label: "Required Date",
                align: "left",
                width: "30",
                render: (value) =>
                    value ? formatDate_dd_MonthName_yy(value) : "-"
            },
            {
                key: "MaterialQuantity",
                label: "Quantity",
                align: "left",
                width: "30",
                render: (value, row) => {
                    return isDirect ? `${value ?? 0} ${row.Level4SubMaterialUomCode ?? ""}`.trim() : `${value ?? 0} ${row.UomCode ?? ""}`.trim() ?? 0;
                }
            },
            {
                key: 'TotalReceivedMaterialQuantity',
                label: 'Received Quantity',
                width: '10',
                sortable: false,
                align: 'center',
                render: (value?: string) => value || '-'
            },


        );

        return columns;
    }, [matrialRequisitionDetailGRNData]);

    const InvoiceAmount = invoiceData?.InvoiceAmount ? Number(invoiceData.InvoiceAmount) : 0;

    const amountPaid = invoiceData?.InvoiceAmountPaidTillDate ? Number(invoiceData.InvoiceAmountPaidTillDate) : 0;

    const tdsPaid = invoiceData?.InvoiceTDSPaidTillDate ? Number(invoiceData.InvoiceTDSPaidTillDate) : 0;

    const PendingAmount = Math.max(InvoiceAmount - amountPaid - tdsPaid - (Number(invoiceData?.DebitNoteAmount ?? 0) + Number(invoiceData?.CreditNoteAmount ?? 0) + Number(invoiceData?.RetentionAmount ?? 0)), 0);

    const handleConfirmationDialogBoxOpenForPayment = useCallback((row: MaterialRequisitionPaymentData) => {
        setDeletePaymentData(row)
        setIsConfirmationDialogBoxOpenForPayment(true)
    }, [])

    const handleDeleteInvoicePayment = async () => {

        setIsConfirmationDialogBoxOpenForPayment(false);

        if (!deletePaymentData) return;

        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {
                const params: DeleteMaterialRequisitionPayment = {
                    MaterialRequisitionPaymentId: deletePaymentData.MaterialRequisitionPaymentId || 0,
                    MaterialRequisitionId: deletePaymentData.MaterialRequisitionId || 0,
                    Uniquekey: deletePaymentData.Uniquekey || "",
                    ProjectId: Number(projectId),
                };

                const response = await materialRequisitionPaymentService.apiCallDeleteMaterialRequisitionPayment(params);

                if (E.isRight(response)) {

                    await loadPaymentData(deletePaymentData.MaterialRequisitionInvoiceId);

                    addToast({ type: 'success', title: response.right.SuccessMessage?.[0] })

                    await loadInvoiceData();

                    setIsConfirmationDialogBoxOpenForPayment(false);
                    setDeletePaymentData(null);

                } else {
                    addToast({ type: 'error', title: response.left.message });
                    setIsConfirmationDialogBoxOpenForPayment(false);
                }
                return response;
            },
            undefined,
            (error: any) => addToast({ type: "error", title: error.message }),
            undefined,
            "Deleting Invoice Payment"
        );
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-300 p-6">
            <Loader loading={isLoading} title={loadingMessage}>{" "} <div></div>{" "}</Loader>

            <div className="pb-4">
                <HeaderActionBar
                    titleText={'Make Payment :'}
                    subTitleText={`${listState.systemGeneratedCode ?? "-"}`}
                    subSubTitleText={listState?.projectName ?? "-"}
                    subSubSubTitleText={listState.materialRequisitionStatus ?? ''}
                    cancelText="Cancel"
                    onCancel={() =>
                        navigate("/materialRequisition/view", {
                            state: { activeTab: "Invoice" }
                        })}
                />
            </div>

            <div className="gap-x-4 bg-[#EFF6FF] rounded-lg border border-gray-300 p-4 mb-4">
                <div className="lg:col-span-5 pb-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <FieldItem label="GRN Code" value={materialRequisitionGRNData?.SystemGeneratedCode || '-'} />
                        <FieldItem label="Vendor Name" value={materialRequisitionGRNData?.VendorName || '-'} />
                        <FieldItem label="Vendor Company Name" value={materialRequisitionGRNData?.CompanyName || '-'} />
                        <FieldItem label="Challan Number" value={materialRequisitionGRNData?.ChallanNumber || '-'} />
                        <FieldItem label="Challan" urls={materialRequisitionGRNData?.UploadChallanURL} isIcon isSetValue={false} />
                        <FieldItem label="Vehicle Number" value={materialRequisitionGRNData?.VehicleNumber || '-'} />
                        <FieldItem label="Proof Of Document" urls={materialRequisitionGRNData?.ProofOfDocumentURL} isIcon isSetValue={false} />
                        {materialRequisitionGRNData?.Remarks?.trim() ? (<FieldInfoTooltip label="Remarks" value={materialRequisitionGRNData?.Remarks} />) : (<FieldItem label="Remarks" value="-" />)}
                    </div>
                </div>

                <DataTableWithHeadColor
                    columns={MatrialRequisitionDetailColumns}
                    data={matrialRequisitionDetailGRNData}
                    emptyMessage="No Material Requisition Found"
                    fixedHeight={true}
                    recordsPerPage={3}
                    className="flex-1"
                />


                <div className="bg-white border border-gray-200 rounded-xl p-4 mt-5">

                    <div className="mb-4">
                        <div className="flex items-center justify-between border-b border-gray-200 pb-2 mb-2">
                            <h3 className="text-md  font-semibold text-gray-700">
                                Invoice Details
                            </h3>

                            <div className="flex items-center gap-2">
                                <ApprovalActions
                                    approvalStatus={invoiceData?.ApprovalStatus}
                                    isIcons={true}
                                    onHistory={() => handleApprovalLog(invoiceData as MaterialRequisitionInvoiceData)}
                                />

                                {PendingAmount !== 0 && !materialRequisitionStatus && (
                                    <Button
                                        color="green"
                                        onClick={() =>
                                            handleMakePayment(invoiceData as MaterialRequisitionInvoiceData)
                                        }
                                        size="sm"
                                        style={{
                                            color: '#FFFFFF',
                                            padding: '4px 8px',
                                            background: "#00AC00"
                                        }}
                                    >
                                        Make Payment
                                    </Button>
                                )}

                                {PendingAmount === 0 && (
                                    <div>
                                        <span className=" bg-[#15803D] text-[#CEFFCE] inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ">Fully Paid</span>
                                    </div>
                                )}

                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <FieldItem label="Invoice Number" value={invoiceData?.InvoiceNumber || "-"} />
                            <FieldItem label="Invoice Amount" value={formatCurrency(invoiceData?.InvoiceAmount)} />
                            <FieldItem label="Total Adjustment Amount (₹)" value={formatCurrency((Number(invoiceData?.DebitNoteAmount ?? 0) + Number(invoiceData?.CreditNoteAmount ?? 0) + Number(invoiceData?.RetentionAmount ?? 0)))} />

                            <FieldItem label="Payable Amount (₹)" value={formatCurrency(Number(invoiceData?.InvoiceAmount ?? 0) - (Number(invoiceData?.DebitNoteAmount ?? 0) + Number(invoiceData?.CreditNoteAmount ?? 0) + Number(invoiceData?.RetentionAmount ?? 0)))} />

                            <FieldItem
                                label="Amount Paid Till Date"
                                value={
                                    <span className="text-green-500 text-[15px] font-semibold">
                                        {formatCurrency(invoiceData?.InvoiceAmountPaidTillDate)}
                                    </span>
                                }
                            />

                            <FieldItem
                                label="TDS Paid Till Date"
                                value={
                                    <span className="text-green-500 font-semibold text-[15px]">
                                        {formatCurrency(invoiceData?.InvoiceTDSPaidTillDate)}
                                    </span>
                                }

                            />

                            <FieldItem label="Outstanding Amount (₹)"
                                value={
                                    <span className="text-red-500 text-[15px] font-semibold">
                                        {formatCurrency(PendingAmount)}
                                    </span>
                                } />

                            <FieldItem label="Invoice Date" value={formatDate_dd_MonthName_yy(invoiceData?.InvoiceDate ?? '')} />
                            <FieldItem label="Due Date" value={formatDate_dd_MonthName_yy(invoiceData?.InvoiceDueDate ?? '')} />
                            <FieldInfoTooltip label="Remark" value={invoiceData?.Remarks ?? ''} />

                        </div>
                    </div>

                    <div className="mb-4">
                        <h3 className="text-md font-semibold text-gray-700 border-b border-gray-200 pb-2 mb-3">
                            Document's Details
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <FieldItem label="Invoice" urls={invoiceData?.UploadInvoiceURL} isSetValue={false} isIcon />
                            <FieldItem label="Proforma Invoice" urls={invoiceData?.PerformaInvoiceURL} isSetValue={false} isIcon />
                            <FieldItem label="Measurement Report" urls={invoiceData?.MeasurementReportURL} isSetValue={false} isIcon />
                        </div>
                    </div>

                    {(Number(invoiceData?.DebitNoteAmount ?? 0) > 0 || Number(invoiceData?.CreditNoteAmount ?? 0) > 0 || Number(invoiceData?.RetentionAmount ?? 0) > 0 ||
                        invoiceData?.DebitNoteURL?.trim() || invoiceData?.CreditNoteURL?.trim()) && (

                            <div className="mb-5">

                                <h3 className="text-md font-semibold text-gray-700 border-b border-gray-200 pb-2 mb-3">
                                    Invoice Adjustment Details (₹)
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

                                    {(Number(invoiceData?.DebitNoteAmount ?? 0) > 0 || invoiceData?.DebitNoteURL?.trim()) && (
                                        <>
                                            <FieldItem label="Debit Note Number" value={invoiceData?.DebitNoteNumber || "-"} />

                                            <FieldItem label="Debit Note Date" value={invoiceData?.DebitNoteDate ? formatDate_dd_MonthName_yy(invoiceData.DebitNoteDate) : "-"} />

                                            <FieldItem label="Debit Note Amount (₹)" value={formatCurrency(invoiceData?.DebitNoteAmount ?? 0)} />

                                            <FieldItem label="Debit Note Document" urls={invoiceData?.DebitNoteURL} isSetValue={false} isIcon />
                                        </>
                                    )}

                                    {(Number(invoiceData?.CreditNoteAmount ?? 0) > 0 || invoiceData?.CreditNoteURL?.trim()) && (
                                        <>
                                            <FieldItem label="Credit Note Number" value={invoiceData?.CreditNoteNumber || "-"} />

                                            <FieldItem label="Credit Note Date" value={invoiceData?.CreditNoteDate ? formatDate_dd_MonthName_yy(invoiceData.CreditNoteDate) : "-"} />

                                            <FieldItem label="Credit Note Amount (₹)" value={formatCurrency(invoiceData?.CreditNoteAmount ?? 0)} />

                                            <FieldItem label="Credit Note Document" urls={invoiceData?.CreditNoteURL} isSetValue={false} isIcon />
                                        </>
                                    )}

                                    {(Number(invoiceData?.RetentionAmount ?? 0) > 0) && (
                                        <>
                                            <FieldItem label="Retention Amount (₹)" value={formatCurrency(invoiceData?.RetentionAmount ?? 0)} />

                                        </>
                                    )}

                                </div>
                            </div>
                        )}

                    <div className="mb-4">
                        <h3 className="text-md font-semibold text-gray-700 border-b border-gray-200 pb-2 mb-3">
                            Action Details
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <FieldItem label="Created By" value={invoiceData?.CreatedBy ?? "-"} />
                            <FieldItem label="Created Date" value={formatDate_dd_MonthName_yy_hh_mm(invoiceData?.CreatedDate ?? "-")} />
                            <FieldItem label="Modified By" value={invoiceData?.ModifiedBy ?? "-"} />
                            <FieldItem label="Modified Date" value={formatDate_dd_MonthName_yy_hh_mm(invoiceData?.ModifiedDate ?? "-")} />
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="space-y-4">
                {paymentData.map((item, index) => (
                    <ExpandableCard
                        key={index}
                        showline
                        height={100}
                        expandedheight={900}
                        bgColor="bg-white"
                        isShadow={false}
                        defaultOpen={false}
                        titleClassName="flex-1 min-w-0"
                        title={
                            <div className="flex items-center justify-between w-full gap-4">

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1">

                                    <div>
                                        <div className="text-sm text-gray-500">
                                            Payment Mode
                                        </div>

                                        <span className="inline-block mt-1 px-3 py-1 rounded-md bg-blue-50 text-blue-700 text-sm font-semibold">
                                            {item.PaymentMode || "-"}
                                        </span>
                                    </div>

                                    <div>
                                        <div className="text-sm text-gray-500">
                                            Amount Paid (₹)
                                        </div>

                                        <div className="text-md font-semibold text-green-700">
                                            {formatCurrency(item.AmountPaid)}
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-sm text-gray-500">
                                            TDS Amount (₹)
                                        </div>

                                        <div className="text-md font-semibold text-gray-800">
                                            {formatCurrency(item.TDSAmount)}
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-sm text-gray-500">
                                            Payment Date
                                        </div>

                                        <div className="text-sm font-medium text-gray-800 mt-1">
                                            {formatDate_dd_MonthName_yy_hh_mm(item?.CreatedDate ?? "-")}
                                        </div>
                                    </div>

                                </div>

                                {index === 0 &&
                                    !["COMPLETED", "CLOSED"].includes(listState.materialRequisitionStatus?.toUpperCase()) && (

                                        <div onClick={(e) => e.stopPropagation()}>

                                            <Button
                                                disabled={!canAction}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    handleConfirmationDialogBoxOpenForPayment(item);
                                                }}
                                                color="transparent"
                                                isborderRadius
                                                size="sm"
                                                style={{
                                                    color: canAction ? "red" : "#9CA3AF",
                                                    cursor: canAction ? "pointer" : "not-allowed",
                                                    opacity: canAction ? 1 : 0.5,
                                                }}
                                                title="Delete"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>

                                        </div>
                                    )}

                            </div>
                        }
                        child={
                            <div className="space-y-4">

                                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">

                                    <h3 className="text-md font-semibold text-gray-700 border-b border-gray-200 pb-2 mb-4">
                                        Customer Bank Details
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

                                        {item.AccountNumber && (
                                            <FieldItem label="Account Number" value={item.AccountNumber || "-"} />
                                        )}

                                        {item.IFSCCode && (
                                            <FieldItem label="IFSC Code" value={item.IFSCCode || "-"} />
                                        )}

                                        {item.PaymentType && (
                                            <FieldItem label="Payment Type" value={item.PaymentType || "-"} />
                                        )}

                                        {item.TransactionNumber && (
                                            <FieldItem
                                                label={
                                                    item.PaymentMode === "Demand Draft"
                                                        ? "DD Number"
                                                        : item.PaymentMode === "Cheque"
                                                            ? "Cheque Number"
                                                            : item.PaymentMode === "UPI"
                                                                ? "UPI Reference Number"
                                                                : "Transaction Number"
                                                }
                                                urls={item.TransactionReceiptURL} value={item.TransactionNumber || "-"} isIcon />
                                        )}

                                        {item.BankName && (
                                            <FieldItem label="Bank Name" value={item.BankName || "-"} />
                                        )}

                                        <FieldItem label="Advance" value={item.IsAdvance ? "Yes" : "No"} />

                                    </div>

                                </div>

                                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">

                                    <h3 className="text-md font-semibold text-gray-700 border-b border-gray-200 pb-2 mb-4">
                                        Developer Bank Details
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

                                        <FieldItem label="Account Number" value={item.ProjectAccountNumber || "-"} isRow={false} />

                                        <FieldItem label="Bank Name" value={item.ProjectBankName || "-"} isRow={false} />

                                        <FieldItem label="IFSC Code" value={item.ProjectIFSCCode || "-"} isRow={false} />

                                        <div>
                                            <p className="text-sm font-medium text-[#1D1D1D80] pb-1">
                                                Nature Of Account
                                            </p>

                                            <span className="inline-block px-2 py-1 rounded text-sm font-medium bg-[#DBEAFE] text-[#1E40AF]">
                                                {item.ProjectNatureOfAccount || "-"}
                                            </span>
                                        </div>

                                        <FieldItem label="Account Type" value={item.ProjectAcType || "-"} isRow={false} />

                                    </div>

                                </div>

                                {/* ACTION DETAILS */}

                                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">

                                    <h3 className="text-md font-semibold text-gray-700 border-b border-gray-200 pb-2 mb-4">
                                        Action Details
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

                                        <FieldItem label="Created By" value={item?.CreatedBy ?? "-"} />

                                        <FieldItem label="Created Date" value={formatDate_dd_MonthName_yy_hh_mm(item?.CreatedDate ?? "-")}
                                        />

                                    </div>

                                </div>

                            </div>
                        }
                    />
                ))}
            </div>



            <ApprovalLogModal
                isOpen={isApprovalLogModalOpen}
                titleText={invoiceNumber ?? ""}
                subTitleText={String(invoiceAmount ?? 0)}
                title='Invoice Approval'
                onClose={() => setIsApprovalLogModalOpen(false)}
                request={approvalLogRequest}
            />

            <DeleteDialog
                isOpen={isConfirmationDialogBoxOpenForPayment}
                onClose={() => {
                    setDeletePaymentData(null);
                    setIsConfirmationDialogBoxOpenForPayment(false);
                }}
                onConfirm={handleDeleteInvoicePayment}
                loading={isLoading}
                pageName="Invoice Payment"
            />


        </div>
    )
}

export default InvoicePayment;