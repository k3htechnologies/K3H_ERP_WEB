import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from "react";
import type { FilterInfo, SortInfo } from "@/ui/components/DataTable/DataTable";
import { LOCAL_STORAGE_FOR_STATE_KEYS } from "@/core/constants";

export type RentTrackingListState = {
    page: number;
    pageSize: number;
    searchTerm: string;
    filters: FilterInfo;
    sortInfo: SortInfo | undefined;
    projectId: number;
    RentTrackingId: number;
    Title: string;
};

const STORAGE_KEY = LOCAL_STORAGE_FOR_STATE_KEYS.RENT_TRACKING;

const getInitialState = (): RentTrackingListState => {

    try {

        const stored = localStorage.getItem(STORAGE_KEY);

        if (stored) {

            const parsed = JSON.parse(stored) as RentTrackingListState;

            return {
                ...parsed,
                RentTrackingId: parsed.RentTrackingId || 0,
                Title: parsed.Title || "",
                projectId: parsed.projectId || 0

            };
        }
    } catch (error) {

        console.error('Error loading RentTracking list state:', error);
    }

    return {
        page: 1,
        pageSize: 20,
        searchTerm: "",
        filters: {},
        sortInfo: undefined,
        projectId: 0,
        RentTrackingId: 0,
        Title: '',
    };
};


type Ctx = {
    listState: RentTrackingListState;
    updateListState: (newState: Partial<RentTrackingListState>) => void;
    resetFilters: () => void;
    resetToDefault: () => void;
    clearRentTrackingContext: () => void;
};

const RentTrackingListStateContext = createContext<Ctx | null>(null);

export const RentTrackingListStateProvider = ({ children }: { children: ReactNode }) => {

    const [listState, setListState] = useState<RentTrackingListState>(() => getInitialState());

    useEffect(() => {

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(listState));
        } catch (error) {
            console.error('Error saving RentTracking list state:', error);
        }

    }, [listState]);

    const updateListState = useCallback((updates: Partial<RentTrackingListState>) => {
        setListState((prev) => ({ ...prev, ...updates }));
    }, []);

    const resetFilters = useCallback(() => {
        setListState((prev) => ({
            ...prev,
            filters: {},
            searchTerm: "",
            sortInfo: undefined,
            page: 1,
        }));
    }, []);


    const resetToDefault = useCallback(() => {
        const defaultState: RentTrackingListState = {
            page: 1,
            pageSize: 20,
            searchTerm: "",
            filters: {},
            sortInfo: undefined,
            RentTrackingId: 0,
            Title: "",
            projectId: 0,
        };
        setListState(defaultState);
    }, []);

    const clearRentTrackingContext = useCallback(() => {
        setListState((prev) => ({
            ...prev,
            RentTrackingId: 0,
            projectId: 0,
            Title: "",
        }));
    }, []);

    const contextValue = useMemo(() => ({
        listState,
        updateListState,
        resetFilters,
        resetToDefault,
        clearRentTrackingContext
    }), [listState, updateListState, resetFilters, resetToDefault, clearRentTrackingContext]);

    return (
        <RentTrackingListStateContext.Provider value={contextValue}> {children} </RentTrackingListStateContext.Provider>
    );
};

export const useRentTrackingListState = () => {
    const ctx = useContext(RentTrackingListStateContext);
    if (!ctx) throw new Error("useRentTrackingListState must be used inside RentTrackingListStateProvider");
    return ctx;
};