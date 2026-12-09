import React, { useEffect } from 'react';
import { X, AlertTriangle, CheckCircle2, ArrowRight, Award, Zap, BookOpen, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ScoreRing from './ui/ScoreRing';

export interface EvaluationData {
  overallScore?: number;
  technicalAccuracyScore?: number;
  communicationClarityScore?: number;
  relevanceScore?: number;
  keyStrengths?: string[];
  areasToImprove?: string[];
  detailedFeedback?: string;
  detectedWeaknesses?: Array<{
    topic: string;
    category?: string;
    description: string;
    severity?: 'low' | 'medium' | 'high';
  }>;
}

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  evaluationData: EvaluationData | null;
}

const SEVERITY_STYLES: Record<string, string> = {
  high: 'border-rose-200 bg-rose-50 text-rose-700',
  medium: 'border-amber-200 bg-amber-50 text-amber-700',
  low: 'border-slate-200 bg-slate-100 text-slate-600',
};

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose, evaluationData }) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !evaluationData) return null;

  const overallScore = evaluationData.overallScore ?? evaluationData.technicalAccuracyScore ?? 82;
  const technicalScore = evaluationData.technicalAccuracyScore ?? overallScore;
  const completenessScore = evaluationData.relevanceScore;
  const commScore = evaluationData.communicationClarityScore ?? 88;
  const weaknesses = evaluationData.detectedWeaknesses || [
    {
      topic: 'State Management & Async Effects',
      category: 'React Engineering',
      description: 'Struggled with race conditions in async effect cleanup handlers.',
      severity: 'high' as const,
    },
  ];

  const metrics = [
    { label: 'Technical accuracy', value: technicalScore, color: 'bg-indigo-500' },
    ...(completenessScore !== undefined
      ? [{ label: 'Completeness', value: completenessScore, color: 'bg-cyan-500' }]
      : []),
    { label: 'Communication', value: commScore, color: 'bg-emerald-500' },
  ];

  const handleGenerateRemediation = () => {
    onClose();
    const primaryWeakness = weaknesses[0]?.topic || 'React Fundamentals';
    navigate(`/e-learning?topic=${encodeURIComponent(primaryWeakness)}`);
  };

  const handleDownloadReport = () => {
    const lines = [
      `# PrepMind AI — Diagnostic Evaluation Report`,
      `**Overall Composite Score:** ${overallScore}%`,
      `**Technical Accuracy:** ${evaluationData.technicalAccuracyScore ?? overallScore}%`,
      `**Vocal Fluency / Communication:** ${commScore}%`,
      ``,
      evaluationData.detailedFeedback ? `## Executive Summary\n${evaluationData.detailedFeedback}\n` : '',
      evaluationData.keyStrengths?.length
        ? `## Key Strengths\n${evaluationData.keyStrengths.map((s) => `- ${s}`).join('\n')}\n`
        : '',
      weaknesses.length
        ? `## Detected Knowledge Gaps\n${weaknesses
            .map((w) => `- **${w.topic}** (${w.severity || 'medium'}): ${w.description}`)
            .join('\n')}\n`
        : '',
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prepmind-diagnostic-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-ink-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-title"
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white font-sans text-slate-900 shadow-2xl"
      >
        {/* Header */}
        <div className="surface-ink relative flex items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-indigo-200">
              <Award className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="feedback-title" className="font-display text-lg font-extrabold tracking-tight">
                  AI diagnostic report
                </h2>
                <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-100">
                  L5 rubric
                </span>
              </div>
              <p className="text-xs text-ink-200">Scoring breakdown &amp; targeted gap analysis</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close report"
            className="rounded-xl p-2 text-ink-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto bg-white p-6">
          <div className="grid grid-cols-1 items-center gap-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-[auto_1fr]">
            <div className="flex justify-center">
              <ScoreRing value={overallScore} size={112} stroke={10} caption="Overall" />
            </div>
            <div className="space-y-3.5">
              {metrics.map((m) => (
                <div key={m.label}>
                  <div className="mb-1.5 flex items-center justify-between text-[13px]">
                    <span className="font-medium text-slate-600">{m.label}</span>
                    <span className="font-mono font-semibold text-slate-900">{m.value}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${m.color}`}
                      style={{ width: `${Math.max(0, Math.min(100, m.value))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {evaluationData.detailedFeedback && (
            <div className="space-y-2 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700">
                <Zap className="h-3.5 w-3.5" /> Executive summary
              </span>
              <p className="text-sm leading-relaxed text-slate-700">{evaluationData.detailedFeedback}</p>
            </div>
          )}

          {evaluationData.keyStrengths && evaluationData.keyStrengths.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Verified competencies</h3>
              <ul className="space-y-2">
                {evaluationData.keyStrengths.map((str, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>Detected knowledge gaps for remediation</span>
            </div>

            <div className="space-y-2.5">
              {weaknesses.map((weakness, i) => (
                <div key={i} className="space-y-1 rounded-xl border border-amber-200/80 bg-white p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-bold text-slate-900">{weakness.topic}</span>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold capitalize ${
                        SEVERITY_STYLES[weakness.severity || 'medium']
                      }`}
                    >
                      {weakness.severity || 'medium'} severity
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">{weakness.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 p-4 sm:flex-row">
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <button onClick={onClose} className="btn-ghost-maven flex-1 px-4 py-2 text-[13px] sm:flex-none">
              Close
            </button>
            <button onClick={handleDownloadReport} className="btn-ghost-maven px-4 py-2 text-[13px]">
              <Download className="h-4 w-4 text-indigo-600" />
              <span>Export</span>
            </button>
          </div>
          <button onClick={handleGenerateRemediation} className="btn-primary-maven w-full px-5 py-2 text-[13px] sm:w-auto">
            <BookOpen className="h-4 w-4" />
            <span>Generate remediation syllabus</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FeedbackModal;
