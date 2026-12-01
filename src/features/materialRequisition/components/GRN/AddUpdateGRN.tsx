import { Loader } from "@/core/utils/loader"
import { useState, useEffect, useMemo } from "react";
import { useToast } from "@/core/hooks/useToast";
import * as E from "fp-ts/Either";
import MultiFilePicker from "@/ui/components/ImagePicker/MultiFilePicker";
import { TextArea } from "@/ui/components/forms/Textarea";
import BottomActionBar from "@/ui/components/forms/BottomActionBar";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { runApiWithLoader } from "@/core/utils/apiLoaderHelper";
import { Input } from "@/ui/components/forms/Input";
import type { AddUpdateMaterialRequisitionGRNRequest, FilterWithPaginationMaterialRequisitionGRN, MaterialRequisitionDetailGRN } from "@/features/materialRequisition/models/MaterialRequisitionGRNModel";
import { materialRequisitionGRNService } from "@/features/materialRequisition/services/MaterialRequisitionGRNService";
import { useMaterialRequisitionListState } from "@/features/materialRequisition/context/MaterialRequisitionListStateContext";
import { filterChallanNumber, filterNumbersWithDecimal, hasAnyDocumentFile, isValidVehicleNumber } from "@/core/utils/fileValidation";
import type { TableColumn } from "@/ui/components/DataTable/DataTable";
import TooltipText from "@/ui/components/Tooltip/TooltipText";
import { formatDate_dd_MonthName_yy, formatDate_dd_MonthName_yy_hh_mm } from "@/core/utils/dateFormat";
import { CustomTable } from "@/ui/components/DataTable/CustomTable";
import type { MaterialRequisitionDetailData } from "../../models/MaterialRequisitionModel";
import { LocalStorageHelper } from "@/core/utils/localStorageHelper";
import HeaderActionBar from "@/ui/components/forms/HeaderActionBar";
import { Copy, Info } from "lucide-react";
import { Button } from "@/ui/components/forms";
import { copyToClipboard } from "@/core/utils/comman";
import MultiImageViewer from "@/ui/components/ImageViewer/ImageViewer";
import { parseDocumentUrls } from "@/core/utils/documentUtils";

const initialFormStateMaterialRequisition = (): AddUpdateMaterialRequisitionGRNRequest => ({
    MaterialRequisitionId: 0,
    Remarks: '',
    Uniquekey: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    ProjectId: 0,
    VendorId: 0,
    POSystemGeneratedCode: "",
    MaterialRequisitionGRNId: 0,
    ChallanNumber: "",
    VehicleNumber: null,
    UploadChallanURL: null,
    RemoveUploadChallanURL: "",
    ProofOfDocumentURL: null,
    RemoveProofOfDocumentURL: "",
    MaterialRequisitionDetailGRNJSON: ""
})

export const AddUpdateGRN = () => {

    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const { addToast } = useToast();
    const [materialList, setMaterialList] = useState<MaterialRequisitionDetailGRN[]>([]);
    const [formData, setFormData] = useState<AddUpdateMaterialRequisitionGRNRequest>(() => initialFormStateMaterialRequisition())

    const [uploadChallanFiles, setUploadChallanFiles] = useState<(File | string)[]>([]);
    const [removedUploadChallanUrls, setRemovedUploadChallanUrls] = useState<string[]>([]);
    const [uploadChallanURL, setuploadChallanURL] = useState<string>();

    const [proofOfDocumentFiles, setProofOfDocumentFiles] = useState<(File | string)[]>([]);
    const [removedProofOfDocumentUrls, setRemovedProofOfDocumentUrls] = useState<string[]>([]);
    const [proofOfDocumentURL, setProofOfDocumentURL] = useState<string>();
    const [errors, setErrors] = useState<{ [k: string]: string }>({});
    const navigate = useNavigate();
    const [selectedVendorId, setSelectedVendorId] = useState<number | null>(null);

    const [selectedPoSystemGenerateCode, setSelectedPoSystemGenerateCode] = useState<string>("");


    const { MaterialRequisitionId, MaterialRequisitionGRNId, } = useParams<{
        MaterialRequisitionId?: string; MaterialRequisitionGRNId?: string;
    }>();

    const { listState } = useMaterialRequisitionListState();
    const projectId = listState.projectId;

    const currentMaterialRequisitionId = MaterialRequisitionId ? Number(MaterialRequisitionId) : listState.materialRequisitionId;
    const currentUniquekey = listState.uniquekey;
    const employeeDepartmentMasterId = LocalStorageHelper.getStoredEmployeeData()?.DepartmentMasterId;
    const canAction = Number(employeeDepartmentMasterId) === Number(listState.departmentMasterId);

    const materialRequisitionGRNId = MaterialRequisitionGRNId ? Number(MaterialRequisitionGRNId) : 0;
    const isAddMode = materialRequisitionGRNId === 0;

    const location = useLocation();

    const { materialRequisitionDetailData = [], } = location.state ?? {};

    const [grnQuantityInputs, setGRNQuantityInputs] = useState<Record<string, string>>({});

    useEffect(() => {
        if (materialRequisitionDetailData.length > 0) {

            const filterMatrialRequisitionDetail = materialRequisitionDetailData.filter((item: MaterialRequisitionDetailData) => item.ApprovalStatus?.trim().toUpperCase() === "APPROVED" && item.PurchaseOrderURL?.trim());

            setMaterialList(filterMatrialRequisitionDetail as MaterialRequisitionDetailGRN[]);
        }
    }, [materialRequisitionDetailData]);

    useEffect(() => {
        if (!isAddMode) {
            loadMaterialRequisitionGRN();
        }
    }, [currentMaterialRequisitionId]);

    const loadMaterialRequisitionGRN = async () => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {
                const params: FilterWithPaginationMaterialRequisitionGRN = {
                    MaterialRequisitionId: currentMaterialRequisitionId,
                    Uniquekey: currentUniquekey,
                    ProjectId: Number(projectId),
                    MaterialRequisitionGRNId: materialRequisitionGRNId,
                };

                const response = await materialRequisitionGRNService.apiCallPullMaterialRequisitionGRN(params);

                if (E.isRight(response)) {
                    const e = response.right.Data?.[0];

                    if (e) {
                        setFormData(prev => ({
                            ...prev,
                            MaterialRequisitionId: e.MaterialRequisitionId ?? currentMaterialRequisitionId,
                            MaterialRequisitionGRNId: e.MaterialRequisitionGRNId ?? materialRequisitionGRNId,
                            Uniquekey: e.Uniquekey ?? prev.Uniquekey,
                            ProjectId: e.ProjectId ?? Number(projectId),
                            VendorId: e.VendorId ?? 0,
                            ChallanNumber: e.ChallanNumber ?? "",
                            Remarks: e.Remarks ?? "",
                            VehicleNumber: e.VehicleNumber ?? "",
                            POSystemGeneratedCode: e.POSystemGeneratedCode ?? "",
                        }));

                        setSelectedVendorId(Number(e.VendorId));
                        setSelectedPoSystemGenerateCode(e.POSystemGeneratedCode ?? "");

                        setMaterialList(
                            (e.MaterialRequisitionDetailGRNData ?? []).map(item => {
                                const Detail = materialRequisitionDetailData.find(
                                    (detail: any) =>
                                        detail.MaterialRequisitionDetailId === item.MaterialRequisitionDetailId
                                );

                                return {
                                    MaterialMasterId: Detail?.MaterialMasterId ?? 0,
                                    MaterialName: item.MaterialName ?? Detail?.MaterialName ?? "",
                                    SubMaterialName: item.SubMaterialName ?? Detail?.SubMaterialName ?? "",
                                    SubMaterialMasterId: Detail?.SubMaterialMasterId ?? 0,
                                    MaterialQuantity: item.MaterialQuantity ?? Detail?.MaterialQuantity ?? 0,
                                    UomMasterId: Detail?.UomMasterId ?? 0,
                                    UomCode: item.UomCode ?? Detail?.UomCode ?? "",
                                    RequiredDate: item.RequiredDate ?? Detail?.RequiredDate ?? "",
                                    MaterialReceivedQuantityTillDate: Number(Detail?.TotalReceivedQuantityByRequisition ?? 0) - Number(Detail?.TotalReceivedMaterialQuantity ?? 0),
                                    LevelId1: Detail?.LevelId1 ?? 0,
                                    Level1Name: Detail?.Level1Name ?? "",
                                    LevelId2: Detail?.LevelId2 ?? 0,
                                    Level2Name: Detail?.Level2Name ?? "",
                                    LevelId3: Detail?.LevelId3 ?? 0,
                                    Level3Name: Detail?.Level3Name ?? "",
                                    LevelId4: Detail?.LevelId4 ?? 0,
                                    Level4Name: Detail?.Level4Name ?? "",
                                    Level4SubMaterialUomCode: Detail?.Level4SubMaterialUomCode ?? "",
                                    Level4SubMaterialUom: Detail?.Level4SubMaterialUom ?? "",
                                    MaterialRequisitionType: Detail?.MaterialRequisitionType ?? "",
                                    TotalReceivedMaterialQuantity: item.TotalReceivedMaterialQuantity ?? 0,
                                    QualityAnalystRemark: item.QualityAnalystRemark ?? "",
                                    MaterialRequisitionDetailGRNId: item.MaterialRequisitionDetailGRNId ?? 0,
                                    MaterialRequisitionDetailId: item.MaterialRequisitionDetailId ?? 0,
                                    IsTolerant: Detail?.IsTolerant ?? false,
                                    TolerancePercentage: Detail?.TolerancePercentage ?? 0,
                                    TotalReceivedQuantityByRequisition: Detail.TotalReceivedQuantityByRequisition ?? 0,
                                    VendorId: Detail.VendorId ?? 0,
                                    VendorCompanyName: Detail.VendorCompanyName ?? "",
                                    VendorName: Detail.VendorName ?? "",
                                    PurchaseOrderURL: Detail.PurchaseOrderURL ?? "",
                                    POSystemGeneratedCode: Detail.POSystemGeneratedCode ?? "",
                                    MaterialRequisitionPurchaseOrderId: Detail.MaterialRequisitionPurchaseOrderId ?? 0,
                                    PurchaseOrderCreatedBy: Detail.PurchaseOrderCreatedBy ?? new Date(),
                                    PurchaseOrderCreatedDate: Detail.PurchaseOrderCreatedDate ?? new Date(),

                                };
                            }));

                        setuploadChallanURL(e.UploadChallanURL ?? "");
                        setUploadChallanFiles([]);
                        setRemovedUploadChallanUrls([]);

                        setProofOfDocumentURL(e.ProofOfDocumentURL ?? "");
                        setProofOfDocumentFiles([]);
                        setRemovedProofOfDocumentUrls([]);
                    }
                } else {
                    addToast({ type: "error", title: response.left.message, });
                }

                return response;
            },
            undefined,
            (error: any) => {
                addToast({ type: "error", title: error.message, });
            },
            undefined,
            "Loading GRN Data"
        );
    };

    const validateMaterialRequisitionGRNForm = (): {
        isValid: boolean
        errors: { [key: string]: string }

    } => {
        const newErrors: { [key: string]: string } = {};

        if (formData.VehicleNumber?.trim() && !isValidVehicleNumber(formData.VehicleNumber)) {
            newErrors.VehicleNumber = 'Invalid vehicle number format. Examples: MH12AB1234, 21 BH 0001 AA';
        }

        if (!formData.ChallanNumber) {
            newErrors.ChallanNumber = ' Challan Number is required.';
        }

        if (!hasAnyDocumentFile(uploadChallanFiles, uploadChallanURL, removedUploadChallanUrls)) {
            newErrors.UploadChallanFiles = "Challan is required.";
        }
        if (!hasAnyDocumentFile(proofOfDocumentFiles, proofOfDocumentURL, removedProofOfDocumentUrls)) {
            newErrors.ProofOfDocumentFiles = "Proof of document (Vehical Loading & Unloading Images) is required.";
        }

        return {
            isValid: Object.keys(newErrors).length === 0,
            errors: newErrors
        };
    };

    const PushMaterialRequisitionGRNFormData = (): FormData => {

        const form = new FormData();

        form.append('MaterialRequisitionId', String(currentMaterialRequisitionId ?? 0));
        form.append('Uniquekey', formData.Uniquekey || "3fa85f64-5717-4562-b3fc-2c963f66afa6");
        form.append('Remarks', formData.Remarks ?? '');
        form.append('ChallanNumber', formData.ChallanNumber);
        form.append('VehicleNumber', formData.VehicleNumber?.toUpperCase() ?? '');
        form.append('MaterialRequisitionGRNId', formData.MaterialRequisitionGRNId.toString());
        form.append('VendorId', String(selectedVendorId ?? 0));
        form.append('POSystemGeneratedCode', selectedPoSystemGenerateCode ?? "");

        const filtered = materialList.filter(item => Number(item.MaterialRequisitionDetailGRNId ?? 0) !== 0 || Number(item.TotalReceivedMaterialQuantity ?? 0) > 0).map(item => ({
            MaterialRequisitionDetailGRNId: item.MaterialRequisitionDetailGRNId ?? 0,
            MaterialRequisitionDetailId: item.MaterialRequisitionDetailId,
            MaterialRequisitionPurchaseOrderId: item.MaterialRequisitionPurchaseOrderId,
            TotalReceivedMaterialQuantity: item.TotalReceivedMaterialQuantity,
            QualityAnalystRemark: item.QualityAnalystRemark,
        }));

        form.append('MaterialRequisitionDetailGRNJSON', JSON.stringify(filtered));
        form.append("ProjectId", projectId!.toString());

        uploadChallanFiles.forEach(file => {
            if (file instanceof File) {
                form.append('UploadChallanURL', file);
            }
        });

        form.append('RemoveUploadChallanURL', removedUploadChallanUrls.join(','));

        proofOfDocumentFiles.forEach(file => {
            if (file instanceof File) {
                form.append('ProofOfDocumentURL', file);
            }
        });

        form.append('RemoveProofOfDocumentURL', removedProofOfDocumentUrls.join(','));
        return form;
    };

    const handleSave = async () => {


        setErrors({});

        const validation = validateMaterialRequisitionGRNForm();

        if (!validation.isValid) {
            setErrors(validation.errors);
            return;
        }

        const receivedMaterials = materialList.filter(item => Number(item.MaterialRequisitionDetailGRNId ?? 0) > 0 || Number(item.TotalReceivedMaterialQuantity ?? 0) > 0);

        if (receivedMaterials.length === 0) {
            addToast({ type: "error", title: "Please enter Received Quantity for at least one Material" });
            return;
        }

        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {

                const payload = PushMaterialRequisitionGRNFormData();

                const response = await materialRequisitionGRNService.apiCallToAddMaterialRequisitionGRN(payload);

                if (E.isRight(response)) {

                    addToast({ type: "success", title: response.right.SuccessMessage[0] });

                    navigate("/materialRequisition/view", {
                        state: { activeTab: "GRN" }
                    });

                } else {
                    addToast({ type: "error", title: response.left?.message });
                }
                return response;
            },
            undefined,
            (error: any) => {
                addToast({ type: "error", title: error?.message || 'Failed to save material requisition' });
            },
            undefined,
            isAddMode ? " Add GRN" : "Update GRN"
        );
    };

    const handleFieldChange = (field: keyof AddUpdateMaterialRequisitionGRNRequest, value: any) => {
        setFormData((prev) => ({ ...prev, [field]: value, }));
        setErrors((prev) => ({ ...prev, [field]: "", }));
    };

    const matrialRequisitionDetailColumns = useMemo<TableColumn[]>(() => {

        const isDirect = materialList?.[0]?.MaterialRequisitionType?.toUpperCase() === "DIRECT";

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
                    label: "Material / Sub Material",
                    align: "left",
                    width: "40",
                    render: (value, row) => (
                        <div className="flex flex-col items-start gap-0.5 w-max">

                            <span className="text-xs font-semibold text-slate-800">
                                {value || "-"}
                            </span>

                            {row.SubMaterialName && (
                                <span className="inline-block max-w-full rounded-sm bg-blue-50 px-1.5 py-0.5 text-[12px] leading-tight text-slate-500 whitespace-normal break-words">
                                    {row.SubMaterialName}

                                </span>
                            )}

                        </div>
                    )
                }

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
                key: "VendorName",
                label: "Vendor / Company Name",
                align: "left",
                width: "20",
                render: (value, row) => (
                    <div className="flex flex-col items-start gap-0.5">

                        <span className="text-xs font-semibold text-slate-800">
                            {value || "-"}
                        </span>

                        {row.VendorCompanyName && (
                            <span className="inline-block max-w-full rounded-sm bg-blue-50 px-1.5 py-0.5 text-[11px] leading-tight text-slate-500 whitespace-normal break-words">
                                {row.VendorCompanyName}
                            </span>
                        )}

                    </div>
                )
            },



            {
                key: "QuantityGroup",
                label: "Quantity",
                align: "center",

                children: [
                    {
                        key: "MaterialQuantity",
                        label: "Quantity & UOM",
                        align: "left",
                        width: "30",
                        render: (value, row) => {
                            const quantity = value ?? 0; const unit = isDirect ? row.Level4SubMaterialUomCode : row.UomCode;
                            return (
                                <span className="inline-flex items-center rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 whitespace-nowrap">
                                    {quantity} {unit || ""}
                                </span>
                            );
                        }
                    },
                    {
                        key: "MaterialReceivedQuantityTillDate",
                        label: "Received Till Date",
                        align: "left",
                        width: "30",
                        render: (value, row) => {

                            const originalReceivedQuantity = isAddMode ? 0 : Number(row.OriginalReceivedQuantity ?? 0);

                            const receivedTillDate = Math.max(0, Number(value ?? 0) - originalReceivedQuantity);

                            const uom = isDirect ? row.Level4SubMaterialUomCode : row.UomCode;

                            return `${receivedTillDate} ${uom ?? ""}`.trim();
                        }
                    },
                    {
                        key: "PendingQuantity",
                        label: "Pending",
                        width: "10",
                        sortable: false,
                        align: "left",
                        render: (_value, row) => {

                            const materialQuantity = Number(row.MaterialQuantity ?? 0);

                            const totalReceived = Number(row.MaterialReceivedQuantityTillDate ?? 0);

                            const originalReceivedQuantity = isAddMode ? 0 : Number(row.OriginalReceivedQuantity ?? 0);

                            const nowReceived = Number(row.TotalReceivedMaterialQuantity ?? 0);

                            const receivedTillDate = Math.max(0, totalReceived - originalReceivedQuantity);

                            const pendingQuantity = Math.max(0, materialQuantity - receivedTillDate - nowReceived);

                            const uom = isDirect ? row.Level4SubMaterialUomCode : row.UomCode;

                            return `${pendingQuantity.toFixed(2)} ${uom ?? ""}`.trim();
                        }
                    },
                    {
                        key: "TotalReceivedMaterialQuantity",
                        label: "Receiving Quantity",
                        align: "left",
                        width: "30",
                        render: (value: any, row) => {

                            const materialQuantity = Number(row.MaterialQuantity ?? 0);

                            const totalReceived = Number(row.MaterialReceivedQuantityTillDate ?? 0);

                            const originalReceivedQuantity = isAddMode ? 0 : Number(row.OriginalReceivedQuantity ?? 0);

                            const receivedTillDate = Math.max(0, totalReceived - originalReceivedQuantity);

                            const maxAllowedQuantity = Number(Math.max(0, materialQuantity - receivedTillDate).toFixed(2));

                            const isPendingQtyZero = maxAllowedQuantity <= 0;

                            const isOtherVendorSelected = selectedVendorId !== null && selectedVendorId !== Number(row.VendorId);

                            const isOtherVendorPoSelected = selectedPoSystemGenerateCode !== "" && selectedPoSystemGenerateCode !== row.POSystemGeneratedCode;

                            const quantityKey = `${row.MaterialRequisitionDetailId}-${row.VendorId}`;

                            return (
                                <Input
                                    label=""
                                    type="text"
                                    inputMode="decimal"
                                    value={grnQuantityInputs[quantityKey] ?? String(value ?? 0)}
                                    maxLength={9}
                                    disabled={isPendingQtyZero || isOtherVendorPoSelected || isOtherVendorSelected}
                                    onChange={(e) => {

                                        const raw = filterNumbersWithDecimal(e.target.value);

                                        const receivedQuantity = Number(raw);

                                        if (!Number.isFinite(receivedQuantity)) return;

                                        if (receivedQuantity > maxAllowedQuantity) {
                                            addToast({ type: "error", title: `Received Quantity cannot exceed ${maxAllowedQuantity.toFixed(2)}`, });
                                            return;
                                        }

                                        setGRNQuantityInputs(prev => ({ ...prev, [quantityKey]: raw }));

                                        if (receivedQuantity > 0) {
                                            setSelectedVendorId(Number(row.VendorId));
                                            setSelectedPoSystemGenerateCode(row.POSystemGeneratedCode)
                                        }

                                        const updatedList = materialList.map(item => {

                                            if (item.MaterialRequisitionDetailId === row.MaterialRequisitionDetailId && Number(item.VendorId) === Number(row.VendorId)) {
                                                return {
                                                    ...item,
                                                    TotalReceivedMaterialQuantity: receivedQuantity
                                                };
                                            }

                                            return item;
                                        });

                                        setMaterialList(updatedList);

                                        if (isAddMode) {
                                            const hasReceivedQuantity = updatedList.some(item => Number(item.TotalReceivedMaterialQuantity) > 0);

                                            if (!hasReceivedQuantity) {
                                                setSelectedVendorId(null);
                                                setSelectedPoSystemGenerateCode("");
                                            }
                                        }
                                    }}
                                    max={maxAllowedQuantity}
                                />
                            );
                        },
                    },
                ]
            },

            {
                key: 'POSystemGeneratedCode',
                label: 'PO Code',
                sortable: false,
                width: '20',
                fixed: 'left',
                align: 'left',
                render: (value) => {

                    if (!value?.trim()) {
                        return <span className="text-xs text-gray-400">-</span>;
                    }

                    return (
                        <div className="flex items-center gap-2">

                            <TooltipText
                                text={value || '-'}
                                maxWidth="180px"
                                tooltipThreshold={30}
                                tooltipClassName="inline-block px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 overflow-hidden text-ellipsis whitespace-nowrap" />

                            {value && (
                                <Button
                                    onClick={async (e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        const success = await copyToClipboard(value);
                                        if (success) {
                                            addToast({ type: 'success', title: `${value} Copied!` });
                                        }
                                    }}
                                    color="transparent"
                                    size="sm"
                                    style={{
                                        padding: '2px 6px',
                                        color: '#6B7280',
                                        cursor: 'pointer'
                                    }}
                                    title="Copy"
                                >
                                    <Copy className="h-3.5 w-3.5" />
                                </Button>
                            )}
                        </div>
                    );
                },
            },
            {
                key: "PurchaseOrderCreatedBy",
                label: "PO Created By / Date",
                sortable: false,
                width: "20",
                fixed: "left",
                align: "left",
                render: (value, row) => (
                    <div className="flex flex-col items-start gap-1">

                        <span className="text-xs font-semibold text-slate-800">
                            {value || "-"}
                        </span>

                        {row.PurchaseOrderCreatedDate && (
                            <span className="inline-block rounded-sm bg-blue-50 px-1.5 py-0.5 text-[11px] leading-tight text-slate-500">
                                {formatDate_dd_MonthName_yy_hh_mm(row.PurchaseOrderCreatedDate)}
                            </span>
                        )}

                    </div>
                ),
            },
            {
                key: "PurchaseOrderURL",
                label: "PO",
                width: "15",
                sortable: false,
                align: "left",


                render: (_value: string, row: any) => {

                    return (
                        <div className="flex items-center gap-2">

                            <MultiImageViewer
                                images={parseDocumentUrls(row.PurchaseOrderURL)}
                                title={row.POSystemGeneratedCode ? `Purchase Order - ${row.POSystemGeneratedCode}` : "View"}
                                isIcon={false}
                                triggerLabel="Purchase Order"
                            />


                        </div>
                    );
                },

            },

        );

        return columns;
    }, [materialList, selectedVendorId, addToast, isAddMode, grnQuantityInputs]);

    return (
        <>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 pt-5">
                <Loader loading={isLoading} title={loadingMessage}> <div /> </Loader>
                <div className="flex-1 space-y-2  overflow-y-auto thin-scroll">

                    <HeaderActionBar
                        subTitleText={`Goods Received Notes (GRN) Details : ${listState.systemGeneratedCode ?? "-"}`}
                        subSubTitleText={listState?.projectName ?? "-"}
                        subSubSubTitleText={listState?.materialRequisitionStatus ?? "-"}
                        cancelText="Cancel"
                        onCancel={() => navigate(-1)}
                        EditText="Edit"
                        canAction={false}

                    />

                    <div className="flex min-w-0 flex-1 items-start gap-2 pt-5">
                    
                                                    <Info size={15} className="mt-0.5 shrink-0 text-blue-500" />
                    
                                                    <div className="text-xs leading-5 text-slate-600">
                    
                                                        <span className="font-semibold text-slate-700">
                                                            Notes:
                                                        </span>
                    
                                                        <ol className="list-decimal pt-3 space-y-1">
                                                            <li>
                                                                Please ensure that only one Purchase Order (PO) material is received at a time. Multiple PO materials should not be received simultaneously. Kindly complete the receipt of one PO material before proceeding with the next.
                                                            </li>

                                                             <li>
                                                                The “Proof of Document” field is meant for uploading evidence of material receipt. Please upload supporting photographs, such as photos of material loading and unloading, as proof of receipt. Ensure the relevant photographs are uploaded while completing the material receipt entry in the ERP.
                                                            </li>
                    
                                                            
                                                        </ol>
                    
                                                    </div>
                    
                                                </div>

                    <div className="space-y-6 pt-5">

                        <CustomTable
                            columns={matrialRequisitionDetailColumns}
                            data={materialList}
                            emptyMessage="No Material Requisition Details Found"
                            fixedHeight={true}
                            className="flex-1"
                        />

                        <div className="flex grid grid-cols-3 gap-4">


                            <Input
                                type="text"
                                label="Challan Number"
                                placeholder="Enter Challan Number"
                                value={formData.ChallanNumber}
                                onChange={(e) => handleFieldChange("ChallanNumber", filterChallanNumber(e.target.value))}
                                maxLength={30}
                                error={errors.ChallanNumber}
                                required
                            />

                            <MultiFilePicker
                                label="Upload Challan"
                                placeholder="Upload Challan"
                                value={uploadChallanFiles}
                                onChange={setUploadChallanFiles}
                                availableFilesURL={uploadChallanURL ?? ""}
                                allowedTypes={["image/jpeg", "image/png", "image/jpg", "application/pdf"]}
                                maxFiles={1}
                                onRemoveExisting={(url) =>
                                    setRemovedUploadChallanUrls(prev => [...prev, url])
                                }
                                error={errors.UploadChallanFiles}
                                required
                            />
                            <Input
                                type="text"
                                label="Vehicle Number"
                                placeholder="Enter Vehicle Number"
                                value={formData.VehicleNumber ?? ""}
                                onChange={(e) => handleFieldChange("VehicleNumber", e.target.value)}
                                maxLength={13}
                                error={errors.VehicleNumber}

                            />
                            <MultiFilePicker
                                label="Proof Of Document (Vehical Loading & Unloading Images)"
                                placeholder="Upload Proof Of Document"
                                value={proofOfDocumentFiles}
                                onChange={setProofOfDocumentFiles}
                                availableFilesURL={proofOfDocumentURL ?? ""}
                                allowedTypes={["image/jpeg", "image/png", "image/jpg", "application/pdf"]}
                                maxFiles={10}
                                onRemoveExisting={(url) =>
                                    setRemovedProofOfDocumentUrls(prev => [...prev, url])
                                }
                                error={errors.ProofOfDocumentFiles}
                                required
                            />
                        </div>

                        <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-300 pb-2">Remark</h3>

                        <div className="flex items-center justify-between">
                            <TextArea
                                label=""
                                className="thin-scroll"
                                value={formData.Remarks}
                                onChange={(e) => handleFieldChange("Remarks", e.target.value)}
                                placeholder="Enter Remark"
                                error={errors.Remarks}

                            />
                        </div>

                    </div>
                </div>
                <div className="pt-4">
                    <BottomActionBar
                        cancelText="Cancel"
                        saveText={isAddMode ? "Add" : "Update"}
                        onCancel={() => navigate("/materialRequisition/view", {
                            state: { activeTab: "GRN" }
                        })}
                        canAction={canAction}
                        onSave={() => {
                            handleSave();
                        }}
                        isLoading={isLoading}
                    />
                </div>
            </div>
        </>
    )
}
export default AddUpdateGRN;