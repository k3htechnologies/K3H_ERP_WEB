
import React, { useCallback, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDate_MonthName_yy } from '@/core/utils/dateFormat';
import Tabs from '@/ui/components/Tab/Tab';

interface LeaveCalendarHeaderProps {
    displayedMonth: Date;
    activeTab: string;
    onPreviousMonth: () => void;
    onNextMonth: () => void;
    onFilterChange: (value: string) => void;
}

const getWeekRange = (date: Date) => {

    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const day = start.getDay();
    start.setDate(start.getDate() + (day === 0 ? -6 : 1 - day));

    const end = new Date(start);
    end.setDate(start.getDate() + 6);

    const format = (value: Date) =>
        value.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });

    return `${format(start)} - ${format(end)}`;
};

export const LeaveCalendarHeader = React.memo<LeaveCalendarHeaderProps>(({
    displayedMonth,
    activeTab,
    onPreviousMonth,
    onNextMonth,
    onFilterChange,
}) => {
    const formattedTitle = useMemo(
        () =>
            activeTab === 'Week'
                ? getWeekRange(displayedMonth)
                : formatDate_MonthName_yy(displayedMonth),
        [displayedMonth, activeTab]
    );

    const handleFilterChange = useCallback(
        (val: string | number) => {
            onFilterChange(String(val));
        },
        [onFilterChange]
    );

    const LeaveFilterType = [
        { id: "Month", label: "Month" },
        { id: "Week", label: "Week" },
    ];

    return (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 mb-3 sm:mb-4">

            <div className="flex items-center gap-2 sm:gap-3 justify-center sm:justify-start">
                <button
                    onClick={onPreviousMonth}
                    className="p-1.5 rounded-md hover:bg-gray-100 transition-colors flex-shrink-0"
                    aria-label={activeTab === "Week" ? "Previous week" : "Previous month"}
                    type="button"
                >
                    <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600" />
                </button>

                <h2 className="font-semibold text-blue-600 text-lg sm:text-xl lg:text-[22px] min-w-[180px] text-center">
                    {formattedTitle}
                </h2>

                <button
                    onClick={onNextMonth}
                    className="p-1.5 rounded-md hover:bg-gray-100 transition-colors flex-shrink-0"
                    aria-label={activeTab === "Week" ? "Next week" : "Next month"}
                    type="button"
                >
                    <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600" />
                </button>
            </div>

            <div className="w-full sm:w-auto sm:min-w-[160px] lg:min-w-[180px] pt-0 sm:pt-3">
                <Tabs
                    tabs={LeaveFilterType}
                    defaultActive={activeTab}
                    islarge={true}
                    istoggleTab={true}
                    onTabChange={(tab) => handleFilterChange(tab.id)}
                />
            </div>

        </div>
    );
});

LeaveCalendarHeader.displayName = 'LeaveCalendarHeader';
