import { runApiWithLoader } from "@/core/utils";
import { useCallback, useEffect, useMemo, useState } from "react";
import { type MaterialRequisitionGRNData, type FilterWithPaginationMaterialRequisitionGRN, type DeleteMaterialRequisitionGRN, type FilterWithGenerateMaterialRequisitionGRNPDF } from "@/features/materialRequisition/models/MaterialRequisitionGRNModel";
import { useMaterialRequisitionListState } from "@/features/materialRequisition/context/MaterialRequisitionListStateContext";
import { useNavigate, useParams } from "react-router-dom";
import useToast from "@/core/hooks/useToast";
import { type TableColumn } from "@/ui/components/DataTable/DataTable";
import { materialRequisitionGRNService } from "@/features/materialRequisition/services/MaterialRequisitionGRNService";
import * as E from "fp-ts/Either";
import { Modal } from "@/ui/components/Modal/Modal";
import { DataTableWithOutBorder } from "@/ui/components/DataTable/DataTableWithoutBorder";
import { FieldItem } from "@/ui/components/forms/FieldItem";
import TooltipText from "@/ui/components/Tooltip/TooltipText";
import { formatDate_dd_MonthName_yy, formatDate_dd_MonthName_yy_hh_mm } from "@/core/utils/dateFormat";
import TableActionToolbar from "@/ui/components/TableAction/TableActionToolbar";
import DataTableExpandable from "@/ui/components/DataTable/DataTableExpandable";
import { ClipboardList, Copy, Edit, Trash2 } from "lucide-react";
import { Loader } from "@/core/utils/loader";
import { Button } from "@/ui/components/forms";
import NoDataView from "@/ui/components/NoDataView/NoDataView";
import type { MaterialRequisitionDetailData } from "../../models/MaterialRequisitionModel";
import { DataTableWithHeaderRowDivider } from "@/ui/components/DataTable/DataTableWithHeaderRowDivider";
import MultiImageViewer from "@/ui/components/ImageViewer/ImageViewer";
import { parseDocumentUrls } from "@/core/utils/documentUtils";
import FieldInfoTooltip from "@/ui/components/forms/FieldInfoTooltip";
import { DeleteDialog } from "@/ui/components/forms/DeleteDialog";
import { handleExportFile } from "@/core/utils/exportFile";

import { LocalStorageHelper } from "@/core/utils/localStorageHelper";
import { copyToClipboard } from "@/core/utils/comman";

interface GRNProps {
    materialRequisitionDetailData: MaterialRequisitionDetailData[];
    onload?: () => Promise<void>;
}

export const GRN: React.FC<GRNProps> = ({ materialRequisitionDetailData, onload }) => {

    const [loadingMessage, setLoadingMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const { addToast } = useToast();
    const { MaterialRequisitionId: listMaterialRequisitionId } = useParams<{ MaterialRequisitionId?: string }>();
    const { listState } = useMaterialRequisitionListState();
    const currentMaterialRequisitionId = listMaterialRequisitionId ? Number(listMaterialRequisitionId) : listState.materialRequisitionId;
    const currentUniquekey = listState.uniquekey;
    const projectId = listState.projectId;

    const materialRequisitionStatus = ["COMPLETED", "CLOSED"].includes(listState.materialRequisitionStatus?.toUpperCase())


    const [GRN, SetGRN] = useState<MaterialRequisitionGRNData[]>([]);
    const [isViewGRNSummaryModalOpen, setIsViewGRNSummaryModalOpen] = useState(false);

    const employeeDepartmentMasterId = LocalStorageHelper.getStoredEmployeeData()?.DepartmentMasterId;

    const canAction = Number(employeeDepartmentMasterId) === Number(listState.departmentMasterId);

    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');

    const [isConfirmationDialogBoxOpen, setIsConfirmationDialogBoxOpen] = useState(false)
    const [deleteMaterialRequisitionDetailGRNData, setDeleteMaterialRequisitionDetailGRNData] = useState<MaterialRequisitionGRNData | null>(null)

    useEffect(() => {
        if (!projectId) return;
        loadMaterialRequisitionGRN()
    }, [projectId, currentMaterialRequisitionId]);

    const handleAddGRN = useCallback(async () => {
        await onload?.();
        navigate('/materialRequisition/grn/add', { state: { materialRequisitionDetailData, }, });
    }, [navigate, materialRequisitionDetailData, onload]);

    const filteredGRN = useMemo(() => {
        if (!searchTerm.trim()) return GRN;
        return GRN.filter(item => item.ChallanNumber?.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [GRN, searchTerm]);

    const clearSearchGRN = () => {
        setSearchTerm('');
    };

    const handleGRNEdit = useCallback((row: MaterialRequisitionGRNData) => {
        navigate(
            `/materialRequisition/grn/add/${row.MaterialRequisitionId}/${row.MaterialRequisitionGRNId}`,
            {
                state: {
                    materialRequisitionDetailData: row.MaterialRequisitionDetailGRNData ?? [],
                },
            }
        );
    }, [navigate]);

    const loadMaterialRequisitionGRN = async () => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {
                const params: FilterWithPaginationMaterialRequisitionGRN = {
                    MaterialRequisitionId: currentMaterialRequisitionId,
                    Uniquekey: currentUniquekey,
                    ProjectId: Number(projectId)
                };

                const response = await materialRequisitionGRNService.apiCallPullMaterialRequisitionGRN(params);

                if (E.isRight(response)) {

                    const data = response.right.Data;

                    SetGRN(data);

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
            "Loading GRN",
        );
    };

    const MaterialRequisitionGRNColumns = useMemo<TableColumn[]>(() => {

        const isDirect = GRN?.[0]?.MaterialRequisitionDetailGRNData?.[0]?.MaterialRequisitionType?.trim().toUpperCase() === "DIRECT";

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
                key: "TotalReceivedMaterialQuantity",
                label: "Received Quantity",
                width: "10",
                sortable: false,
                align: "left",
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
    }, [GRN]);


    const handleConfirmationDialogBoxOpen = useCallback((row: MaterialRequisitionGRNData) => {
        setDeleteMaterialRequisitionDetailGRNData(row);
        setIsConfirmationDialogBoxOpen(true);
    }, []);

    const GRNColumns = useMemo<TableColumn[]>(() => [
        {
            key: 'SystemGeneratedCode',
            label: 'GRN Code',
            sortable: false,
            width: '20',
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

            key: "VendorName",
            label: "Vendor / Company Name",
            align: "left",
            width: "20",
            render: (value: string, row: any) => (
                <div className="flex flex-col items-start gap-0.5">

                    <span className="text-xs font-semibold text-slate-800">
                        {value || "-"}
                    </span>

                    {row.CompanyName && (
                        <span className="inline-block max-w-full rounded-sm bg-blue-50 px-1.5 py-0.5 text-[11px] leading-tight text-slate-500 whitespace-normal break-words">
                            {row.CompanyName}
                        </span>
                    )}

                </div>
            )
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
            key: 'ChallanNumber',
            label: 'Challan Number',
            width: '25',
            render: (value?: string) => value || '-'
        },
        {
            key: 'UploadChallanURL',
            label: 'Challan',
            width: '15',
            sortable: false,
            align: 'left',
            render: (value: string, row: any) => {
                return (
                    <div className="flex items-center justify-between w-full">

                        <MultiImageViewer
                            images={parseDocumentUrls(row.UploadChallanURL)}
                            title="Challan Document"
                            isIcon={false}
                            triggerLabel={value === '' || 'Challan Document'}
                        />

                    </div>
                );
            }
        },
        {
            key: 'VehicleNumber',
            label: 'Vehicle Number',
            width: '35',
            render: (value?: string) => value || '-'
        },
        {
            key: 'ProofOfDocumentURL',
            label: 'Proof Of Document',
            width: '15',
            sortable: false,
            align: 'left',
            render: (value: string, row: any) => {
                return (
                    <div className="flex items-center justify-between w-full">
                        <MultiImageViewer
                            images={parseDocumentUrls(row.ProofOfDocumentURL)}
                            title="Proof Of Document"
                            isIcon={false}
                            triggerLabel={value === '' || "Proof"}
                        />
                    </div>
                );
            }
        },
        {
            key: "Remarks",
            label: "Remark",
            width: "15",
            sortable: false,
            align: "left",
            render: (value) => (
                <FieldInfoTooltip value={value} />
            )
        },
        {
            key: "ModifiedBy",
            label: "Last Modified By / Date",
            width: "20",
            sortable: false,
            align: "left",
            render: (value, row) => (

                <div className="flex flex-col items-start gap-1">

                    <span className="text-xs font-semibold text-slate-800">
                        {value || row.CreatedBy || "-"}
                    </span>

                    {(row.ModifiedDate || row.CreatedDate) && (
                        <span className="inline-block rounded-sm bg-blue-50 px-1.5 py-0.5 text-[11px] leading-tight text-slate-500">
                            {formatDate_dd_MonthName_yy_hh_mm(row.ModifiedDate || row.CreatedDate)}
                        </span>
                    )}

                </div>
            ),
        },
        {
            key: 'actions',
            label: 'Actions',
            width: '10',
            align: 'center',
            render: (_: any, row: MaterialRequisitionGRNData) => {
                const isFirstRow = GRN.find(item => item.VendorId === row.VendorId)?.MaterialRequisitionGRNId === row.MaterialRequisitionGRNId;


                const canEditDelete =
                    canAction &&
                    !materialRequisitionStatus &&
                    isFirstRow &&
                    !row.IsInvoiceCreated;;

                return (
                    <div className="flex items-center justify-center gap-1">

                        {canEditDelete && (
                            <>
                                <Button
                                    type="button"
                                    color="transparent"
                                    size="sm"
                                    style={{
                                        color: '#2563eb'
                                    }}
                                    onClick={async (e) => {
                                        e.preventDefault();
                                        e.stopPropagation();

                                        await onload?.();

                                        handleGRNEdit(row);
                                    }}
                                    leftIcon={<Edit className="h-4 w-4" />}
                                />

                                <Button
                                    type="button"
                                    color="transparent"
                                    size="sm"
                                    style={{
                                        color: '#dc2626'
                                    }}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleConfirmationDialogBoxOpen(row);
                                    }}
                                    leftIcon={<Trash2 className="h-4 w-4" />}
                                />
                            </>
                        )}
                    </div>
                );
            }
        }
    ], [GRN, canAction, materialRequisitionStatus, handleConfirmationDialogBoxOpen, handleGRNEdit]);

    const handleDeleteMaterialRequisitionDetailGRNRequest = async () => {

        if (!deleteMaterialRequisitionDetailGRNData) return;

        setIsConfirmationDialogBoxOpen(false);

        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {
                const payload: DeleteMaterialRequisitionGRN = {
                    MaterialRequisitionGRNId: deleteMaterialRequisitionDetailGRNData.MaterialRequisitionGRNId,
                    Uniquekey: deleteMaterialRequisitionDetailGRNData.Uniquekey ?? "",
                    MaterialRequisitionId: currentMaterialRequisitionId,
                    ProjectId: Number(projectId)
                };

                const response = await materialRequisitionGRNService.apiCallDeleteMaterialRequisitionGRN(payload);

                if (E.isRight(response)) {


                    addToast({ type: 'success', title: response.right.SuccessMessage?.[0] });

                    setIsConfirmationDialogBoxOpen(false);

                    setDeleteMaterialRequisitionDetailGRNData(null);

                    await loadMaterialRequisitionGRN();

                    await onload?.();

                } else {
                    addToast({ type: 'error', title: response.left.message });
                }
                return response;
            },
            undefined,
            (error: any) => {
                addToast({ type: 'error', title: error.message });
            },
            undefined,
            'Deleting Requisition GRN'
        );
    };

    const isAllQuantityReceived = useMemo(() => {

        if (!materialRequisitionDetailData?.length) return false;

        return materialRequisitionDetailData.every((item) => {
            const requiredQuantity = Number(item.MaterialQuantity ?? 0);
            const receivedQuantity = Number(item.MaterialReceivedQuantityTillDate ?? 0);

            return receivedQuantity >= requiredQuantity;
        });
    }, [materialRequisitionDetailData]);


    const handleExportMaterialRequisitionGRN = async (exportType: 'PDF') => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {

                const params: FilterWithGenerateMaterialRequisitionGRNPDF = {
                    MaterialRequisitionId: currentMaterialRequisitionId,
                    Uniquekey: currentUniquekey,
                    ProjectId: Number(projectId),
                    ExportType: "MATERIAL REQUISITION GRN PDF"
                };

                const response = await materialRequisitionGRNService.apiCallGenerateMaterialRequisitionGRNPDF(params);

                handleExportFile(response, exportType, 'Material Requisition GRN', addToast);

                return response;
            },
            undefined,
            (error: any) => addToast({ type: 'error', title: error.message || 'Export failed' }),
            undefined,
            'Preparing Export'
        );
    };

    const handleExportMaterialRequisitionGRNPdf = () => handleExportMaterialRequisitionGRN('PDF')

    const hasPurchaseOrder = useMemo(() => {
        return materialRequisitionDetailData?.some(item => Boolean(item.PurchaseOrderURL?.trim())) ?? false;
    }, [materialRequisitionDetailData]);
    return (
        <div className="pt-5">
            <Loader loading={isLoading} title={loadingMessage}> {" "}<div></div>{" "} </Loader>

            <TableActionToolbar
                isShowSearchBar
                searchTerm={searchTerm}
                searchPlaceholder="Search By Challan Number"
                onSearchChange={v => {
                    setSearchTerm(v);
                }}
                onClearSearch={clearSearchGRN}
                isShowAddButton={canAction && !materialRequisitionStatus && !isAllQuantityReceived && hasPurchaseOrder}
                addTitle="Add"
                onAdd={handleAddGRN}
                isShowAddExtraButton={filteredGRN.length > 0}
                addExtraTitle='Summary'
                onAddExtra={() => {
                    setIsViewGRNSummaryModalOpen(true);
                    loadMaterialRequisitionGRN();
                }}
                addExtraButtonIcon={<ClipboardList className="h-4 w-4" />}
                isShowExportButton={filteredGRN.length > 0}
                onExportPdf={handleExportMaterialRequisitionGRNPdf}

            />

            <DataTableExpandable
                data={filteredGRN}
                columns={GRNColumns}
                expandable={{
                    keyField: "MaterialRequisitionGRNId",
                    fetchRow: async (row: MaterialRequisitionGRNData) => {
                        return row?.MaterialRequisitionDetailGRNData ?? [];
                    },

                    renderRow: (fetchedData) => {
                        const materials = Array.isArray(fetchedData) ? fetchedData : [];

                        if (!materials.length) {
                            return <div className="p-2 text-center text-gray-500">No Materials</div>;
                        }

                        return (
                            <DataTableWithOutBorder
                                data={materials}
                                columns={MaterialRequisitionGRNColumns}
                                fixedHeight={true}
                            />
                        );
                    },
                    expandButton: { openText: "Hide", closeText: "Show" }
                }}
            />

            <Modal
                isOpen={isViewGRNSummaryModalOpen}
                onClose={() => {
                    setIsViewGRNSummaryModalOpen(false);
                }}
                onCancel={() => {
                    setIsViewGRNSummaryModalOpen(false);
                }}
                title={'Good Received Notes (GRN) Summary'}
                loading={isLoading}
                cancelText="cancel"
                size="xxl"
            >
                <div className="space-y-4">
                    {GRN.length === 0 ? (
                        <div className="flex flex-col justify-center items-center h-full">
                            <NoDataView message="No Data Available" />
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {GRN?.map((item, index) => (
                                <div key={index} className="bg-[#EFF6FF] rounded-lg border border-gray-300 p-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        <FieldItem label="Vendor Name" value={item?.VendorName || '-'} />
                                        <FieldItem label="Company Name" value={item?.CompanyName || '-'} />
                                        <FieldItem label="Challan Number" value={item?.ChallanNumber || '-'} />
                                        <FieldItem label="Challan" urls={item?.UploadChallanURL} isIcon isSetValue={false} />
                                        <FieldItem label="Proof Of Document" urls={item?.ProofOfDocumentURL} isIcon isSetValue={false} />
                                        <FieldItem label="Vehicle Number" value={item?.VehicleNumber || '-'} />
                                        {item?.Remarks?.trim() ? (<FieldInfoTooltip label="Remarks" value={item.Remarks} />) : (<FieldItem label="Remarks" value="-" />)}
                                        <FieldItem label="Created By / Date" value={item.CreatedBy + ' - ' + formatDate_dd_MonthName_yy_hh_mm(item.CreatedDate || '-')} />

                                        {item.ModifiedBy !== '' ?
                                            <FieldItem label="Modified By / Date" value={item.ModifiedBy + ' - ' + formatDate_dd_MonthName_yy_hh_mm(item.ModifiedDate || '-')} />
                                            :
                                            ''}

                                    </div>

                                    <div className="bg-white space-y-4 border border-gray-300 mt-5">
                                        <DataTableWithHeaderRowDivider
                                            columns={MaterialRequisitionGRNColumns}
                                            data={item?.MaterialRequisitionDetailGRNData ?? []}
                                            emptyMessage="No Material Requisition Found"
                                            fixedHeight={true}
                                            recordsPerPage={3}
                                            className="flex-1"
                                        />
                                    </div>
                                </div>

                            ))}
                        </div>
                    )}

                </div>
            </Modal>

            <DeleteDialog
                isOpen={isConfirmationDialogBoxOpen}
                onClose={() => {
                    setIsConfirmationDialogBoxOpen(false)
                    setDeleteMaterialRequisitionDetailGRNData(null)
                }}
                onConfirm={handleDeleteMaterialRequisitionDetailGRNRequest}
                loading={isLoading}
                pageName='Material Requisition GRN'
            />


        </div>
    )
}
export default GRN