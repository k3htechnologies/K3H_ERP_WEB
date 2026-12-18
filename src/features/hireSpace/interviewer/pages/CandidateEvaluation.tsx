import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  InfoIcon,
} from 'lucide-react';
import * as E from 'fp-ts/Either';

import { THEME } from '@/core/constants/theme';
import { useToast } from '@/core/hooks/useToast';
import { runApiWithLoader } from '@/core/utils';
import { convert_hh_mm_ss_to_hh_mm, formatDate_dd_MonthName_yy, formatDate_dd_MonthName_yy_hh_mm } from '@/core/utils/dateFormat';
import { getNameInitials } from '@/core/utils/getNameInitials';
import { Loader } from '@/core/utils/loader';
import { parseDocumentUrls } from '@/core/utils/documentUtils';
import MultiImageViewer from '@/ui/components/ImageViewer/ImageViewer';
import NoDataView from '@/ui/components/NoDataView/NoDataView';
import { Button } from '@/ui/components/forms';
import { TextArea } from '@/ui/components/forms/Textarea';
import HeaderActionBar from '@/ui/components/forms/HeaderActionBar';
import { FieldItem } from '@/ui/components/forms/FieldItem';
import { SkillBadges } from '@/features/hireSpace/jobOpening/components/SkillBadges';
import { CandidateService } from '@/features/hireSpace/jobOpening/services/CandidateService';
import { CandidateInterviewService } from '@/features/hireSpace/jobOpening/services/CandidateInterviewService';
import { useInterviewerListState } from '@/features/hireSpace/interviewer/context/InterviewerListStateContext';
import type {
  AddUpdateInterviewerReviewRequest,
} from '@/features/hireSpace/jobOpening/models/CandidateInterviewModel';
import type { CandidateData, CandidateRoundDetailData } from '@/features/hireSpace/jobOpening/models/CandidateModel';

const RATING_LABELS: Record<number, string> = {
  1: 'Low Fit',
  2: 'Below Average',
  3: 'Meets Bar',
  4: 'Strong Fit',
  5: 'Exceptional',
};

const RECOMMENDATION_OPTIONS = [
  {
    value: 'Recommended',
    label: 'Recommended',
    icon: CheckCircle,
    color: 'text-emerald-700',
    border: 'border-emerald-500',
    bg: 'bg-emerald-50',
    activeRing: 'ring-2 ring-offset-1 ring-emerald-500',
  },
  {
    value: 'Hold',
    label: 'Hold',
    icon: AlertCircle,
    color: 'text-amber-700',
    border: 'border-amber-500',
    bg: 'bg-amber-50',
    activeRing: 'ring-2 ring-offset-1 ring-amber-500',
  },
  {
    value: 'Not Recommended',
    label: 'Not Recommended',
    icon: XCircle,
    color: 'text-red-700',
    border: 'border-red-400',
    bg: 'bg-red-50',
    activeRing: 'ring-2 ring-offset-1 ring-red-500',
  },
];

const renderRecommendationPill = (rec: string) => {
  const resolvedOpt =
    RECOMMENDATION_OPTIONS.find(
      (opt) => opt.value.toLowerCase() === (rec || '').trim().toLowerCase(),
    ) || RECOMMENDATION_OPTIONS[0];
  const Icon = resolvedOpt.icon;
  return (
    <span
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-4 py-1 text-xs font-semibold ${resolvedOpt.border} ${resolvedOpt.bg} ${resolvedOpt.color}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {rec}
    </span>
  );
};

export const CandidateEvaluation: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { listState } = useInterviewerListState();

  const interviewData = listState.selectedInterview ?? undefined;
  const candidateId = Number(interviewData?.CandidateId ?? 0);
  const interviewId = Number(interviewData?.InterviewId ?? 0);
  const stage = interviewData?.Stage ?? undefined;

  const [candidateDetails, setCandidateDetails] = useState<CandidateData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageError, setImageError] = useState(false);

  const [rating, setRating] = useState<number>(0);
  const [recommendation, setRecommendation] = useState<string>('');
  const [remarkText, setRemarkText] = useState<string>('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const activeRound = useMemo<CandidateRoundDetailData | null>(() => {
    const rounds = candidateDetails?.CandidateRoundDetails;
    if (!rounds?.length) return null;
    return (
      rounds.find((r) => r.CandidateInterviewId === interviewId || r.InterviewStage === stage) ||
      rounds[0]
    );
  }, [candidateDetails, stage, interviewId]);

  const isReviewDisabled =
    activeRound?.CanSubmitReview === false || Boolean(activeRound?.IsReviewSubmitted);

  const reviewedRounds = useMemo<CandidateRoundDetailData[]>(() => {
    return (
      candidateDetails?.CandidateRoundDetails?.filter(
        (r) => r.IsReviewSubmitted || r.Remark?.trim() || r.InterviewReviewBy?.trim(),
      ) || []
    );
  }, [candidateDetails]);

  const hasReview = reviewedRounds.length > 0;

  const loadCandidateData = async (canditateId: number) => {
    if (!canditateId) return;
    await runApiWithLoader(
      setIsLoading,
      setLoadingMessage,
      async () => {
        const response = await CandidateService.apiCallPullCandidate({
          CandidateId: canditateId,
          KeepHistory: true,
          Stage: stage,
        });
        if (E.isRight(response)) {
          setCandidateDetails(response.right.Data?.[0] || null);
        } else {
          addToast({ type: 'error', title: response.left.message });
        }
        return response;
      },
      undefined,
      (error: any) => addToast({ type: 'error', title: error.message }),
      undefined,
      'Loading Candidate Details',
    );
  };

  useEffect(() => {
    if (candidateId) {
      loadCandidateData(candidateId);
    }
  }, [candidateId, stage]);

  const validateEvaluationForm = (): {
    isValid: boolean;
    errors: { [key: string]: string };
  } => {
    const newErrors: { [key: string]: string } = {};

    if (!rating) {
      newErrors.rating = 'Please select a rating';
    }

    if (!recommendation) {
      newErrors.recommendation = 'Please select a recommendation';
    }

    if (!remarkText.trim()) {
      newErrors.remark = 'Please enter a remark';
    }

    return {
      isValid: Object.keys(newErrors).length === 0,
      errors: newErrors,
    };
  };

  const renderFieldError = (error?: string) =>
    error ? (
      <div
        style={{
          marginTop: THEME.spacing.sm,
          fontSize: THEME.fontSize.sm,
          color: THEME.colors.error,
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}
      >
        <InfoIcon
          style={{
            fontSize: THEME.fontSize.xs,
            color: THEME.colors.error,
            height: 14,
          }}
        />
        {error}
      </div>
    ) : null;

  const handleSubmitRemark = async () => {
    if (isReviewDisabled) {
      addToast({ type: 'error', title: 'Review cannot be submitted for this candidate' });
      return;
    }

    setErrors({});
    const validation = validateEvaluationForm();
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    if (!candidateId) {
      addToast({ type: 'error', title: 'Candidate information is missing' });
      return;
    }

    await runApiWithLoader(
      setIsSubmitting,
      setLoadingMessage,
      async () => {
        const payload: AddUpdateInterviewerReviewRequest = {
          CandidateId: Number(candidateId),
          Recommend: Number(rating),
          Recommendation: recommendation,
          Remark: remarkText.trim(),
        };
        if (activeRound?.CandidateInterviewId) {
          payload.CandidateInterviewId = activeRound.CandidateInterviewId;
        }

        const response = await CandidateInterviewService.apiCallAddUpdateInterviewerReview(payload);
        if (E.isRight(response)) {
          addToast({
            type: 'success',
            title: response.right.SuccessMessage?.[0] || 'Review submitted successfully',
          });
          setRating(0);
          setRecommendation('');
          setRemarkText('');
          setErrors({});
          await loadCandidateData(Number(candidateId));
        } else {
          addToast({ type: 'error', title: response.left.message });
        }
        return response;
      },
      undefined,
      (error: any) => addToast({ type: 'error', title: error.message }),
      undefined,
      'Submitting Evaluation Review',
    );
  };

  const handleCancel = () => {
    setRating(0);
    setRecommendation('');
    setRemarkText('');
    setErrors({});
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-300 p-6">
      <Loader loading={isLoading} title={loadingMessage}>
        <div />
      </Loader>

      <HeaderActionBar
        titleText="Interview Details"
        cancelText="Back"
        onCancel={() => navigate(-1)}
        isLoading={false}
      />

      <div className="pt-5 space-y-5">
        <section className="border-[0.1px] rounded-xl border-[#33333321] overflow-hidden bg-white">
          <div className="bg-[#E7F2FF] px-3 py-2 border-b border-[#D0D7DE]">
            <h4 className="text-sm font-semibold text-[#1D4ED8]">
              Candidate Details
            </h4>
          </div>

          <div className="p-4 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4 min-w-0">
                {candidateDetails?.Photograph && !imageError ? (
                  <img
                    src={candidateDetails.Photograph}
                    alt={candidateDetails?.FullName || ''}
                    className="w-10 h-10 rounded-full object-cover border border-gray-300 shrink-0"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center text-white font-semibold text-sm shrink-0">
                    {getNameInitials(candidateDetails?.FullName || 'C')}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3
                      className="text-base sm:text-lg font-bold text-gray-900"
                      title={candidateDetails?.FullName || ''}
                    >
                      {candidateDetails?.FullName || '-'}
                    </h3>
                    {activeRound?.InterviewStage && (
                      <span className="rounded-full bg-[#E0E7FF] text-[#4338CA] px-3 py-0.5 text-xs font-semibold whitespace-nowrap">
                        {activeRound.InterviewStage}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center gap-2 flex-wrap text-sm text-gray-500">
                    {candidateDetails?.JobRoleName && (
                      <span className="rounded-full bg-[#F5F3FF] text-[#6D28D9] px-3 py-0.5 text-xs font-semibold whitespace-nowrap">
                        {candidateDetails.JobRoleName}
                      </span>
                    )}
                    {candidateDetails?.DepartmentName && (
                      <>
                        <span className="text-gray-500 text-xl leading-none">•</span>
                        <span className="font-semibold">{candidateDetails.DepartmentName}</span>
                      </>
                    )}
                    {candidateDetails?.YearsOfExperience ? (
                      <>
                        <span className="text-gray-500 text-xl leading-none">•</span>
                        <span className="font-semibold">{candidateDetails.YearsOfExperience} Years Experience</span>
                      </>
                    ) : null}
                  </div>

                  {(candidateDetails?.Address || interviewData?.InterviewDate) && (
                    <div className="mt-3 flex items-center gap-2 flex-wrap text-sm text-gray-500">
                      {candidateDetails?.Address && (
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <MapPin className="h-3.5 w-3.5 text-[#6366F1]" />
                          {candidateDetails.Address}
                        </span>
                      )}

                      {candidateDetails?.Address && interviewData?.InterviewDate && (
                        <span className="text-gray-500 text-xl leading-none">•</span>
                      )}

                      {interviewData?.InterviewDate && (
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          <Clock className="h-3.5 w-3.5 text-[#6366F1] shrink-0" />
                          <span>Scheduled :</span>
                          <span>{formatDate_dd_MonthName_yy(interviewData.InterviewDate)}</span>
                          {interviewData.InterviewTime && (
                            <>
                              <span className="text-gray-500 text-xl leading-none">•</span>
                              <span>{convert_hh_mm_ss_to_hh_mm(interviewData.InterviewTime)}</span>
                            </>
                          )}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* View Resume Button */}
              <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
                {parseDocumentUrls(candidateDetails?.ResumeUrl || '').length > 0 ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-blue-600 text-blue-600 rounded-md text-sm font-medium hover:bg-blue-50 transition">
                    <MultiImageViewer
                      images={parseDocumentUrls(candidateDetails?.ResumeUrl || '')}
                      title="Candidate Resume"
                      size="xl"
                      triggerLabel="View Resume"
                    />
                  </div>
                ) : (
                  <Button
                    color="blue"
                    colorMode="light"
                    size="sm"
                    disabled
                    title="No resume uploaded"
                    className="opacity-50 cursor-not-allowed"
                  >
                    View Resume
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          <div className="flex flex-col gap-5">
            <section className="border-[0.1px] rounded-xl border-[#33333321] overflow-hidden bg-white">
              <div className="bg-[#FFF6EB] px-3 py-2 border-b border-[#D0D7DE]">
                <h4 className="text-sm font-semibold text-[#C2410C]">
                  Job Role & Candidate Profile
                </h4>
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FieldItem label="Job Role" value={candidateDetails?.JobRoleName || '-'} />
                  <FieldItem label="Department" value={candidateDetails?.DepartmentName || '-'} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FieldItem label="Current Company" value={candidateDetails?.CurrentCompany || '-'} />
                  <FieldItem label="Current Role" value={candidateDetails?.CurrentRole || '-'} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FieldItem
                    label="Experience"
                    value={
                      candidateDetails?.YearsOfExperience
                        ? `${candidateDetails.YearsOfExperience} Years Experience`
                        : '-'
                    }
                  />
                  <FieldItem label="Qualification" value={candidateDetails?.HighestQualification || '-'} />
                </div>
                <div>
                  <span className="block text-sm font-medium text-[#1D1D1D80] mb-2">Skills</span>
                  <SkillBadges skills={candidateDetails?.Skills} />
                </div>
              </div>
            </section>

            <section className="border-[0.1px] rounded-xl border-[#33333321] overflow-hidden bg-white">
              <div className="bg-[#FFF6EB] px-3 py-2 border-b border-[#D0D7DE]">
                <h4 className="text-sm font-semibold text-[#C2410C]">
                  Interviewer
                </h4>
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FieldItem
                    label="Interviewer Name"
                    value={activeRound?.InterviewerName || candidateDetails?.InterviewerName || '-'}
                  />
                  {activeRound?.InterviewStage && (
                    <FieldItem
                      label="Interview Stage"
                      value={activeRound.InterviewStage}
                    />
                  )}
                </div>
              </div>
            </section>
          </div>

          <div className="flex flex-col gap-5">
            <section className="border-[0.1px] rounded-xl border-[#33333321] overflow-hidden bg-white">
              <div className="bg-[#F8FAFC] px-4 py-2.5 border-b border-[#D0D7DE]">
                <h4 className="text-sm font-semibold text-[#1e3a8a]">
                  Interview Remarks & Evaluation
                </h4>
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <label className="text-sm font-medium text-gray-900">
                      Overall Rating <span className="text-red-500">*</span>
                    </label>
                    {rating > 0 && (
                      <span className="rounded-md border border-indigo-100 bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#4F46E5]">
                        {rating} / 5 {RATING_LABELS[rating] ? `— ${RATING_LABELS[rating]}` : ''}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-5 gap-2.5">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <Button
                        key={val}
                        fullWidth
                        size="sm"
                        variant={rating === val ? 'solid' : 'outline'}
                        color="primary"
                        disabled={isReviewDisabled}
                        onClick={() => {
                          setRating(val);
                          if (errors.rating) setErrors((prev) => ({ ...prev, rating: '' }));
                        }}
                      >
                        {val}
                      </Button>
                    ))}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-xs font-medium">
                    <span className="text-gray-400">1 (Low)</span>
                    <span className="text-blue-600 font-semibold">3 (Meets Bar)</span>
                    <span className="text-emerald-600 font-semibold">5 (Exceptional)</span>
                  </div>
                  {renderFieldError(errors.rating)}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <label className="text-sm font-medium text-gray-900">
                      Recommendation <span className="text-red-500">*</span>
                    </label>
                    <span className="rounded-md border border-gray-200 bg-white px-2.5 py-0.5 text-xs text-gray-600 font-medium">
                      Selected: <span className="font-semibold text-gray-900">{recommendation || '-'}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {RECOMMENDATION_OPTIONS.map((opt) => {
                      const isSelected = recommendation === opt.value;
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          disabled={isReviewDisabled}
                          onClick={() => {
                            setRecommendation(opt.value);
                            if (errors.recommendation) {
                              setErrors((prev) => ({ ...prev, recommendation: '' }));
                            }
                          }}
                          className={`w-full flex items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-2 text-xs font-semibold whitespace-nowrap transition-all ${isReviewDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                            } ${opt.border} ${opt.bg} ${opt.color} ${isSelected
                              ? `${opt.activeRing} shadow-sm font-bold scale-[1.01]`
                              : 'opacity-85 hover:opacity-100'
                            }`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  {renderFieldError(errors.recommendation)}
                </div>

                <div>
                  <TextArea
                    label="Remarks"
                    required
                    value={remarkText}
                    onChange={(e) => {
                      setRemarkText(e.target.value);
                      if (errors.remark) setErrors((prev) => ({ ...prev, remark: '' }));
                    }}
                    placeholder="Enter Remark"
                    rows={3}
                    disabled={isReviewDisabled}
                    error={errors.remark}
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <Button
                    size="sm"
                    color="gray"
                    variant="solid"
                    colorMode="light"
                    onClick={handleCancel}
                    disabled={isSubmitting || isReviewDisabled}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    color="blue"
                    onClick={handleSubmitRemark}
                    disabled={isSubmitting || isReviewDisabled}
                    loading={isSubmitting}
                  >
                    Submit Remark
                  </Button>
                </div>
              </div>
            </section>

            <section className="border-[0.1px] rounded-xl border-[#33333321] overflow-hidden bg-white">
              <div className="bg-[#F8FAFC] px-4 py-2.5 border-b border-[#D0D7DE]">
                <h4 className="text-sm font-semibold text-[#1e3a8a]">
                  Remarks
                </h4>
              </div>

              <div className="p-4 sm:p-5">
                {!hasReview ? (
                  <div className="flex min-h-[160px] items-center justify-center">
                    <NoDataView message="No remarks found" />
                  </div>
                ) : (
                  <div className="relative pl-6 space-y-6">
                    <div className="absolute left-[5px] top-2 bottom-3 w-[2px] bg-blue-200" />

                    {reviewedRounds.map((round, idx) => (
                      <div key={round.CandidateInterviewId || idx} className="relative">
                        <div className="absolute -left-[25px] top-1 h-3 w-3 rounded-full bg-blue-600 ring-4 ring-white" />

                        <div className="flex items-center justify-between mb-2">
                          <span className="rounded-full bg-purple-100 px-3 py-0.5 text-xs font-medium text-purple-700">
                            {round.InterviewStage || '-'}
                          </span>
                          {round.InterviewReviewDate && (
                            <span className="text-xs text-gray-500 font-normal">
                              {formatDate_dd_MonthName_yy_hh_mm(round.InterviewReviewDate || '')}
                            </span>
                          )}
                        </div>

                        <div className="rounded-xl border border-blue-100/90 bg-white p-4 sm:p-5 shadow-xs space-y-2.5">
                          <div className="grid grid-cols-[130px_16px_1fr] items-center text-sm">
                            <span className="text-gray-500 font-normal">Interviewer</span>
                            <span className="text-gray-400 text-center">:</span>
                            <span className="font-semibold text-gray-900">
                              {round.InterviewReviewBy || round.InterviewerName || '-'}
                            </span>
                          </div>

                          <div className="grid grid-cols-[130px_16px_1fr] items-center text-sm">
                            <span className="text-gray-500 font-normal">Review Date</span>
                            <span className="text-gray-400 text-center">:</span>
                            <span className="font-semibold text-gray-900">
                              {formatDate_dd_MonthName_yy_hh_mm(round.InterviewReviewDate || '') || '-'}
                            </span>
                          </div>

                          {Boolean(round.Recommend && round.Recommend > 0) && (
                            <div className="grid grid-cols-[130px_16px_1fr] items-center text-sm">
                              <span className="text-gray-500 font-normal">Rating</span>
                              <span className="text-gray-400 text-center">:</span>
                              <span className="font-semibold text-gray-900">{round.Recommend}</span>
                            </div>
                          )}

                          {round.Recommendation && (
                            <div className="grid grid-cols-[130px_16px_1fr] items-center text-sm">
                              <span className="text-gray-500 font-normal">Recommendation</span>
                              <span className="text-gray-400 text-center">:</span>
                              <div className="inline-flex">
                                {renderRecommendationPill(round.Recommendation)}
                              </div>
                            </div>
                          )}

                          <div className="pt-1 min-w-0">
                            <span className="block text-sm font-normal text-gray-500 mb-1">
                              Remark
                            </span>
                            <p className="text-sm font-semibold text-gray-900 leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                              {round.Remark || '-'}
                            </p>
                          </div>
                        </div>

                        {idx === reviewedRounds.length - 1 && (
                          <div className="absolute -left-[25px] -bottom-3 h-3 w-3 rounded-full bg-blue-600 ring-4 ring-white" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateEvaluation;
