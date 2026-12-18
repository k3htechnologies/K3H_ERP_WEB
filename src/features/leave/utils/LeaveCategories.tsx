
import React from "react";
import {
    Plus,
    CalendarDays,
    Wallet,
    RefreshCw,
    Cake,
    Heart,
    UserRound,
    Landmark,
    BriefcaseBusiness,
} from "lucide-react";
import type { LeaveData } from "../models/LeaveModel";
interface LeaveCategoriesProps {
    ishorizontalScroll: boolean;
    leaveData: LeaveData[];
}

const LeaveCategories: React.FC<LeaveCategoriesProps> = ({ leaveData, ishorizontalScroll }) => {

    const getLeaveStyle = (leaveName: string) => {

        const name = leaveName.toLowerCase();

        if (name.includes("SL - Sick Leave"))
            return { icon: Plus, color: "#F43F5E", bg: "#FFF1F2" };

        if (name.includes("casual"))
            return { icon: CalendarDays, color: "#06B6D4", bg: "#ECFEFF" };

        if (name.includes("paid"))
            return { icon: Wallet, color: "#059669", bg: "#ECFDF5" };

        if (name.includes("compensatory"))
            return { icon: RefreshCw, color: "#A855F7", bg: "#FAF5FF" };

        if (name.includes("birthday"))
            return { icon: Cake, color: "#EC4899", bg: "#FDF2F8" };

        if (name.includes("marriage"))
            return { icon: Heart, color: "#8B5CF6", bg: "#F5F3FF" };

        if (name.includes("paternity"))
            return { icon: UserRound, color: "#14B8A6", bg: "#F0FDFA" };

        if (name.includes("conference") || name.includes("seminar"))
            return { icon: Landmark, color: "#F59E0B", bg: "#FFFBEB" };

        if (name.includes("emergency"))
            return { icon: BriefcaseBusiness, color: "#F43F5E", bg: "#FFF1F2" };

        return { icon: CalendarDays, color: "#64748B", bg: "#F1F5F9" };
    };

    return (
        <div className="space-y-3">

            <div
                className={
                    ishorizontalScroll
                        ? "flex gap-3 overflow-x-auto pb-2 thin-scroll"
                        : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3"
                }
            >
                {leaveData.map((leave) => {

                    const assigned = Number(leave.LeaveType) || 0;
                    const used = Number(leave.LeaveType) || 0;

                    const remaining = Math.max(assigned - used, 0);
                    const percentage = assigned > 0
                        ? Math.min((used / assigned) * 100, 100)
                        : 0;

                    const style = getLeaveStyle(leave.LeaveType || "");
                    const Icon = style.icon;

                    return (
                        <div
                            key={leave.LeaveId}
                            className={`border border-[#E5EAF2] rounded-xl p-3 bg-white ${ishorizontalScroll
                                ? "flex-none w-[calc((100%-24px)/3)] min-w-[260px]"
                                : ""
                                }`}
                        >
                            <div className="flex items-center justify-between gap-2">

                                <div className="flex items-center gap-2 min-w-0">

                                    <div
                                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                                        style={{ backgroundColor: style.bg }}
                                    >
                                        <Icon
                                            size={15}
                                            style={{ color: style.color }}
                                        />
                                    </div>

                                    <span className="text-[14px] font-semibold text-gray-800 truncate">
                                        {leave.LeaveType || "-"}
                                    </span>

                                </div>

                                <div className="text-[12px] font-semibold text-gray-800 whitespace-nowrap">
                                    {assigned.toFixed(1)}
                                    <span className="text-gray-400 font-normal">
                                        {" "}/ {assigned}d
                                    </span>
                                </div>

                            </div>

                            <div className="flex justify-between items-center mt-3 mb-1">
                                <span className="text-[12px] text-gray-400">
                                    {used > 0
                                        ? `Remaining: ${remaining} days`
                                        : `Remaining: ${remaining} days`}
                                </span>

                                <span className="text-[12px] text-gray-400">
                                    {used > 0
                                        ? `${Math.round(percentage)}% consumed`
                                        : "consumed"}
                                </span>
                            </div>

                            <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full rounded-full transition-all"
                                    style={{
                                        width: `${percentage}%`,
                                        backgroundColor: style.color,
                                    }}
                                />
                            </div>

                        </div>
                    );
                })}

            </div>
        </div>
    );
};

export default LeaveCategories;
