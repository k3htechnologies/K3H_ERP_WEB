import React from 'react';
import { Edit } from 'lucide-react';
import { getCurrentTime } from '@/core/utils/comman';
import {
  convert_hh_mm_ss_to_hh_mm,
  convert_yy_mm_dd_tt_mm_To_Yyyy_mm_dd,
  formatDate_yyyy_mm_dd,
} from '@/core/utils/dateFormat';
import { getNameInitials } from '@/core/utils/getNameInitials';
import NoDataView from '@/ui/components/NoDataView/NoDataView';
import TooltipText from '@/ui/components/Tooltip/TooltipText';
import { Button } from '@/ui/components/forms';
import type { CandidateInterviewData } from '@/features/hireSpace/jobOpening/models/CandidateInterviewModel';

interface InterviewDetailsPanelProps {
  heading: string;
  interviewCount: number;
  interviews: CandidateInterviewData[];
  emptyMessage: string;
  canAction: boolean;
  onEdit: (interview: CandidateInterviewData) => void;
  className?: string;
}

export const InterviewDetailsPanel: React.FC<InterviewDetailsPanelProps> = ({
  heading,
  interviewCount,
  interviews,
  emptyMessage,
  canAction,
  onEdit,
  className = '',
}) => {
  const todayKey = formatDate_yyyy_mm_dd(new Date());
  const currentTime = getCurrentTime();

  return (
    <section className={`flex h-[89vh] min-h-0 min-w-0 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white p-4 ${className}`}>
      <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
        <h2 className="text-md font-semibold text-gray-900">{heading}</h2>
        <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium uppercase leading-none text-blue-600">
          {interviewCount} {interviewCount === 1 ? 'Interview' : 'Interviews'}
        </span>
      </div>

      <div
        className={`thin-scroll min-h-0 flex-1 overflow-y-auto !overflow-x-hidden pr-1 ${
          interviews.length === 0 ? 'flex items-center justify-center' : 'space-y-3'
        }`}
      >
        {interviews.length === 0 ? (
          <NoDataView message={emptyMessage} />
        ) : (
          interviews.map((interview) => {
            const interviewDateKey = interview.InterviewDate
              ? convert_yy_mm_dd_tt_mm_To_Yyyy_mm_dd(interview.InterviewDate)
              : '';
            const isPastInterview = Boolean(
              interviewDateKey &&
                (interviewDateKey < todayKey ||
                  (interviewDateKey === todayKey &&
                    (interview.InterviewTime || '').slice(0, 5) <= currentTime)),
            );
            const isInterviewCompleted = Boolean(interview.IsInterviewCompleted);
            const isEditDisabled = isPastInterview || isInterviewCompleted;

            return (
              <div
                key={interview.InterviewId}
                className="rounded-lg border border-gray-200 bg-white px-4 py-3"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">
                    {convert_hh_mm_ss_to_hh_mm(interview.InterviewTime || '')}
                  </span>
                  {canAction && (
                    <Button
                      color="transparent"
                      size="xs"
                      defineWidth
                      isborderRadius
                      disabled={isEditDisabled}
                      title={
                        isInterviewCompleted
                          ? 'Interview already completed'
                          : isPastInterview
                            ? 'Interview time has passed'
                            : 'Edit'
                      }
                      onClick={() => onEdit(interview)}
                    >
                      <Edit className={`h-4 w-4 ${isEditDisabled ? 'text-gray-400' : 'text-blue-700'}`} />
                    </Button>
                  )}
                </div>

                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                    {interview.Photograph ? (
                      <img
                        src={interview.Photograph}
                        alt={interview.CandidateName || '-'}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      getNameInitials(interview.CandidateName || '-')
                    )}
                  </span>
                  <div className="min-w-0">
                    <TooltipText
                      text={interview.CandidateName || '-'}
                      maxWidth="100%"
                      tooltipThreshold={22}
                      isApplyBgTextColor
                      tooltipClassName="text-base font-semibold text-gray-900"
                    />
                    <TooltipText
                      text={interview.RoleName || '-'}
                      maxWidth="100%"
                      tooltipThreshold={28}
                      tooltipClassName="text-sm text-gray-500"
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-600 text-xs font-semibold text-white">
                    {getNameInitials(interview.InterviewPanelName || '-')}
                  </div>
                  <span className="text-sm text-gray-500">
                    Interviewer: <span className="text-gray-600">{interview.InterviewPanelName || '-'}</span>
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
