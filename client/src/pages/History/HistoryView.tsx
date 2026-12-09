import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiClient from '../../services/api';
import AppShell from '../../components/layout/AppShell';
import {
  History,
  Loader2,
  Award,
  FileText,
  Calendar,
  ChevronRight,
  Download,
  Mic,
  MessageSquareText,
} from 'lucide-react';

interface InterviewSummary {
  id: string;
  title: string;
  role: string;
  experienceLevel: string;
  description?: string | null;
  status: string;
  createdAt: string;
  recordCount: number;
  averageScore: number | null;
}

interface InterviewRecordItem {
  id: number;
  questionId: string;
  questionText: string;
  transcript: string | null;
  technicalScore: number;
  completenessScore: number;
  communicationScore: number;
  compositeScore: number;
  feedback?: { note?: string } | null;
}

const scoreBadge = (score: number) =>
  score >= 80
    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
    : 'border-amber-200 bg-amber-50 text-amber-700';

const MiniScore: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2">
    <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
      <span>{label}</span>
      <span className="font-mono font-semibold text-slate-800">{value}%</span>
    </div>
    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
      <div
        className={`h-full rounded-full ${value >= 80 ? 'bg-emerald-500' : 'bg-indigo-500'}`}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  </div>
);

export const HistoryView: React.FC = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<InterviewSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedSession, setSelectedSession] = useState<InterviewSummary | null>(null);
  const [records, setRecords] = useState<InterviewRecordItem[]>([]);
  const [loadingDetails, setLoadingDetails] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    ApiClient.get('/interview')
      .then((res) => {
        if (mounted && Array.isArray(res?.data)) {
          setSessions(res.data);
          if (res.data.length > 0) {
            handleSelectSession(res.data[0]);
          }
        }
      })
      .catch((err) => console.error('Failed to load interview history:', err))
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSelectSession = async (session: InterviewSummary) => {
    setSelectedSession(session);
    setLoadingDetails(true);
    try {
      const res = await ApiClient.get(`/interview/${session.id}`);
      if (res?.data?.records) {
        setRecords(res.data.records);
      } else {
        setRecords([]);
      }
    } catch (err) {
      console.error('Failed to load session records:', err);
      setRecords([]);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleDownloadReport = () => {
    if (!selectedSession) return;
    const lines = [
      `# PrepMind AI — Interview Diagnostic Report`,
      `**Session:** ${selectedSession.title}`,
      `**Role:** ${selectedSession.role} (${selectedSession.experienceLevel})`,
      `**Status:** ${selectedSession.status}`,
      `**Overall Average Score:** ${selectedSession.averageScore ?? 'N/A'}%`,
      selectedSession.description ? `**Focus Description:** ${selectedSession.description}` : '',
      ``,
      `## Question-by-Question Breakdown`,
      ...records.map(
        (r, i) =>
          `### Q${i + 1}: ${r.questionText}\n- **Composite Score:** ${r.compositeScore}% (Technical: ${r.technicalScore}%, Completeness: ${r.completenessScore}%, Communication: ${r.communicationScore}%)\n- **Transcript:** ${r.transcript || '[No transcript]'}\n- **Note:** ${r.feedback?.note || 'N/A'}\n`
      ),
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prepmind-report-${selectedSession.id.slice(0, 8)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell
      eyebrow="Archive"
      title="Interview history"
      description="Review transcripts, per-question rubrics and download reports for every completed session."
      width="wide"
      actions={
        <button onClick={() => navigate('/interview')} className="btn-primary-maven">
          <Mic className="h-4 w-4" /> New interview
        </button>
      }
    >
      {loading ? (
        <div className="card-maven flex items-center justify-center gap-3 p-14 text-sm text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
          <span>Loading interview sessions…</span>
        </div>
      ) : sessions.length === 0 ? (
        <div className="card-maven mx-auto flex max-w-xl flex-col items-center p-12 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-indigo-500">
            <History className="h-8 w-8" />
          </span>
          <h2 className="mt-5 text-lg font-bold text-slate-900">No past interviews yet</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
            Complete a mock interview to review transcripts, per-question rubrics and downloadable reports here.
          </p>
          <button onClick={() => navigate('/interview')} className="btn-primary-maven mt-6 px-5">
            <Mic className="h-4 w-4" /> Start mock interview
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Sessions list */}
          <div className="space-y-3 lg:col-span-4">
            <h2 className="px-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
              Sessions ({sessions.length})
            </h2>
            <div className="space-y-2.5 lg:max-h-[calc(100vh-14rem)] lg:overflow-y-auto lg:pr-1">
              {sessions.map((s) => {
                const isSelected = selectedSession?.id === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => handleSelectSession(s)}
                    className={`block w-full rounded-2xl border p-4 text-left transition-all ${
                      isSelected
                        ? 'border-indigo-300 bg-white shadow-lift ring-1 ring-indigo-200'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-soft'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                        {s.role}
                      </span>
                      {s.averageScore !== null && (
                        <span className={`rounded-full border px-2 py-0.5 text-xs font-bold ${scoreBadge(s.averageScore)}`}>
                          {s.averageScore}%
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-slate-900">{s.title}</h3>
                    <div className="mt-3 flex items-center justify-between text-[11.5px] text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(s.createdAt).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-0.5 font-semibold capitalize">
                        {s.experienceLevel} <ChevronRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detail */}
          <div className="space-y-5 lg:col-span-8">
            {selectedSession && (
              <>
                <div className="card-maven flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-indigo-600">
                      <Award className="h-6 w-6" />
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">{selectedSession.title}</h2>
                      <p className="mt-0.5 text-[13px] text-slate-500">
                        {selectedSession.role} · <span className="capitalize">{selectedSession.experienceLevel}</span> ·{' '}
                        {selectedSession.averageScore !== null
                          ? `Average score ${selectedSession.averageScore}%`
                          : `Status: ${selectedSession.status}`}
                      </p>
                    </div>
                  </div>

                  {records.length > 0 && (
                    <button onClick={handleDownloadReport} className="btn-ghost-maven shrink-0">
                      <Download className="h-4 w-4 text-indigo-600" /> Download report
                    </button>
                  )}
                </div>

                {loadingDetails ? (
                  <div className="card-maven flex items-center justify-center gap-2 p-10 text-sm text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                    <span>Loading transcripts…</span>
                  </div>
                ) : records.length === 0 ? (
                  <div className="card-maven flex flex-col items-center p-10 text-center">
                    <MessageSquareText className="h-8 w-8 text-slate-300" />
                    <p className="mt-3 text-sm text-slate-500">
                      No evaluated question records saved for this session yet.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {records.map((r, idx) => (
                      <article key={r.id} className="card-maven space-y-4 p-5 sm:p-6">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-600">
                              {idx + 1}
                            </span>
                            <p className="pt-0.5 text-sm font-bold leading-snug text-slate-900">{r.questionText}</p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold ${scoreBadge(
                              r.compositeScore
                            )}`}
                          >
                            {r.compositeScore}%
                          </span>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">
                          <MiniScore label="Technical" value={r.technicalScore} />
                          <MiniScore label="Completeness" value={r.completenessScore} />
                          <MiniScore label="Communication" value={r.communicationScore} />
                        </div>

                        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-[13px] leading-relaxed text-slate-700">
                          <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                          <span className="whitespace-pre-wrap">{r.transcript || '[No transcript]'}</span>
                        </div>
                        {r.feedback?.note && (
                          <p className="border-l-2 border-indigo-200 pl-3 text-[13px] leading-relaxed text-slate-600">
                            {r.feedback.note}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default HistoryView;
