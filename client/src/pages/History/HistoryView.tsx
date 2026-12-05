import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiClient from '../../services/api';
import {
  ArrowLeft,
  History,
  Loader2,
  Award,
  FileText,
  Calendar,
  ChevronRight,
  Download,
  Mic,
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
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8 flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
      <div className="max-w-7xl mx-auto w-full space-y-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-white border border-transparent hover:border-slate-200 transition-colors text-xs font-semibold shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>

          <span className="badge-maven-indigo text-xs font-bold uppercase px-3 py-1 rounded-full flex items-center gap-1.5">
            <History className="w-3.5 h-3.5" /> Past Interview History
          </span>
        </div>

        {loading ? (
          <div className="p-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center gap-3 text-sm text-slate-600">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
            <span>Loading interview sessions...</span>
          </div>
        ) : sessions.length === 0 ? (
          <div className="p-12 rounded-2xl bg-white border border-slate-200 text-center space-y-4">
            <History className="w-10 h-10 text-slate-300 mx-auto" />
            <h2 className="text-lg font-bold text-slate-900">No Past Interviews Yet</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Complete a mock interview session to review transcripts, per-question rubrics, and downloadable reports here.
            </p>
            <button
              onClick={() => navigate('/interview')}
              className="btn-primary-maven px-5 py-2.5 text-xs font-bold uppercase mx-auto"
            >
              <Mic className="w-4 h-4" /> Start Mock Interview
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left List: Sessions */}
            <div className="lg:col-span-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
                Sessions ({sessions.length})
              </h3>
              {sessions.map((s) => {
                const isSelected = selectedSession?.id === s.id;
                return (
                  <div
                    key={s.id}
                    onClick={() => handleSelectSession(s)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-indigo-50/70 border-indigo-300 shadow-sm'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-indigo-600 uppercase">
                        {s.role}
                      </span>
                      {s.averageScore !== null && (
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            s.averageScore >= 80
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {s.averageScore}%
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 mt-1">{s.title}</h4>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(s.createdAt).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-0.5 uppercase font-semibold">
                        {s.experienceLevel} <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Detail: Transcripts & Scores */}
            <div className="lg:col-span-8 space-y-4">
              {selectedSession && (
                <>
                  <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                        <Award className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-lg font-extrabold text-slate-900">
                          {selectedSession.title}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {selectedSession.role} &bull; {selectedSession.experienceLevel.toUpperCase()} &bull;{' '}
                          {selectedSession.averageScore !== null
                            ? `Average Score: ${selectedSession.averageScore}%`
                            : `Status: ${selectedSession.status}`}
                        </p>
                      </div>
                    </div>

                    {records.length > 0 && (
                      <button
                        onClick={handleDownloadReport}
                        className="btn-primary-maven px-4 py-2 text-xs font-bold uppercase tracking-wider shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Report</span>
                      </button>
                    )}
                  </div>

                  {loadingDetails ? (
                    <div className="p-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center gap-2 text-xs text-slate-500">
                      <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                      <span>Loading transcripts...</span>
                    </div>
                  ) : records.length === 0 ? (
                    <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center text-xs text-slate-500">
                      No evaluated question records saved for this session yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {records.map((r, idx) => (
                        <div
                          key={r.id}
                          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-indigo-600 uppercase">
                              Question {idx + 1}
                            </span>
                            <span
                              className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                                r.compositeScore >= 80
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}
                            >
                              {r.compositeScore}% (Tech {r.technicalScore}% / Comp {r.completenessScore}% / Comm {r.communicationScore}%)
                            </span>
                          </div>
                          <p className="text-sm font-bold text-slate-900">{r.questionText}</p>
                          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start gap-2">
                            <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span>{r.transcript || '[No transcript]'}</span>
                          </div>
                          {r.feedback?.note && (
                            <p className="text-xs text-slate-500">{r.feedback.note}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto w-full pt-12 pb-4 text-xs text-slate-500 flex items-center justify-between border-t border-slate-200 mt-12">
        <span>PREPMIND HISTORY ARCHIVE &copy; 2026</span>
        <span>STATUS: SYNCED WITH MYSQL</span>
      </footer>
    </div>
  );
};

export default HistoryView;
