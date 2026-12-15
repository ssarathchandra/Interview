import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiClient from '../../services/api';
import AppShell from '../../components/AppShell';
import {
  History,
  Loader2,
  FileText,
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
      `# SkillForge AI — Interview Diagnostic Report`,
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
    a.download = `skillforge-report-${selectedSession.id.slice(0, 8)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell
      title="History"
      subtitle="Past mock interview transcripts and scores"
      actions={
        selectedSession && records.length > 0 ? (
          <button onClick={handleDownloadReport} className="btn-ghost-maven text-xs">
            <Download className="w-3.5 h-3.5" /> Download .md
          </button>
        ) : undefined
      }
    >
      {loading ? (
        <div className="p-12 rounded-xl bg-white border border-zinc-200 flex items-center justify-center gap-2 text-sm text-zinc-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading sessions...</span>
        </div>
      ) : sessions.length === 0 ? (
        <div className="p-12 rounded-xl bg-white border border-zinc-200 text-center space-y-3">
          <History className="w-8 h-8 text-zinc-300 mx-auto" />
          <p className="text-sm font-medium text-zinc-900">No interviews yet</p>
          <p className="text-xs text-zinc-500">
            Complete a mock interview to see transcripts and scores here.
          </p>
          <button onClick={() => navigate('/interview')} className="btn-primary-maven text-xs mx-auto">
            <Mic className="w-3.5 h-3.5" /> Start interview
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sessions list */}
          <div className="lg:col-span-4 bg-white border border-zinc-200 rounded-xl divide-y divide-zinc-200 overflow-hidden">
            {sessions.map((s) => {
              const isSelected = selectedSession?.id === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectSession(s)}
                  className={`w-full px-4 py-3.5 text-left transition-colors ${
                    isSelected ? 'bg-zinc-100' : 'hover:bg-zinc-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-zinc-900 truncate">{s.title}</span>
                    {s.averageScore !== null && (
                      <span className="text-xs font-semibold text-zinc-900 tabular-nums">
                        {s.averageScore}%
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-0.5 flex items-center justify-between">
                    <span className="capitalize">{s.experienceLevel}</span>
                    <span>{new Date(s.createdAt).toLocaleDateString()}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Session details */}
          <div className="lg:col-span-8 space-y-4">
            {selectedSession && (
              <>
                <div className="p-5 rounded-xl bg-white border border-zinc-200">
                  <h2 className="text-base font-semibold text-zinc-900">{selectedSession.title}</h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {selectedSession.role} · {selectedSession.experienceLevel} ·{' '}
                    {selectedSession.averageScore !== null
                      ? `Average ${selectedSession.averageScore}%`
                      : selectedSession.status}
                  </p>
                </div>

                {loadingDetails ? (
                  <div className="p-8 rounded-xl bg-white border border-zinc-200 flex items-center justify-center gap-2 text-xs text-zinc-500">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Loading transcripts...</span>
                  </div>
                ) : records.length === 0 ? (
                  <div className="p-8 rounded-xl bg-white border border-zinc-200 text-center text-xs text-zinc-500">
                    No evaluated questions recorded for this session.
                  </div>
                ) : (
                  <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-xl bg-white overflow-hidden">
                    {records.map((r, idx) => (
                      <div key={r.id} className="p-5 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-zinc-500">Question {idx + 1}</span>
                          <span className="font-semibold text-zinc-900 tabular-nums">
                            {r.compositeScore}% (Tech {r.technicalScore}% · Comp{' '}
                            {r.completenessScore}% · Comm {r.communicationScore}%)
                          </span>
                        </div>
                        <p className="text-sm font-medium text-zinc-900">{r.questionText}</p>
                        <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200 text-xs text-zinc-700 flex items-start gap-2 whitespace-pre-wrap">
                          <FileText className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                          <span>{r.transcript || '[No transcript]'}</span>
                        </div>
                        {r.feedback?.note && (
                          <p className="text-xs text-zinc-500">{r.feedback.note}</p>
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
    </AppShell>
  );
};

export default HistoryView;
