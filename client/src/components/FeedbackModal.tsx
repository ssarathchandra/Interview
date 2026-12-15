import React from 'react';
import { X, AlertTriangle, CheckCircle2, ArrowRight, Award, Zap, BookOpen, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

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

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose, evaluationData }) => {
  const navigate = useNavigate();

  if (!isOpen || !evaluationData) return null;

  const overallScore = evaluationData.overallScore ?? evaluationData.technicalAccuracyScore ?? 82;
  const commScore = evaluationData.communicationClarityScore ?? 88;
  const weaknesses = evaluationData.detectedWeaknesses || [
    {
      topic: 'State Management & Async Effects',
      category: 'React Engineering',
      description: 'Struggled with race conditions in async effect cleanup handlers.',
      severity: 'high' as const,
    },
  ];

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (overallScore / 100) * circumference;

  const handleGenerateRemediation = () => {
    onClose();
    const primaryWeakness = weaknesses[0]?.topic || 'React Fundamentals';
    navigate(`/e-learning?topic=${encodeURIComponent(primaryWeakness)}`);
  };

  const handleDownloadReport = () => {
    const lines = [
      `# SkillForge AI — Diagnostic Evaluation Report`,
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
    a.download = `SkillForge-diagnostic-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl overflow-hidden bg-white rounded-2xl border border-slate-200 shadow-2xl text-slate-900 max-h-[90vh] flex flex-col font-sans">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight text-slate-900">AI Diagnostic Report</h2>
                <span className="badge-maven-indigo text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
                  L5 Rubric
                </span>
              </div>
              <p className="text-xs text-slate-500">Scoring breakdown &amp; targeted gap analysis</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-white">
          {/* Score Gauges Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Technical Score Gauge */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="relative flex items-center justify-center w-24 h-24 shrink-0">
                <svg className="w-24 h-24 transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    className="stroke-slate-200"
                    strokeWidth="7"
                    fill="transparent"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    className="stroke-indigo-600 transition-all duration-1000 ease-out"
                    strokeWidth="7"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-2xl font-bold text-slate-900">{overallScore}%</span>
                  <span className="text-[9px] font-bold uppercase text-slate-500">SCORE</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-sm">Technical Accuracy</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Evaluated on algorithmic depth and architectural rigor.
                </p>
              </div>
            </div>

            {/* Communication Rating */}
            <div className="flex flex-col justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Vocal Fluency</span>
                <span className="text-xl font-bold text-emerald-600">{commScore}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 my-2 overflow-hidden">
                <div
                  className="bg-emerald-500 h-2 rounded-full transition-all duration-700"
                  style={{ width: `${commScore}%` }}
                />
              </div>
              <p className="text-xs text-slate-600">
                Speech cadence &amp; STAR response structure.
              </p>
            </div>
          </div>

          {/* Narrative Detailed Feedback */}
          {evaluationData.detailedFeedback && (
            <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-100 space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-indigo-600" /> Executive Summary
              </span>
              <p className="text-sm text-slate-700 leading-relaxed">{evaluationData.detailedFeedback}</p>
            </div>
          )}

          {/* Strengths */}
          {evaluationData.keyStrengths && evaluationData.keyStrengths.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                Verified Competencies
              </span>
              <ul className="space-y-2">
                {evaluationData.keyStrengths.map((str, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Detected Knowledge Gaps & Weaknesses Card */}
          <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 space-y-3">
            <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Detected Knowledge Gaps for Remediation</span>
            </div>

            <div className="space-y-2">
              {weaknesses.map((weakness, i) => (
                <div key={i} className="p-3 rounded-lg bg-white border border-amber-200/80 flex flex-col gap-1 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">{weakness.topic}</span>
                    <span className="badge-maven-amber text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                      {weakness.severity || 'Medium'} Severity
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-normal">{weakness.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="btn-ghost-maven text-xs font-semibold flex-1 sm:flex-none"
            >
              Close Report
            </button>
            <button
              onClick={handleDownloadReport}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
          </div>
          <button
            onClick={handleGenerateRemediation}
            className="btn-primary-maven text-xs font-bold uppercase tracking-wider w-full sm:w-auto"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Generate Remediation Syllabus</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FeedbackModal;

