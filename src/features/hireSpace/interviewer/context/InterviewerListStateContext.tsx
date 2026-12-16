import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react';
import { LOCAL_STORAGE_FOR_STATE_KEYS } from '@/core/constants';
import type { CandidateInterviewData } from '@/features/hireSpace/jobOpening/models/CandidateInterviewModel';
import type { FilterInfo } from '@/ui/components/DataTable/DataTable';

export type InterviewerListState = {
  searchTerm: string;
  activeTab: 'candidates' | 'calendar';
  selectedDate: string;
  filters?: FilterInfo;
  page?: number;
  selectedInterview?: CandidateInterviewData | null;
};

const STORAGE_KEY = LOCAL_STORAGE_FOR_STATE_KEYS.INTERVIEWER;

const getInitialState = (): InterviewerListState => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored) {
      const parsed = JSON.parse(stored) as InterviewerListState;
      return {
        searchTerm: parsed.searchTerm || '',
        activeTab: parsed.activeTab || 'candidates',
        selectedDate: parsed.selectedDate || '',
        filters: parsed.filters || {},
        page: parsed.page || 1,
        selectedInterview: parsed.selectedInterview ?? null,
      };
    }
  } catch (error) {
    console.error('Error loading interviewer list state:', error);
  }

  return {
    searchTerm: '',
    activeTab: 'candidates',
    selectedDate: '',
    filters: {},
    page: 1,
    selectedInterview: null,
  };
};

type InterviewerListStateContextType = {
  listState: InterviewerListState;
  updateListState: (updates: Partial<InterviewerListState>) => void;
};

const InterviewerListStateContext = createContext<InterviewerListStateContextType | null>(null);

export const InterviewerListStateProvider = ({ children }: { children: ReactNode }) => {
  const [listState, setListState] = useState<InterviewerListState>(() => getInitialState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(listState));
    } catch (error) {
      console.error('Error saving interviewer list state:', error);
    }
  }, [listState]);

  const updateListState = useCallback((updates: Partial<InterviewerListState>) => {
    setListState((prev) => {
      const next = { ...prev, ...updates };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (error) {
        console.error('Error saving interviewer list state:', error);
      }
      return next;
    });
  }, []);

  const contextValue = useMemo<InterviewerListStateContextType>(
    () => ({
      listState,
      updateListState,
    }),
    [listState, updateListState],
  );

  return (
    <InterviewerListStateContext.Provider value={contextValue}>
      {children}
    </InterviewerListStateContext.Provider>
  );
};

export const useInterviewerListState = () => {
  const context = useContext(InterviewerListStateContext);
  if (!context) {
    throw new Error('useInterviewerListState must be used within an InterviewerListStateProvider');
  }
  return context;
};
