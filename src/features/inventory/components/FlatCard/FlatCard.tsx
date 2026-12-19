import { useNavigate } from 'react-router-dom';
import { Edit, Eye, Trash } from "lucide-react";
import { FieldItem } from "@/ui/components/forms/FieldItem";
import { Button } from "@/ui/components/forms";
import type { InventoryFlatData } from "@/features/inventory/models/InventoryMasterModel";
import { colorsForFlatComponent } from "@/features/inventory/utils/flatColors";
import { useBookingListState } from "@/features/booking/context/BookingListStateContext";
import { formatDate_dd_MonthName_yy_hh_mm } from '@/core/utils/dateFormat';
import FieldInfoTooltip from '@/ui/components/forms/FieldInfoTooltip';
import { useTenantBookingListState } from '@/features/tenantBooking/context/TenantBookingListStateContext';
import MultiImageViewer from '@/ui/components/ImageViewer/ImageViewer';
import { parseDocumentUrls } from '@/core/utils/documentUtils';

interface FlatCardProps {
    flat: InventoryFlatData;
    projectId: number;
    onDelete: (flat: InventoryFlatData) => void;
    wing?: string;
    floor?: string;
    buildingNumber?: string;
    canAction?: boolean;
    canBookingAction?: boolean;
    canTenantBookingAction?: boolean;
    approvalStatus?: string;
}

export const FlatCard = ({ flat, projectId, onDelete, wing, floor, buildingNumber, canAction, canBookingAction, canTenantBookingAction, approvalStatus }: FlatCardProps) => {
    const navigate = useNavigate();

    const { updateListState } = useBookingListState();

    const { updateTenantListState } = useTenantBookingListState();

    const hexToRgba = (hex: string, alpha: number = 0.12) => {
        const cleanHex = hex.replace('#', '');
        const r = parseInt(cleanHex.substring(0, 2), 16);
        const g = parseInt(cleanHex.substring(2, 4), 16);
        const b = parseInt(cleanHex.substring(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    const bgColor = colorsForFlatComponent[flat.FlatStatus].Background.replace('#', '');
    const fromColor = hexToRgba(`#${bgColor.substring(0, 6)}`, 0.12);
    const toColor = 'rgba(51, 51, 51, 0.067)';

    const gradientStyle = {
        background: `linear-gradient(to bottom, ${fromColor}, ${toColor})`
    };

    const handleEdit = () => {

        sessionStorage.setItem("scrollFloorId", flat.InventoryFloorId.toString());

        navigate('/inventory/inventorySpecification', {
            state: {
                "flat": flat,
                "projectId": projectId,
                "approvalStatus": approvalStatus,
            },
        });
    };

    const handleDelete = () => {
        sessionStorage.setItem("scrollFloorId", flat.InventoryFloorId.toString());
        onDelete(flat);
    };

    const handleBook = () => {

        updateListState({
            bookingId: 0,
            bookingName: ""
        });

        updateTenantListState({
            bookingId: 0,
            bookingName: ""
        });

        const isTenantBooking = flat.FlatStatus === "Alloted";

        navigate(isTenantBooking ? '/tenantBooking/add' : '/booking/add', {

            state: {
                flatData: {
                    InventoryFlatId: flat.InventoryFlatId,
                    Flat: flat.Flat,
                    FlatType: flat.FlatType,
                    RERACarpetAreaSqFt: flat.RERACarpetAreaSqFt,
                    FlatConfiguration: flat.FlatConfiguration,
                    Wing: wing || flat.Wing,
                    Floor: floor || flat.Floor,
                    BuildingNumber: buildingNumber || flat.BuildingNumber,
                    PageName: "UNIT BOOK",
                    InventoryFlatFloorBasementPodiumWingId: flat.InventoryFlatFloorBasementPodiumWingId,
                    InventoryBuildingId: flat.InventoryBuildingId,
                    bookingId: 0,
                    bookingName: "",
                    tenantId: flat.TenantId,
                    tenantSystemGeneratedCode: flat.TenantSystemGeneratedCode,
                    tenantBuildingId: flat.TenantBuildingId,
                    tenantBuildingName: flat.TenantBuildingName,
                    AdjustPurchaseAreaSqFt: flat.AdjustPurchaseAreaSqFt
                }
            }
        });
    };

    const getOwnerLabel = () => {
        if (flat.FlatStatus === "Booked") return "Owner : ";
        if (flat.FlatStatus === "Alloted") return "Alloted : ";
        if (flat.FlatStatus === "Blocked") return "Blocked By : ";
        return "";
    };

    const handleOwnerNameClick = () => {

        if (flat.BookingId && flat.BookingId > 0) {

            const isTenantBooking = flat.FlatStatus === "Alloted";

            const isBookingIdZero = Number(flat.BookingId);

            if (isTenantBooking) {
                updateTenantListState({
                    bookingId: flat.BookingId,
                    bookingName: flat.OwnerName || '',
                });
            }
            else {
                updateListState({
                    bookingId: flat.BookingId,
                    bookingName: flat.OwnerName || '',
                });
            }

            if (isBookingIdZero > 0) {

                navigate(isTenantBooking ? '/tenantBooking/view' : '/booking/view', {
                    state: { sourcePage: 'inventory' }
                });
            }

        }
    };

    return (
        <div className={`flex flex-col justify-evenly ${flat.FlatStatus === "Available" ? "min-h-[250px]" : "h-[250px]"} w-[250px] rounded-[8px] border ${colorsForFlatComponent[flat.FlatStatus].Border} border-[0.3px] px-2`}
            style={gradientStyle}
        >
            <div className="flex items-center gap-1">
                <FieldItem label="Unit No " value={flat.Flat} isRow={true} isUsedForInventoryFlat={true} />

                <FieldInfoTooltip value={flat.Note} />
            </div>
            <FieldItem label="Type " value={flat.FlatType} isRow={true} isUsedForInventoryFlat={true} />
            <FieldItem label="Area (SqFt) " value={flat.RERACarpetAreaSqFt} isRow={true} isUsedForInventoryFlat={true} />
            <FieldItem label="Configuration " value={flat.FlatConfiguration} isRow={true} isUsedForInventoryFlat={true} />
            
            <FieldItem
                label="Agreement Plan "
                isRow={true}
                isUsedForInventoryFlat={true}
                value={
                    flat.AgreementPlanURL ? (
                        <span className="inline-flex items-center text-xs font-medium text-blue-700 underline underline-offset-2 cursor-pointer">
                            <MultiImageViewer
                                images={parseDocumentUrls(flat.AgreementPlanURL)}
                                title="Agreement Plan"
                                isIcon={false}
                                triggerLabel="PLAN"
                            />
                        </span>
                    ) : "-"
                }
            />

            <div className="flex items-center justify-evenly gap-2">
                <div
                    className={`
                        flex h-[30px] w-[207px]
                        ${colorsForFlatComponent[flat.FlatStatus].Button}
                        ${colorsForFlatComponent[flat.FlatStatus].buttonText}
                        rounded-[6px]
                        items-center justify-center
                    `}
                >
                    {flat.FlatStatus}
                </div>

                {(flat.FlatStatus === "Booked" || flat.FlatStatus === "Alloted") && <Eye size={16} onClick={handleEdit} />}

                {canAction ? (
                    <>
                        {(flat.FlatStatus === "Blocked" || flat.FlatStatus === "Available" || flat.FlatStatus === "Hold") && (
                            <Edit className="cursor-pointer" onClick={handleEdit} size={16} />
                        )}

                        {(flat.FlatStatus === "Available" && !approvalStatus?.toUpperCase().includes("APPROVED")) && (
                            <Trash onClick={handleDelete} color="red" size={16} />
                        )}
                    </>
                )
                    : canBookingAction ? (
                        <>
                            {(flat.FlatStatus === "Blocked" || flat.FlatStatus === "Available" || flat.FlatStatus === "Hold") && (
                                <Edit className="cursor-pointer" onClick={handleEdit} size={16} />
                            )}
                        </>
                    ) : <div className="w-[20px]" />
                }

            </div>

            {flat.FlatStatus === "Available" && approvalStatus?.toUpperCase() === "APPROVED" && flat.FlatType !== "" && flat.RERACarpetAreaSqFt > 0 && canBookingAction && (
                <div className="flex items-center justify-center mt-2">
                    <Button
                        onClick={handleBook}
                        color="blue"
                        size="sm"
                        className="w-full"
                    >
                        Book
                    </Button>
                </div>
            )}

            {flat.FlatStatus === "Alloted" && approvalStatus?.toUpperCase() === "APPROVED" && Number(flat.TenantId) > 0 && Number(flat.BookingId) === 0 && flat.FlatType !== "" && flat.RERACarpetAreaSqFt > 0 && canTenantBookingAction && (
                <div className="flex items-center justify-center mt-2">
                    <Button
                        onClick={handleBook}
                        color="blue"
                        size="sm"
                        className="w-full">
                        Book
                    </Button>
                </div>
            )}


            {flat.OwnerName && (flat.FlatStatus === "Booked" || flat.FlatStatus === "Alloted") ? (

                <p className={`text-center font-medium text-sm break-words whitespace-normal ${Number(flat.BookingId) > 0 ? "text-[#135BEC] cursor-pointer hover:underline" : "text-[#1D1D1D]"}`}
                    onClick={Number(flat.BookingId) > 0 ? handleOwnerNameClick : undefined}
                    title={Number(flat.BookingId) > 0 ? "Click to view booking details" : undefined}>
                    {getOwnerLabel()}{flat.OwnerName}
                </p>
            ) : flat.FlatStatus === "Blocked" || flat.FlatStatus === "Hold" ? (
                <p className={`text-center font-medium text-sm ${colorsForFlatComponent[flat.FlatStatus].buttonText}`}>
                    {flat.FlatStatus} by {flat.ModifiedBy} on {formatDate_dd_MonthName_yy_hh_mm(flat.ModifiedDate ?? "-")}
                </p>
            ) : (
                null
            )}


        </div>
    );
};

