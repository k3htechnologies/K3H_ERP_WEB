
import React, { useMemo } from "react";
import { getMonthMatrix } from "@/ui/components/Calender/CalendarUtils";

interface CalendarProps {
    currentDate: Date;
    events: any[];
    viewMode?: "Month" | "Week";
    onDateChange?: (date: Date) => void;
    onEventClick?: (event: any) => void;
    renderEvent?: (event: any) => React.ReactNode;
    renderDayContent?: (
        date: Date,
        events: any[]
    ) => React.ReactNode;
    dayNames?: string[];
    getDateCardClassName?: (
        date: Date,
        events: any[]
    ) => string;
}

const DEFAULT_DAY_NAMES = [
    "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"
];

// Sunday to Saturday dates for Week View
const getWeekMatrix = (date: Date): Date[] => {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - start.getDay());

    return Array.from({ length: 7 }, (_, index) => {
        const current = new Date(start);
        current.setDate(start.getDate() + index);
        return current;
    });
};

const Calendar = React.memo(function Calendar({
    currentDate,
    events,
    viewMode = "Month",
    onDateChange,
    onEventClick,
    renderEvent,
    renderDayContent,
    dayNames = DEFAULT_DAY_NAMES,
    getDateCardClassName,
}: CalendarProps) {

    const days = useMemo(
        () =>
            viewMode === "Week"
                ? getWeekMatrix(currentDate)
                : getMonthMatrix(currentDate),
        [currentDate, viewMode]
    );

    const todayStr = useMemo(() => {
        const today = new Date();

        return `${today.getFullYear()}-${String(
            today.getMonth() + 1
        ).padStart(2, "0")}-${String(
            today.getDate()
        ).padStart(2, "0")}`;
    }, []);

    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    // Group events by date
    const eventsByDate = useMemo(() => {
        const map = new Map<string, any[]>();

        events.forEach((ev) => {
            if (!ev.start) return;

            const startDate = new Date(
                String(ev.start).slice(0, 10) + "T00:00:00"
            );

            const endDate = ev.end
                ? new Date(String(ev.end).slice(0, 10) + "T00:00:00")
                : new Date(startDate);

            const current = new Date(startDate);

            while (current <= endDate) {
                const dateKey = [
                    current.getFullYear(),
                    String(current.getMonth() + 1).padStart(2, "0"),
                    String(current.getDate()).padStart(2, "0"),
                ].join("-");

                if (!map.has(dateKey)) {
                    map.set(dateKey, []);
                }

                map.get(dateKey)!.push(ev);

                current.setDate(current.getDate() + 1);
            }
        });

        return map;
    }, [events]);

    const defaultRenderEvent = (ev: any) => (
        <div className="text-sm font-medium">
            {ev.title || ev.type || "Event"}
        </div>
    );

    const renderEventContent = (ev: any) =>
        renderEvent
            ? renderEvent(ev)
            : defaultRenderEvent(ev);

    const getDateClass = (
        date: Date,
        dayEvents: any[]
    ) =>
        getDateCardClassName
            ? getDateCardClassName(date, dayEvents)
            : "bg-white";

    const handleEventClick = (
        e: React.MouseEvent<HTMLDivElement>,
        ev: any
    ) => {
        e.stopPropagation();
        onEventClick?.(ev);
    };

    return (
        <div className="w-full overflow-x-auto">

            {/* WEEK VIEW */}
            {viewMode === "Week" ? (
                <div className="w-full min-w-[600px] border border-gray-300 rounded-xl overflow-hidden">

                    {days.map((day) => {
                        const dateStr = `${day.getFullYear()}-${String(
                            day.getMonth() + 1
                        ).padStart(2, "0")}-${String(
                            day.getDate()
                        ).padStart(2, "0")}`;

                        const isToday = dateStr === todayStr;
                        const dayEvents = eventsByDate.get(dateStr) || [];

                        const dayName = [
                            "Sun", "Mon", "Tue", "Wed",
                            "Thu", "Fri", "Sat"
                        ][day.getDay()];

                        return (
                            <div
                                key={dateStr}
                                className={`grid grid-cols-[76px_minmax(0,1fr)] min-h-[73px] border-b border-gray-200 last:border-b-0 ${getDateClass(day, dayEvents)}`}
                            >

                                {/* LEFT DAY AND DATE */}
                                <div
                                    className={`flex flex-col items-center justify-center gap-2 border-r border-gray-300 cursor-pointer ${
                                        isToday
                                            ? "bg-blue-100"
                                            : "bg-[#E9E8F5]"
                                    }`}
                                    onClick={() => onDateChange?.(day)}
                                >
                                    <span className="text-[11px] font-medium uppercase tracking-wide text-gray-600">
                                        {dayName}
                                    </span>

                                    <span
                                        className={`text-sm font-semibold ${
                                            isToday
                                                ? "text-blue-700"
                                                : "text-[#16275E]"
                                        }`}
                                    >
                                        {day.getDate()}
                                    </span>
                                </div>

                                {/* RIGHT EVENT AREA */}
                                <div
                                    className="min-w-0 p-1.5 sm:p-2 bg-white cursor-pointer"
                                    onClick={() => onDateChange?.(day)}
                                >
                                    {renderDayContent ? (
                                        renderDayContent(day, dayEvents)
                                    ) : (
                                        <div className="flex flex-col gap-2 w-full">
                                            {dayEvents.map((ev) => (
                                                <div
                                                    key={ev.id}
                                                    className="w-full min-w-0 cursor-pointer"
                                                    onClick={(e) =>
                                                        handleEventClick(e, ev)
                                                    }
                                                >
                                                    {renderEventContent(ev)}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (

                /* MONTH VIEW */
                <div className="grid grid-cols-7 border border-gray-200 rounded-lg min-w-[600px]">

                    {/* DAY HEADERS */}
                    {dayNames.map((day) => (
                        <div
                            key={day}
                            className="p-2 sm:p-3 text-center font-semibold text-gray-500 border-b border-gray-200 bg-gray-50"
                        >
                            <span className="text-xs sm:text-sm">
                                {day}
                            </span>
                        </div>
                    ))}

                    {/* CALENDAR DAYS */}
                    {days.map((day) => {
                        const dateStr = `${day.getFullYear()}-${String(
                            day.getMonth() + 1
                        ).padStart(2, "0")}-${String(
                            day.getDate()
                        ).padStart(2, "0")}`;

                        const isToday = dateStr === todayStr;

                        const isCurrentMonth =
                            day.getMonth() === currentMonth &&
                            day.getFullYear() === currentYear;

                        const dayEvents = eventsByDate.get(dateStr) || [];

                        return (
                            <div
                                key={dateStr}
                                className={`border border-gray-200 min-h-[115px] sm:min-h-[130px] p-1.5 sm:p-2 cursor-pointer transition-colors
                                    ${
                                        !isCurrentMonth
                                            ? "bg-gray-50"
                                            : getDateClass(day, dayEvents)
                                    }
                                    ${
                                        isToday
                                            ? "ring-2 ring-blue-500 ring-inset"
                                            : ""
                                    }
                                `}
                                onClick={() => onDateChange?.(day)}
                            >

                                {/* DATE NUMBER */}
                                <div
                                    className={`text-xs sm:text-sm font-semibold mb-1 ${
                                        isToday
                                            ? "text-blue-600"
                                            : !isCurrentMonth
                                                ? "text-gray-400"
                                                : "text-gray-900"
                                    }`}
                                >
                                    {day.getDate()}
                                </div>

                                {/* EVENT UI */}
                                {renderDayContent ? (
                                    renderDayContent(day, dayEvents)
                                ) : (
                                    <div className="mt-1 flex flex-col gap-1 w-full">
                                        {dayEvents.slice(0, 3).map((ev) => (
                                            <div
                                                key={ev.id}
                                                className="w-full min-w-0 cursor-pointer"
                                                onClick={(e) =>
                                                    handleEventClick(e, ev)
                                                }
                                            >
                                                {renderEventContent(ev)}
                                            </div>
                                        ))}

                                        {dayEvents.length > 3 && (
                                            <div className="text-[10px] text-gray-700 font-semibold">
                                                +{dayEvents.length - 3} more
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}, (prevProps, nextProps) => {
    return (
        prevProps.currentDate.getFullYear() ===
            nextProps.currentDate.getFullYear() &&
        prevProps.currentDate.getMonth() ===
            nextProps.currentDate.getMonth() &&
        prevProps.currentDate.getDate() ===
            nextProps.currentDate.getDate() &&
        prevProps.viewMode === nextProps.viewMode &&
        prevProps.events === nextProps.events &&
        prevProps.onDateChange === nextProps.onDateChange &&
        prevProps.onEventClick === nextProps.onEventClick &&
        prevProps.renderEvent === nextProps.renderEvent &&
        prevProps.renderDayContent === nextProps.renderDayContent &&
        prevProps.dayNames === nextProps.dayNames &&
        prevProps.getDateCardClassName ===
            nextProps.getDateCardClassName
    );
});

export default Calendar;
