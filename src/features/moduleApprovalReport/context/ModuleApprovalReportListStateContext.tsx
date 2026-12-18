import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from "react";
import type { FilterInfo, SortInfo } from "@/ui/components/DataTable/DataTable";
import { LOCAL_STORAGE_FOR_STATE_KEYS } from "@/core/constants";

export type ModuleApprovalReportListState = {
    page: number;
    pageSize: number;
    searchTerm: string;
    filters: FilterInfo;
    sortInfo: SortInfo | undefined;
    EmployeeId: number;
    EmployeeName: string;
};

const STORAGE_KEY = LOCAL_STORAGE_FOR_STATE_KEYS.MODULE_APPROVAL_REPORT;

const getInitialState = (): ModuleApprovalReportListState => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);

        if (stored) {
            const parsed = JSON.parse(stored) as ModuleApprovalReportListState;
            return {
                ...parsed,
                EmployeeId: parsed.EmployeeId || 0,
                EmployeeName: parsed.EmployeeName || "",
            };
        }
    } catch (error) {
        console.error('Error loading Module Approval Report list state:', error);
    }

    return {
        page: 1,
        pageSize: 20,
        searchTerm: "",
        filters: {},
        sortInfo: undefined,
        EmployeeId: 0,
        EmployeeName: "",
    };
};

type ModuleApprovalReportListStateContextType = {
    listState: ModuleApprovalReportListState;
    updateListState: (updates: Partial<ModuleApprovalReportListState>) => void;
    resetFilters: () => void;
    resetToDefault: () => void;
    setModuleApprovalReportContext: (employeeName: string, employeeId: number) => void;
    clearModuleApprovalReportContext: () => void;
};

const ModuleApprovalReportListStateContext = createContext<ModuleApprovalReportListStateContextType | null>(null);

export const ModuleApprovalReportListStateProvider = ({ children }: { children: ReactNode }) => {
    const [listState, setListState] = useState<ModuleApprovalReportListState>(() => getInitialState());

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(listState));
        } catch (error) {
            console.error('Error saving Module Approval Report list state:', error);
        }
    }, [listState]);

    const updateListState = useCallback((updates: Partial<ModuleApprovalReportListState>) => {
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
        const defaultState: ModuleApprovalReportListState = {
            page: 1,
            pageSize: 20,
            searchTerm: "",
            filters: {},
            sortInfo: undefined,
            EmployeeId: 0,
            EmployeeName: "",
        };
        setListState(defaultState);
    }, []);

    const setModuleApprovalReportContext = useCallback((employeeName: string, employeeId: number) => {
        setListState((prev) => ({
            ...prev,
            employeeId,
            employeeName,
        }));
    }, []);

    const clearModuleApprovalReportContext = useCallback(() => {
        setListState((prev) => ({
            ...prev,
            employeeId: 0,
            employeeName: "",
        }));
    }, []);

    const contextValue = useMemo<ModuleApprovalReportListStateContextType>(
        () => ({
            listState,
            updateListState,
            resetFilters,
            resetToDefault,
            setModuleApprovalReportContext,
            clearModuleApprovalReportContext,
        }),
        [listState, updateListState, resetFilters, resetToDefault, setModuleApprovalReportContext, clearModuleApprovalReportContext]
    );

    return (
        <ModuleApprovalReportListStateContext.Provider value={contextValue}>
            {children}
        </ModuleApprovalReportListStateContext.Provider>
    );
};

export const useModuleApprovalReportListState = () => {
    const ctx = useContext(ModuleApprovalReportListStateContext);
    if (!ctx) {
        throw new Error("useModuleApprovalReportListState must be used inside ModuleApprovalReportListStateProvider");
    }
    return ctx;
};

