import { useEffect, useMemo, useState } from "react";
import type { AddUpdateMaterialRequisitionInvoice, FilterWithPaginationMaterialRequisitionInvoice, FilterWithPaginationMaterialRequisitionInvoiceSummary, MaterialRequisitionInvoiceSummaryData } from "@/features/materialRequisition/models/MaterialRequisitionInvoiceModel";
import useToast from "@/core/hooks/useToast";
import { useNavigate, useParams } from "react-router-dom";
import { useMaterialRequisitionListState } from "@/features/materialRequisition/context/MaterialRequisitionListStateContext";
import { runApiWithLoader } from "@/core/utils";
import { materialRequisitionInvoiceService } from "@/features/materialRequisition/services/MaterialRequisitionInvoiceService";
import * as E from "fp-ts/Either";
import { Loader } from "@/core/utils/loader";
import { FieldItem } from "@/ui/components/forms/FieldItem";
import HeaderActionBar from "@/ui/components/forms/HeaderActionBar";
import { useMenuPermissions } from "@/features/menu/hooks/useMenuPermissions";
import { Input } from "@/ui/components/forms";
import { convert_date_yy_mm_dd_To_dd_mm_yyyy, convert_dd_mm_yyyy_To_Yyyy_mm_dd, formatDate_dd_mm_yyyy, formatDate_dd_MonthName_yy } from "@/core/utils/dateFormat";
import DatePickerInput from "@/ui/components/forms/Datepicker";
import MultiFilePicker from "@/ui/components/ImagePicker/MultiFilePicker";
import BottomActionBar from "@/ui/components/forms/BottomActionBar";
import { TextArea } from "@/ui/components/forms/Textarea";
import { filterNumbersWithDecimal, hasAnyDocumentFile } from "@/core/utils/fileValidation";
import type { FilterWithPaginationMaterialRequisitionGRN, MaterialRequisitionDetailGRNData, MaterialRequisitionGRNData } from "@/features/materialRequisition/models/MaterialRequisitionGRNModel";
import { materialRequisitionGRNService } from "@/features/materialRequisition/services/MaterialRequisitionGRNService";
import type { TableColumn } from "@/ui/components/DataTable/DataTable";
import TooltipText from "@/ui/components/Tooltip/TooltipText";
import { DataTableWithHeadColor } from "@/ui/components/DataTable/DataTableWithHeadColor";
import { formatCurrency, isToDateGreaterOrEqualFromDate } from "@/core/utils/comman";
import FieldInfoTooltip from "@/ui/components/forms/FieldInfoTooltip";

const initialFormState = (): AddUpdateMaterialRequisitionInvoice => ({
    MaterialRequisitionId: 0,
    Uniquekey: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    ProjectId: 0,
    VendorId: 0,
    POSystemGeneratedCode: "",
    MaterialRequisitionInvoiceId: 0,
    InvoiceNumber: '',
    InvoiceAmount: 0,
    InvoiceDueDate: '',
    InvoiceDate: '',
    UploadInvoiceURL: '',
    RemoveUploadInvoiceURL: null,
    PerformaInvoiceURL: '',
    RemovePerformaInvoiceURL: null,
    MeasurementReportURL: '',
    RemoveMeasurementReportURL: null,

    DebitNoteNumber: '',
    DebitNoteDate: null,
    DebitNoteAmount: 0,
    DebitNoteURL: '',
    RemoveDebitNoteURL: null,

    CreditNoteNumber: '',
    CreditNoteDate: null,
    CreditNoteAmount: 0,
    CreditNoteURL: '',
    RemoveCreditNoteURL: null,

    RetentionAmount: 0,

    Remarks: '',
    MaterialRequisitionGRNId: 0,
})

const AddUpdateInvoice: React.FC = () => {

    const [formData, setFormData] = useState<AddUpdateMaterialRequisitionInvoice>(() => initialFormState());
    const [invoiceSummaryData, setInvoiceSummaryData] = useState<MaterialRequisitionInvoiceSummaryData | null>(null);
    const [materialRequisitionGRNData, setMaterialRequisitionGRNData] = useState<MaterialRequisitionGRNData | null>(null);
    const [matrialRequisitionDetailGRNData, setMaterialRequisitionDetailGRNData] = useState<MaterialRequisitionDetailGRNData[]>([]);
    const [loadingMessage, setLoadingMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const { addToast } = useToast();
    const { MaterialRequisitionId: listMaterialRequisitionId } = useParams<{ MaterialRequisitionId?: string }>();
    const { listState } = useMaterialRequisitionListState();
    const currentMaterialRequisitionId = listMaterialRequisitionId ? Number(listMaterialRequisitionId) : listState.materialRequisitionId;
    const currentUniquekey = listState.uniquekey
    const projectId = listState.projectId;
    const { MaterialRequisitionGRNId, MaterialRequisitionInvoiceId } = useParams<{ MaterialRequisitionGRNId?: string, MaterialRequisitionInvoiceId?: string }>();
    const navigate = useNavigate();
    const [performaInvoiceURLFiles, setPerformaInvoiceURLFiles] = useState<(File | string)[]>([]);
    const [removePerformaInvoiceUrls, SetRemovePerformaInvoiceUrls] = useState<string[]>([]);
    const [performaInvoiceURL, setPerformaInvoiceURLL] = useState<string>();

    const [measurementReportURLFiles, setMeasurementReportURLFiles] = useState<(File | string)[]>([]);
    const [removeMeasurementReportUrls, SetRemoveMeasurementReportUrls] = useState<string[]>([]);
    const [measurementReportURL, setMeasurementReportURL] = useState<string>();

    const [uploadInvoiceURLFiles, setUploadInvoiceURLFiles] = useState<(File | string)[]>([]);
    const [removeUploadInvoiceUrls, SetRemoveUploadInvoiceUrls] = useState<string[]>([]);
    const [uploadInvoiceURL, setUploadInvoiceURL] = useState<string>();

    const [debitNoteURLFiles, setDebitNoteURLFiles] = useState<(File | string)[]>([]);
    const [removeDebitNoteUrls, SetRemoveDebitNoteUrls] = useState<string[]>([]);
    const [debitNoteURL, setDebitNoteURL] = useState<string>();

    const [creditNoteURLFiles, setCreditNoteURLFiles] = useState<(File | string)[]>([]);
    const [removeCreditNoteUrls, SetRemoveCreditNoteUrls] = useState<string[]>([]);
    const [creditNoteURL, setCreditNoteURL] = useState<string>();


    const { canAction: canAddInvoice } = useMenuPermissions('Add Invoice');
    const [errors, setErrors] = useState<{ [k: string]: string }>({});
    const materialRequisitionInvoiceId = MaterialRequisitionInvoiceId ? Number(MaterialRequisitionInvoiceId) : 0;
    const isAddMode = materialRequisitionInvoiceId === 0;
    const [editInvoiceAmount, setEditInvoiceAmount] = useState<number>();

    useEffect(() => {
        if (!projectId) return;
        loadMaterialRequisitionGRNData();

        if (!isAddMode) {
            fetchInvoiceDetails();
        }

    }, [projectId, currentMaterialRequisitionId, MaterialRequisitionGRNId])

    useEffect(() => {
        if (!materialRequisitionGRNData?.VendorId || !materialRequisitionGRNData?.POSystemGeneratedCode) return;

        loadmaterialRequisitionInvoiceSummary();

    }, [materialRequisitionGRNData?.VendorId, materialRequisitionGRNData?.POSystemGeneratedCode]);

    const loadMaterialRequisitionGRNData = async () => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {
                const params: FilterWithPaginationMaterialRequisitionGRN = {
                    ProjectId: Number(projectId),
                    MaterialRequisitionId: currentMaterialRequisitionId,
                    Uniquekey: currentUniquekey,
                    MaterialRequisitionGRNId: MaterialRequisitionGRNId ? Number(MaterialRequisitionGRNId) : undefined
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
            "Loading Material Requisition GRN",
        );
    };

    const loadmaterialRequisitionInvoiceSummary = async () => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {
                const params: FilterWithPaginationMaterialRequisitionInvoiceSummary = {
                    MaterialRequisitionId: currentMaterialRequisitionId,
                    VendorId: Number(materialRequisitionGRNData?.VendorId)
                };

                const response = await materialRequisitionInvoiceService.apiCallPullMaterialRequisitionInvoiceSummary(params);

                if (E.isRight(response)) {

                    setInvoiceSummaryData(response.right.Data[0] ?? null);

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
            "Loading Invoice Summary",
        );
    };

    const fetchInvoiceDetails = async () => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {
                const params: FilterWithPaginationMaterialRequisitionInvoice = {
                    PageNumber: 1,
                    PageSize: 1,
                    ProjectId: Number(projectId),
                    Uniquekey: currentUniquekey,
                    MaterialRequisitionGRNId: Number(MaterialRequisitionGRNId),
                    MaterialRequisitionId: currentMaterialRequisitionId,
                    MaterialRequisitionInvoiceId: Number(MaterialRequisitionInvoiceId)
                };

                const response = await materialRequisitionInvoiceService.apiCallPullMaterialRequisitionInvoice(params);

                if (E.isRight(response)) {

                    const e = response.right.Data?.[0];

                    if (e) {
                        setFormData(prev => ({
                            ...prev,
                            MaterialRequisitionInvoiceId: e.MaterialRequisitionInvoiceId ?? prev.MaterialRequisitionInvoiceId,
                            Uniquekey: e.Uniquekey ?? prev.Uniquekey,
                            ProjectId: e.ProjectId ?? prev.ProjectId,
                            VendorId: e.VendorId ?? prev.VendorId,
                            POSystemGeneratedCode: e.POSystemGeneratedCode ?? prev.POSystemGeneratedCode,
                            MaterialRequisitionGRNId: e.MaterialRequisitionGRNId ?? prev.MaterialRequisitionGRNId,
                            MaterialRequisitionId: e.MaterialRequisitionId ?? prev.MaterialRequisitionId,
                            InvoiceNumber: e.InvoiceNumber ?? prev.InvoiceNumber,
                            InvoiceDate: e.InvoiceDate ?? prev.InvoiceDate,
                            InvoiceDueDate: e.InvoiceDueDate ?? prev.InvoiceDueDate,
                            InvoiceAmount: e.InvoiceAmount ?? prev.InvoiceAmount,

                            DebitNoteNumber: e.DebitNoteNumber ?? "",
                            DebitNoteDate: e.DebitNoteDate ?? null,
                            DebitNoteAmount: e.DebitNoteAmount ?? 0,

                            CreditNoteNumber: e.CreditNoteNumber ?? "",
                            CreditNoteDate: e.CreditNoteDate ?? null,
                            CreditNoteAmount: e.CreditNoteAmount ?? 0,

                            RetentionAmount: e.RetentionAmount ?? 0,

                            Remarks: e.Remarks ?? prev.Remarks,
                        }));
                        setEditInvoiceAmount(e.InvoiceAmount)
                        setUploadInvoiceURL(e.UploadInvoiceURL ?? "");
                        setPerformaInvoiceURLL(e.PerformaInvoiceURL ?? "");
                        setMeasurementReportURL(e.MeasurementReportURL ?? "");
                        setDebitNoteURL(e.DebitNoteURL ?? "");
                        setCreditNoteURL(e.CreditNoteURL ?? "");

                        setUploadInvoiceURLFiles([]);
                        setPerformaInvoiceURLFiles([]);
                        setMeasurementReportURLFiles([]);
                        setDebitNoteURLFiles([]);
                        setCreditNoteURLFiles([]);

                        SetRemoveUploadInvoiceUrls([]);
                        SetRemovePerformaInvoiceUrls([]);
                        SetRemoveMeasurementReportUrls([]);
                        SetRemoveDebitNoteUrls([]);
                        SetRemoveCreditNoteUrls([]);
                    }
                } else {
                    setEditInvoiceAmount(0);
                    setUploadInvoiceURL('')
                    setUploadInvoiceURLFiles([])
                    SetRemoveUploadInvoiceUrls([]);
                    addToast({ type: 'error', title: response.left.message });
                }
                return response;
            },
            undefined,
            (error: any) => {
                addToast({ type: 'error', title: error.message });
            },
            undefined,
            'Loading Invoice'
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
                            tooltipClassName="inline-block px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 overflow-hidden text-ellipsis whitespace-nowrap"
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
                            tooltipClassName="inline-block px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 overflow-hidden text-ellipsis whitespace-nowrap"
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
                    const quantity = value ?? 0;
                    const unit = isDirect ? row.Level4SubMaterialUomCode : row.UomCode;

                    return (
                        <span className="inline-flex items-center rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 whitespace-nowrap">
                            {quantity} {unit || ""}
                        </span>
                    );
                }

            },
            {
                key: 'TotalReceivedMaterialQuantity',
                label: 'Received Quantity',
                width: '10',
                sortable: false,
                align: 'left',
                render: (value, row) => {
                    const quantity = value ?? 0;
                    const unit = isDirect ? row.Level4SubMaterialUomCode : row.UomCode;

                    return (
                        <span className="inline-flex items-center rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 whitespace-nowrap">
                            {quantity} {unit || ""}
                        </span>
                    );
                }
            },
        );

        return columns;
    }, [matrialRequisitionDetailGRNData]);

    const handleFieldChange = (field: keyof AddUpdateMaterialRequisitionInvoice, value: any) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: "" }));
        }
    };


    // DEBIT / CREDIT / RETENTION DETAILS

    const hasDebitNoteDocument = hasAnyDocumentFile(debitNoteURLFiles, debitNoteURL, removeDebitNoteUrls);

    const hasCreditNoteDocument = hasAnyDocumentFile(creditNoteURLFiles, creditNoteURL, removeCreditNoteUrls);

    // AMOUNT VALIDATION
    const hasDebitNoteAmount = Number(formData.DebitNoteAmount || 0) > 0;
    const hasCreditNoteAmount = Number(formData.CreditNoteAmount || 0) > 0;
    const hasRetentionAmount = Number(formData.RetentionAmount || 0) > 0;

    // NUMBER AND DATE VALIDATION
    const hasDebitNoteNumber = Boolean(formData.DebitNoteNumber?.trim());
    const hasDebitNoteDate = Boolean(formData.DebitNoteDate);

    const hasCreditNoteNumber = Boolean(formData.CreditNoteNumber?.trim());
    const hasCreditNoteDate = Boolean(formData.CreditNoteDate);

    // ACTIVE LOGIC
    const isDebitNoteActive =
        hasDebitNoteNumber ||
        hasDebitNoteDate ||
        hasDebitNoteAmount ||
        hasDebitNoteDocument;

    const isCreditNoteActive =
        hasCreditNoteNumber ||
        hasCreditNoteDate ||
        hasCreditNoteAmount ||
        hasCreditNoteDocument;

    // DISABLE LOGIC
    const isDebitNoteDisabled = isCreditNoteActive && !isDebitNoteActive;
    const isCreditNoteDisabled = isDebitNoteActive && !isCreditNoteActive;

    // AMOUNT CALCULATION
    const invoiceAmount = Number(formData.InvoiceAmount || 0);
    const debitNoteAmount = Number(formData.DebitNoteAmount || 0);
    const creditNoteAmount = Number(formData.CreditNoteAmount || 0);
    const retentionAmount = Number(formData.RetentionAmount || 0);

    // TOTAL ADJUSTMENT AMOUNT
    const totalAdjustmentAmount = debitNoteAmount + creditNoteAmount + retentionAmount;

    // PAYABLE AMOUNT
    const payableAmount = invoiceAmount - totalAdjustmentAmount;

    const maxDebitNoteAmount = Math.max(0, invoiceAmount - creditNoteAmount - retentionAmount);

    const maxCreditNoteAmount = Math.max(0, invoiceAmount - debitNoteAmount - retentionAmount);

    const maxRetentionAmount = Math.max(0, invoiceAmount - debitNoteAmount - creditNoteAmount);

    const maxInvoiceAmount = Math.max(
        0,
        Number(invoiceSummaryData?.POAmount ?? 0) -
        Number(invoiceSummaryData?.TotalInvoiceAmount ?? 0) +
        (!isAddMode ? Number(editInvoiceAmount ?? 0) : 0));

    const validateAddInvoiceForm = (): {

        isValid: boolean
        errors: { [key: string]: string }
    } => {
        const newErrors: { [key: string]: string } = {};

        if (!invoiceSummaryData) {
            newErrors.InvoiceAmount = "PO details are not available.";
        } else if (!formData.InvoiceAmount) {
            newErrors.InvoiceAmount = "Invoice Amount is required.";
        } else if (!Number.isFinite(Number(formData.InvoiceAmount)) || Number(formData.InvoiceAmount) <= 0) {
            newErrors.InvoiceAmount = "Invoice Amount must be greater than zero.";
        } else if (Number(formData.InvoiceAmount) > maxInvoiceAmount) {
            newErrors.InvoiceAmount = `Invoice Amount cannot be greater than ${formatCurrency(maxInvoiceAmount)}.`;
        }

        const invoiceDate = convert_date_yy_mm_dd_To_dd_mm_yyyy(formData.InvoiceDate ? new Date(formData.InvoiceDate) : undefined);
        const invoiceDueDate = convert_date_yy_mm_dd_To_dd_mm_yyyy(formData.InvoiceDueDate ? new Date(formData.InvoiceDueDate) : undefined);


        if (!formData.InvoiceDate) {
            newErrors.InvoiceDate = ' Invoice Date is required.';
        }
        if (!formData.InvoiceDueDate) {
            newErrors.InvoiceDueDate = ' Due Date is required.';

        } else if (formData?.InvoiceDate && formData.InvoiceDueDate && !isToDateGreaterOrEqualFromDate(invoiceDate, invoiceDueDate)) {
            newErrors.InvoiceDueDate = "Invoice Due Date must be greater than or equal to Invoice Date";
        }

        if (!formData.InvoiceNumber?.trim()) {
            newErrors.InvoiceNumber = "Invoice Number is required.";
        } else if (Number(formData.InvoiceNumber) === 0) {
            newErrors.InvoiceNumber = "Invoice Number must be greater than zero.";
        }


        if (!hasAnyDocumentFile(uploadInvoiceURLFiles, uploadInvoiceURL, removeUploadInvoiceUrls) && !hasAnyDocumentFile(performaInvoiceURLFiles, performaInvoiceURL, removePerformaInvoiceUrls)) {
            newErrors.UploadInvoiceURL = "Either Invoice or Proforma Invoice is required.";
            newErrors.PerformaInvoiceURL = "Either Proforma Invoice or Invoice is required.";
        }
        // DEBIT AND CREDIT NOTE MUTUAL VALIDATION

        if (isDebitNoteActive && isCreditNoteActive) {
            newErrors.DebitNoteAmount = "Debit Note and Credit Note cannot be added together.";

            newErrors.CreditNoteAmount = "Debit Note and Credit Note cannot be added together.";
        }

        // DEBIT NOTE VALIDATION

        if (isDebitNoteActive) {

            const debitNoteDate = convert_date_yy_mm_dd_To_dd_mm_yyyy(formData.DebitNoteDate ? new Date(formData.DebitNoteDate) : undefined);

            if (!hasDebitNoteNumber) {
                newErrors.DebitNoteNumber = "Debit Note Number is required.";
            }

            if (!hasDebitNoteDate) {
                newErrors.DebitNoteDate = "Debit Note Date is required.";
            } else if (formData.InvoiceDate && formData.DebitNoteDate && (!isToDateGreaterOrEqualFromDate(invoiceDate, debitNoteDate))) {
                newErrors.DebitNoteDate = "Debit Note Date must be greater than Invoice Date.";
            }

            if (!hasDebitNoteAmount) {
                newErrors.DebitNoteAmount = "Debit Note Amount is required.";
            }

            if (!hasDebitNoteDocument) {
                newErrors.DebitNoteURL = "Debit Note Document is required.";
            }
        }

        // CREDIT NOTE VALIDATION


        if (isCreditNoteActive) {

            const creditNoteDate = convert_date_yy_mm_dd_To_dd_mm_yyyy(formData.CreditNoteDate ? new Date(formData.CreditNoteDate) : undefined);

            if (!hasCreditNoteNumber) {
                newErrors.CreditNoteNumber = "Credit Note Number is required.";
            }

            if (!hasCreditNoteDate) {
                newErrors.CreditNoteDate = "Credit Note Date is required.";
            } else if (formData.InvoiceDate && formData.CreditNoteDate && (!isToDateGreaterOrEqualFromDate(invoiceDate, creditNoteDate))) {
                newErrors.CreditNoteDate = "Credit Note Date must be greater than Invoice Date.";
            }

            if (!hasCreditNoteAmount) {
                newErrors.CreditNoteAmount = "Credit Note Amount is required.";
            }

            if (!hasCreditNoteDocument) {
                newErrors.CreditNoteURL = "Credit Note Document is required.";
            }
        }




        if (debitNoteAmount > invoiceAmount) {
            newErrors.DebitNoteAmount = "Debit Note Amount cannot be greater than Invoice Amount.";
        }

        if (creditNoteAmount > invoiceAmount) {
            newErrors.CreditNoteAmount = "Credit Note Amount cannot be greater than Invoice Amount.";
        }

        if (retentionAmount > invoiceAmount) {
            newErrors.RetentionAmount = "Retention Amount cannot be greater than Invoice Amount.";
        }


        if (totalAdjustmentAmount > invoiceAmount) {

            const message = "Total Invoice Adjustment Amount cannot be greater than Invoice Amount.";

            if (hasDebitNoteAmount && !newErrors.DebitNoteAmount) {
                newErrors.DebitNoteAmount = message;
            }

            if (hasCreditNoteAmount && !newErrors.CreditNoteAmount) {
                newErrors.CreditNoteAmount = message;
            }

            if (hasRetentionAmount && !newErrors.RetentionAmount) {
                newErrors.RetentionAmount = message;
            }
        }

        return {
            isValid: Object.keys(newErrors).length === 0,
            errors: newErrors
        };
    };

    const PushAddUpdateInvoiceData = (): FormData => {

        const fd = new FormData();

        fd.append("MaterialRequisitionInvoiceId", formData.MaterialRequisitionInvoiceId.toString());
        fd.append("MaterialRequisitionId", Number(currentMaterialRequisitionId).toString());
        fd.append("Uniquekey", formData.Uniquekey ?? "");
        fd.append("ProjectId", projectId!.toString());
        fd.append("VendorId", Number(materialRequisitionGRNData?.VendorId).toString());
        fd.append("POSystemGeneratedCode", materialRequisitionGRNData?.POSystemGeneratedCode ?? "");
        fd.append("InvoiceNumber", formData.InvoiceNumber ?? "");
        fd.append("InvoiceDate", formData.InvoiceDate ?? "");
        fd.append("InvoiceDueDate", formData.InvoiceDueDate ?? "");
        fd.append("InvoiceAmount", formData.InvoiceAmount.toString());
        fd.append("Remarks", formData.Remarks ?? "");
        fd.append("MaterialRequisitionGRNId", Number(MaterialRequisitionGRNId)!.toString());

        // DEBIT NOTE
        fd.append("DebitNoteNumber", formData.DebitNoteNumber ?? "");
        fd.append("DebitNoteDate", formData.DebitNoteDate ?? "");
        fd.append("DebitNoteAmount", Number(formData.DebitNoteAmount || 0).toString());

        // CREDIT NOTE
        fd.append("CreditNoteNumber", formData.CreditNoteNumber ?? "");
        fd.append("CreditNoteDate", formData.CreditNoteDate ?? "");
        fd.append("CreditNoteAmount", Number(formData.CreditNoteAmount || 0).toString());

        // RETENTION
        fd.append("RetentionAmount", Number(formData.RetentionAmount || 0).toString());

        uploadInvoiceURLFiles.forEach((file) => {
            if (file instanceof File) {
                fd.append("UploadInvoiceURL", file);
            }
        });

        fd.append("RemoveUploadInvoiceURL", removeUploadInvoiceUrls.join(","));

        performaInvoiceURLFiles.forEach((file) => {
            if (file instanceof File) {
                fd.append("PerformaInvoiceURL", file);
            }
        });

        fd.append("RemovePerformaInvoiceURL", removePerformaInvoiceUrls.join(","));

        measurementReportURLFiles.forEach((file) => {
            if (file instanceof File) {
                fd.append("MeasurementReportURL", file);
            }
        });

        fd.append("RemoveMeasurementReportURL", removeMeasurementReportUrls.join(","));

        debitNoteURLFiles.forEach((file) => {
            if (file instanceof File) {
                fd.append("DebitNoteURL", file);
            }
        });

        fd.append("RemoveDebitNoteURL", removeDebitNoteUrls.join(","));

        creditNoteURLFiles.forEach((file) => {
            if (file instanceof File) {
                fd.append("CreditNoteURL", file);
            }
        });

        fd.append("RemoveCreditNoteURL", removeCreditNoteUrls.join(","));

        return fd;
    };

    const handleAddUpdateInvoice = async () => {
        setErrors({});

        const validation = validateAddInvoiceForm();
        if (!validation.isValid) {
            setErrors(validation.errors);
            return;
        }
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,

            async () => {
                const payload = PushAddUpdateInvoiceData();

                const response = await materialRequisitionInvoiceService.apiCallAddUpdateMaterialRequisitionInvoice(payload);

                if (E.isRight(response)) {

                    addToast({ type: "success", title: response.right.SuccessMessage[0] });

                    navigate("/materialRequisition/view", {
                        state: { activeTab: "Invoice" }
                    });
                    setEditInvoiceAmount(0);
                    setPerformaInvoiceURLL('');
                    setUploadInvoiceURL('');
                    setMeasurementReportURL('');

                    setDebitNoteURL('');
                    setCreditNoteURL('');

                    setDebitNoteURLFiles([]);
                    setCreditNoteURLFiles([]);

                    SetRemoveDebitNoteUrls([]);
                    SetRemoveCreditNoteUrls([]);

                } else {
                    addToast({ type: "error", title: response.left?.message });
                }
                return response;
            },
            undefined,
            (error: any) => {
                addToast({ type: 'error', title: error.message });
            },
            undefined,
            'Create Invoice'
        );
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-300 p-6">
            <Loader loading={isLoading} title={loadingMessage}>{" "} <div></div>{" "}</Loader>

            <div className="pb-4">
                <HeaderActionBar
                    subTitleText={`Create Invoice : ${listState.systemGeneratedCode ?? "-"}`}
                    subSubTitleText={listState?.projectName ?? "-"}
                    subSubSubTitleText={listState.materialRequisitionStatus ?? ''}
                    cancelText="Cancel"
                    EditText="Edit"
                    onCancel={() =>
                        navigate("/materialRequisition/view", {
                            state: { activeTab: "Invoice" }
                        })}
                />
            </div>

            <div className="gap-x-4 bg-[#EFF6FF] rounded-lg  border border-gray-300 p-4 mb-4">
                <div className="lg:col-span-5 pb-3">

                    <div className="mb-5">
                        <h3 className="text-sm font-semibold text-gray-700 border-b border-gray-200 pb-2 mb-3">
                            Vendor Details
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <FieldItem
                                label="Vendor Name"
                                value={invoiceSummaryData?.FinalVendor}
                            />

                            <FieldItem
                                label="Vendor Company"
                                value={invoiceSummaryData?.FinalVendorCompanyName}
                            />

                            <FieldItem
                                label="Mobile Number"
                                value={`${invoiceSummaryData?.FinalVendorMobileNumberCountryCode ?? "+91"} ${invoiceSummaryData?.FinalVendorMobileNumber ?? ""}`}
                            />

                            <FieldItem
                                label="GST Number"
                                value={invoiceSummaryData?.FinalVendorGSTNumber}
                            />
                            <FieldItem label="Bank Name" value={invoiceSummaryData?.FinalVendorBankName} />

                            <FieldItem label="Account Number" value={invoiceSummaryData?.FinalVendorAccountNumber} />

                            <FieldItem label="IFSC Code" value={invoiceSummaryData?.FinalVendorIFSCCode} />

                            <FieldItem
                                label="Cancelled Cheque"
                                value={invoiceSummaryData?.FinalVendorCancelledChequeURL ? "View Document" : "-"}
                                urls={invoiceSummaryData?.FinalVendorCancelledChequeURL}
                                isIcon
                            />
                        </div>
                    </div>

                    <div className="mb-5">
                        <h3 className="text-sm font-semibold text-gray-700 border-b border-gray-200 pb-2 mb-3">
                            PO Amount Details (₹)
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

                            <FieldItem label="PO Code" value={invoiceSummaryData?.POSystemGeneratedCode} urls={invoiceSummaryData?.PurchaseOrderURL ?? ""} isIcon />

                            <FieldItem
                                label="Total (₹)"
                                value={formatCurrency(invoiceSummaryData?.POAmount)}
                            />

                            <FieldItem
                                label="Paid (₹)"
                                value={formatCurrency(invoiceSummaryData?.POPaidAmount)}
                            />

                            <FieldItem
                                label="Pending (₹)"
                                value={formatCurrency(invoiceSummaryData?.POPendingAmount)}
                            />
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-gray-700 border-b border-gray-200 pb-2 mb-3">
                            Invoice Details  (₹)
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <FieldItem
                                label="Total (₹)"
                                value={formatCurrency(invoiceSummaryData?.TotalInvoiceAmount)}
                            />

                            <FieldItem
                                label="Paid (₹)"
                                value={formatCurrency(invoiceSummaryData?.TotalAmountPaid)}
                            />

                            <FieldItem
                                label="Pending(₹)"
                                value={formatCurrency(invoiceSummaryData?.RemainingInvoiceAmount)}
                            />

                            <FieldItem
                                label="Credit Note (₹)"
                                value={formatCurrency(invoiceSummaryData?.TotalCreditNoteAmount)}
                            />

                            <FieldItem
                                label="Debit Note (₹)"
                                value={formatCurrency(invoiceSummaryData?.TotalDebitNoteAmount)}
                            />


                            <FieldItem
                                label="Retention (₹)"
                                value={formatCurrency(invoiceSummaryData?.TotalRetentionAmount)}
                            />
                        </div>
                    </div>

                </div>
            </div>

            <div className="gap-x-4 bg-[#EFF6FF] rounded-lg  border border-gray-300 p-4 mb-4">
                <div className="lg:col-span-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <FieldItem label="GRN Code" value={materialRequisitionGRNData?.SystemGeneratedCode || '-'} />
                        <FieldItem label="Challan Number" value={materialRequisitionGRNData?.ChallanNumber || '-'} />
                        <FieldItem label="Challan" urls={materialRequisitionGRNData?.UploadChallanURL} isIcon isSetValue={false} />
                        <FieldItem label="Vehicle Number" value={materialRequisitionGRNData?.VehicleNumber || '-'} />
                        <FieldItem label="Proof Of Document" urls={materialRequisitionGRNData?.ProofOfDocumentURL} isIcon isSetValue={false} />
                        {materialRequisitionGRNData?.Remarks?.trim() ? (<FieldInfoTooltip label="Remarks" value={materialRequisitionGRNData.Remarks} />) : (<FieldItem label="Remarks" value="-" />)}


                    </div>
                </div>

                <div className="pt-5">

                    <DataTableWithHeadColor
                        columns={MatrialRequisitionDetailColumns}
                        data={matrialRequisitionDetailGRNData}
                        emptyMessage="No Material Requisition Details Found"
                        fixedHeight={true}
                        recordsPerPage={3}
                        className="flex-1"
                    />
                </div>
            </div>

            <div className="gap-x-4 bg-white p-4">
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-300 pb-2">Invoice Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                        <div>
                            <Input
                                type="text"
                                required
                                label='Invoice Number'
                                value={formData.InvoiceNumber ?? ""}
                                onChange={(e) => handleFieldChange("InvoiceNumber", e.target.value)}
                                placeholder="Enter Invoice Number"
                                maxLength={25}
                                error={errors.InvoiceNumber}
                            />
                        </div>

                        <div>
                            <DatePickerInput
                                label="Invoice Date"
                                value={formatDate_dd_mm_yyyy(formData.InvoiceDate)}
                                onChange={(val) => handleFieldChange('InvoiceDate', convert_dd_mm_yyyy_To_Yyyy_mm_dd(val))}
                                required
                                error={errors.InvoiceDate}
                            />
                        </div>



                        <div>
                            <DatePickerInput
                                label="Due Date"
                                value={formatDate_dd_mm_yyyy(formData.InvoiceDueDate)}
                                onChange={(val) => handleFieldChange('InvoiceDueDate', convert_dd_mm_yyyy_To_Yyyy_mm_dd(val))}
                                required
                                error={errors.InvoiceDueDate}
                            />
                        </div>

                        <div>
                            <Input
                                type="text"
                                required
                                label='Invoice Amount (₹)'
                                value={formData.InvoiceAmount ?? ""}
                                onChange={(e) => {
                                    const value = filterNumbersWithDecimal(e.target.value);

                                    const totalRequisitionAmount = Number(invoiceSummaryData?.POAmount ?? 0);

                                    const totalInvoiceAmount = Number(invoiceSummaryData?.TotalInvoiceAmount ?? 0);

                                    const currentInvoiceAmount = Number(editInvoiceAmount);

                                    const maxInvoiceAmount = Number(formData.MaterialRequisitionInvoiceId) > 0 ? totalRequisitionAmount - totalInvoiceAmount + currentInvoiceAmount : totalRequisitionAmount - totalInvoiceAmount;

                                    if (Number(value) <= maxInvoiceAmount) {
                                        handleFieldChange("InvoiceAmount", value);
                                    }
                                }}

                                placeholder="Enter Invoice Amount"
                                rightIcon="(₹)"
                                max={Number(formData.MaterialRequisitionInvoiceId) > 0 ? (Number(invoiceSummaryData?.POAmount ?? 0) - Number(invoiceSummaryData?.TotalInvoiceAmount ?? 0) + Number(editInvoiceAmount))
                                    : (Number(invoiceSummaryData?.POAmount ?? 0) - Number(invoiceSummaryData?.TotalInvoiceAmount ?? 0))}
                                error={errors.InvoiceAmount}
                            />
                        </div>
                        {/* TOTAL ADJUSTMENT AMOUNT */}
                        <div>
                            <Input
                                type="text"
                                label="Total Adjustment Amount (₹)"
                                value={formatCurrency(totalAdjustmentAmount) || "0"}
                                rightIcon="(₹)"
                                disabled={true}
                            />
                        </div>

                        {/* PAYABLE AMOUNT */}
                        <div>
                            <Input
                                type="text"
                                label="Payable Amount (₹)"
                                value={formatCurrency(payableAmount) || "0"}
                                rightIcon="(₹)"
                                disabled={true}
                            />
                        </div>

                        <div>
                            <MultiFilePicker
                                label="Upload Invoice"
                                placeholder="Select Invoice"
                                required={!hasAnyDocumentFile(performaInvoiceURLFiles, performaInvoiceURL, removePerformaInvoiceUrls)}
                                error={errors.UploadInvoiceURL}
                                value={uploadInvoiceURLFiles}
                                onChange={setUploadInvoiceURLFiles}
                                availableFilesURL={uploadInvoiceURL ?? ""}
                                allowedTypes={["image/jpeg", "image/png", "image/jpg", "application/pdf"]}
                                maxFiles={5}
                                onRemoveExisting={(url) => {
                                    SetRemoveUploadInvoiceUrls((prev) => [...prev, url]);
                                }}
                            />
                        </div>

                        <div>
                            <MultiFilePicker
                                label="Proforma Invoice"
                                placeholder="Select Proforma Invoice"
                                required={!hasAnyDocumentFile(uploadInvoiceURLFiles, uploadInvoiceURL, removeUploadInvoiceUrls)}
                                error={errors.PerformaInvoiceURL}
                                value={performaInvoiceURLFiles}
                                onChange={setPerformaInvoiceURLFiles}
                                availableFilesURL={performaInvoiceURL ?? ""}
                                allowedTypes={["image/jpeg", "image/png", "image/jpg", "application/pdf"]}
                                maxFiles={5}
                                onRemoveExisting={(url) => {
                                    SetRemovePerformaInvoiceUrls((prev) => [...prev, url]);
                                }}
                            />
                        </div>

                        <div>
                            <MultiFilePicker
                                label="Measurement Report"
                                placeholder="Select Files"

                                error={errors.MeasurementReportURL}
                                value={measurementReportURLFiles}
                                onChange={setMeasurementReportURLFiles}
                                availableFilesURL={measurementReportURL ?? ""}
                                allowedTypes={["image/jpeg", "image/png", "image/jpg", "application/pdf"]}
                                maxFiles={5}
                                onRemoveExisting={(url) => {
                                    SetRemoveMeasurementReportUrls((prev) => [...prev, url]);
                                }}
                            />
                        </div>
                    </div>

                    <div className="space-y-4 pt-4">

                        <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-300 pb-2">
                            Invoice Adjustment Details
                        </h3>


                        <div className="border border-gray-200 rounded-lg p-4">

                            <h4 className="text-sm font-semibold text-gray-700 border-b border-gray-200 pb-2 mb-4">
                                Debit Note Details
                            </h4>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

                                {/* DEBIT NOTE NUMBER */}
                                <div>
                                    <Input
                                        type="text"
                                        label="Debit Note Number"
                                        value={formData.DebitNoteNumber ?? ""}
                                        required={isDebitNoteActive}
                                        disabled={isDebitNoteDisabled}
                                        onChange={(e) =>
                                            handleFieldChange("DebitNoteNumber", e.target.value)
                                        }
                                        placeholder="Enter Debit Note Number"
                                        maxLength={25}
                                        error={errors.DebitNoteNumber}
                                    />
                                </div>

                                {/* DEBIT NOTE DATE */}
                                <div>
                                    <DatePickerInput
                                        label="Debit Note Date"
                                        value={formatDate_dd_mm_yyyy(formData.DebitNoteDate)}
                                        required={isDebitNoteActive}
                                        disabled={isDebitNoteDisabled}
                                        onChange={(val) =>
                                            handleFieldChange(
                                                "DebitNoteDate",
                                                val ? convert_dd_mm_yyyy_To_Yyyy_mm_dd(val) : null
                                            )
                                        }
                                        error={errors.DebitNoteDate}
                                    />
                                </div>

                                {/* DEBIT NOTE AMOUNT */}
                                <div>
                                    <Input
                                        type="text"
                                        label="Debit Note Amount (₹)"
                                        value={formData.DebitNoteAmount ?? ""}
                                        required={isDebitNoteActive}
                                        disabled={isDebitNoteDisabled}
                                        onChange={(e) => {

                                            const value = filterNumbersWithDecimal(e.target.value);

                                            if (Number(value) <= maxDebitNoteAmount) {
                                                handleFieldChange("DebitNoteAmount", value);
                                            }
                                        }}
                                        max={maxDebitNoteAmount}
                                        placeholder="Enter Debit Note Amount"
                                        rightIcon="(₹)"
                                        error={errors.DebitNoteAmount}
                                    />
                                </div>

                                {/* DEBIT NOTE DOCUMENT */}
                                <div>
                                    <MultiFilePicker
                                        label="Debit Note Document"
                                        placeholder="Select Debit Note"
                                        required={isDebitNoteActive}
                                        disabled={isDebitNoteDisabled}
                                        error={errors.DebitNoteURL}
                                        value={debitNoteURLFiles}
                                        onChange={setDebitNoteURLFiles}
                                        availableFilesURL={debitNoteURL ?? ""}
                                        allowedTypes={[
                                            "image/jpeg",
                                            "image/png",
                                            "image/jpg",
                                            "application/pdf"
                                        ]}
                                        maxFiles={5}
                                        onRemoveExisting={(url) => {
                                            SetRemoveDebitNoteUrls((prev) => [...prev, url]);
                                        }}
                                    />
                                </div>

                            </div>
                        </div>

                        {/* CREDIT NOTE DETAILS */}
                        <div className="border border-gray-200 rounded-lg p-4">

                            <h4 className="text-sm font-semibold text-gray-700 border-b border-gray-200 pb-2 mb-4">
                                Credit Note Details
                            </h4>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

                                {/* CREDIT NOTE NUMBER */}
                                <div>
                                    <Input
                                        type="text"
                                        label="Credit Note Number"
                                        value={formData.CreditNoteNumber ?? ""}
                                        required={isCreditNoteActive}
                                        disabled={isCreditNoteDisabled}
                                        onChange={(e) =>
                                            handleFieldChange("CreditNoteNumber", e.target.value)
                                        }
                                        placeholder="Enter Credit Note Number"
                                        maxLength={25}
                                        error={errors.CreditNoteNumber}
                                    />
                                </div>

                                {/* CREDIT NOTE DATE */}
                                <div>
                                    <DatePickerInput
                                        label="Credit Note Date"
                                        value={formatDate_dd_mm_yyyy(formData.CreditNoteDate)}
                                        required={isCreditNoteActive}
                                        disabled={isCreditNoteDisabled}
                                        onChange={(val) =>
                                            handleFieldChange(
                                                "CreditNoteDate",
                                                val ? convert_dd_mm_yyyy_To_Yyyy_mm_dd(val) : null
                                            )
                                        }
                                        error={errors.CreditNoteDate}
                                    />
                                </div>

                                {/* CREDIT NOTE AMOUNT */}
                                <div>
                                    <Input
                                        type="text"
                                        label="Credit Note Amount (₹)"
                                        value={formData.CreditNoteAmount ?? ""}
                                        required={isCreditNoteActive}
                                        disabled={isCreditNoteDisabled}
                                        onChange={(e) => {

                                            const value = filterNumbersWithDecimal(e.target.value);

                                            if (Number(value) <= maxCreditNoteAmount) {
                                                handleFieldChange("CreditNoteAmount", value);
                                            }
                                        }}
                                        max={maxCreditNoteAmount}
                                        placeholder="Enter Credit Note Amount"
                                        rightIcon="(₹)"
                                        error={errors.CreditNoteAmount}
                                    />
                                </div>

                                {/* CREDIT NOTE DOCUMENT */}
                                <div>
                                    <MultiFilePicker
                                        label="Credit Note Document"
                                        placeholder="Select Credit Note"
                                        required={isCreditNoteActive}
                                        disabled={isCreditNoteDisabled}
                                        error={errors.CreditNoteURL}
                                        value={creditNoteURLFiles}
                                        onChange={setCreditNoteURLFiles}
                                        availableFilesURL={creditNoteURL ?? ""}
                                        allowedTypes={[
                                            "image/jpeg",
                                            "image/png",
                                            "image/jpg",
                                            "application/pdf"
                                        ]}
                                        maxFiles={5}
                                        onRemoveExisting={(url) => {
                                            SetRemoveCreditNoteUrls((prev) => [...prev, url]);
                                        }}
                                    />
                                </div>

                            </div>
                        </div>

                        {/* RETENTION DETAILS */}
                        <div className="border border-gray-200 rounded-lg p-4">

                            <h4 className="text-sm font-semibold text-gray-700 border-b border-gray-200 pb-2 mb-4">
                                Retention Details
                            </h4>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

                                <div>
                                    <Input
                                        type="text"
                                        label="Retention Amount (₹)"
                                        value={formData.RetentionAmount ?? ""}
                                        onChange={(e) => {

                                            const value = filterNumbersWithDecimal(e.target.value);

                                            if (Number(value) <= maxRetentionAmount) {
                                                handleFieldChange("RetentionAmount", value);
                                            }
                                        }}
                                        max={maxRetentionAmount}
                                        placeholder="Enter Retention Amount"
                                        rightIcon="(₹)"
                                        error={errors.RetentionAmount}
                                    />
                                </div>

                            </div>
                        </div>

                    </div>
                    <div>
                        <TextArea

                            label='Remarks'
                            value={formData.Remarks ?? ""}
                            onChange={(e) => handleFieldChange("Remarks", e.target.value)}
                            placeholder="Enter Remarks"
                            error={errors.Remarks}
                        />
                    </div>

                </div>
            </div>

            <BottomActionBar
                cancelText="Cancel"
                saveText={formData.MaterialRequisitionInvoiceId ? "Update" : "Add"}
                onCancel={() => navigate("/materialRequisition/view", {
                    state: { activeTab: "Invoice" }
                })}
                canAction={canAddInvoice}
                onSave={() => {
                    handleAddUpdateInvoice();
                }}
                isLoading={isLoading}
            />
        </div>
    )
}
export default AddUpdateInvoice;