import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from "react";
import type { FilterInfo, SortInfo } from "@/ui/components/DataTable/DataTable";
import { LOCAL_STORAGE_FOR_STATE_KEYS } from "@/core/constants";

export type LoanApplicationListState = {
    page: number;
    pageSize: number;
    searchTerm: string;
    filters: FilterInfo;
    sortInfo: SortInfo | undefined;
    loanId: string;
};

const STORAGE_KEY = LOCAL_STORAGE_FOR_STATE_KEYS.LOAN_APPLICATION;

const getInitialState = (): LoanApplicationListState => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);

        if (stored) {
            const parsed = JSON.parse(stored) as LoanApplicationListState;
            return {
                ...parsed,
                loanId: parsed.loanId || "",
            };
        }
    } catch (error) {
        console.error("Error loading loan application list state:", error);
    }

    return {
        page: 1,
        pageSize: 20,
        searchTerm: "",
        filters: {},
        sortInfo: undefined,
        loanId: "",
    };
};

type LoanApplicationListStateContextType = {
    listState: LoanApplicationListState;
    updateListState: (updates: Partial<LoanApplicationListState>) => void;
    resetFilters: () => void;
    resetToDefault: () => void;
    setLoanContext: (loanId: string) => void;
    clearLoanContext: () => void;
};

const LoanApplicationListStateContext = createContext<LoanApplicationListStateContextType | null>(null);

export const LoanApplicationListStateProvider = ({ children }: { children: ReactNode }) => {
    const [listState, setListState] = useState<LoanApplicationListState>(() => getInitialState());

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(listState));
        } catch (error) {
            console.error("Error saving loan application list state:", error);
        }
    }, [listState]);

    const updateListState = useCallback((updates: Partial<LoanApplicationListState>) => {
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
        const defaultState: LoanApplicationListState = {
            page: 1,
            pageSize: 20,
            searchTerm: "",
            filters: {},
            sortInfo: undefined,
            loanId: "",
        };
        setListState(defaultState);
    }, []);

    const setLoanContext = useCallback((loanId: string) => {
        setListState((prev) => ({
            ...prev,
            loanId,
        }));
    }, []);

    const clearLoanContext = useCallback(() => {
        setListState((prev) => ({
            ...prev,
            loanId: "",
        }));
    }, []);

    const contextValue = useMemo<LoanApplicationListStateContextType>(
        () => ({
            listState,
            updateListState,
            resetFilters,
            resetToDefault,
            setLoanContext,
            clearLoanContext,
        }),
        [listState, updateListState, resetFilters, resetToDefault, setLoanContext, clearLoanContext]
    );

    return (
        <LoanApplicationListStateContext.Provider value={contextValue}>
            {children}
        </LoanApplicationListStateContext.Provider>
    );
};

export const useLoanApplicationListState = () => {
    const ctx = useContext(LoanApplicationListStateContext);
    if (!ctx) {
        throw new Error("useLoanApplicationListState must be used inside LoanApplicationListStateProvider");
    }
    return ctx;
};