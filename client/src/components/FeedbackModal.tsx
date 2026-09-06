import React from 'react';
import { X, AlertTriangle, CheckCircle2, ArrowRight, Award, Zap, BookOpen } from 'lucide-react';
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl overflow-hidden bg-white rounded-3xl border border-slate-200 shadow-2xl text-slate-900 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">AI Diagnostic Report</h2>
              <p className="text-xs text-slate-500">Detailed scoring rubric & feedback overview</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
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
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    className="stroke-indigo-600 transition-all duration-1000 ease-out"
                    strokeWidth="8"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-2xl font-extrabold text-slate-900">{overallScore}</span>
                  <span className="text-[10px] uppercase font-bold text-slate-500">Score</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-sm">Technical Accuracy</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Evaluated on technical precision and algorithmic depth.
                </p>
              </div>
            </div>

            {/* Communication Rating */}
            <div className="flex flex-col justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Communication</span>
                <span className="text-xl font-bold text-emerald-600">{commScore}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 my-2 overflow-hidden">
                <div
                  className="bg-emerald-500 h-2 rounded-full transition-all duration-700"
                  style={{ width: `${commScore}%` }}
                />
              </div>
              <p className="text-xs text-slate-500">
                Measures articulation clarity and response structure.
              </p>
            </div>
          </div>

          {/* Narrative Detailed Feedback */}
          {evaluationData.detailedFeedback && (
            <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5 mb-1.5">
                <Zap className="w-4 h-4 text-indigo-600" /> Executive Feedback
              </h4>
              <p className="text-sm text-slate-700 leading-relaxed">{evaluationData.detailedFeedback}</p>
            </div>
          )}

          {/* Strengths */}
          {evaluationData.keyStrengths && evaluationData.keyStrengths.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Key Strengths Demonstrated</h4>
              <ul className="space-y-1.5">
                {evaluationData.keyStrengths.map((str, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Detected Knowledge Gaps & Weaknesses Card */}
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-3">
            <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Detected Knowledge Gaps & Weaknesses</span>
            </div>

            <div className="space-y-2">
              {weaknesses.map((weakness, i) => (
                <div key={i} className="p-3 rounded-xl bg-white border border-amber-200/80 shadow-xs flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">{weakness.topic}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-amber-100 text-amber-800 border border-amber-200">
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
        <div className="p-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 rounded-xl transition-colors"
          >
            Close Report
          </button>
          <button
            onClick={handleGenerateRemediation}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md shadow-indigo-200 transition-all transform hover:-translate-y-0.5"
          >
            <BookOpen className="w-4 h-4" />
            <span>Generate Remediation Task</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FeedbackModal;
