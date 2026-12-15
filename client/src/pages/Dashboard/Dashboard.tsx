import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ApiClient from '../../services/api';
import AppShell from '../../components/AppShell';
import {
  ArrowRight,
  Trash2,
  Mic,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';

interface WeaknessItem {
  id: number;
  topic: string;
  category: string;
  description: string | null;
  severity: 'low' | 'medium' | 'high' | string;
  source: string;
  status: string;
  remediationTask: string | null;
  score: number | null;
}

interface DashboardTelemetry {
  user?: {
    displayName?: string | null;
  };
  scores: {
    overallScore: number;
    technicalScore: number;
    communicationScore: number;
    problemSolvingScore: number;
    interviewsCompleted: number;
  };
  weaknesses: {
    active: WeaknessItem[];
    resolved: WeaknessItem[];
    totalCount: number;
    resolvedCount: number;
  };
  scoreTrend?: Array<{
    id: string;
    label: string;
    score: number;
    createdAt: string;
  }>;
}

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, dbUser } = useAuth();
  const [telemetry, setTelemetry] = useState<DashboardTelemetry | null>(null);
  const [loadingTelemetry, setLoadingTelemetry] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    ApiClient.get('/users/dashboard')
      .then((res) => {
        if (mounted && res?.data) setTelemetry(res.data);
      })
      .catch((err) => console.warn('Dashboard telemetry error:', err))
      .finally(() => {
        if (mounted) setLoadingTelemetry(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const overallScore = telemetry?.scores?.overallScore ?? dbUser?.scores?.overallScore ?? 0;
  const interviewsCount =
    telemetry?.scores?.interviewsCompleted ?? dbUser?.scores?.interviewsCompleted ?? 0;
  const activeWeaknesses = telemetry?.weaknesses?.active ?? [];
  const resolvedCount = telemetry?.weaknesses?.resolvedCount ?? 0;
  const totalWeaknesses = telemetry?.weaknesses?.totalCount ?? 0;

  const candidateName =
    telemetry?.user?.displayName ||
    dbUser?.displayName ||
    user?.displayName ||
    user?.email?.split('@')[0] ||
    'there';

  const handleDeleteWeakness = async (id: number) => {
    try {
      await ApiClient.delete(`/users/weaknesses/${id}`);
      setTelemetry((prev) => {
        if (!prev) return prev;
        const nextActive = prev.weaknesses.active.filter((w) => w.id !== id);
        return {
          ...prev,
          weaknesses: {
            ...prev.weaknesses,
            active: nextActive,
            totalCount: Math.max(0, prev.weaknesses.totalCount - 1),
          },
        };
      });
    } catch (err) {
      console.error('Failed to delete weakness:', err);
    }
  };

  const severityDot = (severity: string) => {
    if (severity === 'high') return 'bg-rose-500';
    if (severity === 'low') return 'bg-zinc-400';
    return 'bg-amber-500';
  };

  return (
    <AppShell
      title="Overview"
      subtitle={`Welcome back, ${candidateName}`}
      actions={
        <>
          <button
            onClick={() => navigate('/e-learning')}
            className="btn-ghost-maven text-xs"
          >
            Learning path
          </button>
          <button
            onClick={() => navigate('/interview')}
            className="btn-primary-maven text-xs"
          >
            Start interview
          </button>
        </>
      }
    >
      <div className="space-y-8">
        {/* Compact 4-column metric strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-zinc-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-zinc-200">
          <div className="p-5 space-y-1">
            <span className="text-xs text-zinc-500">Average score</span>
            <div className="text-2xl font-semibold text-zinc-900 tabular-nums">
              {overallScore}%
            </div>
            <p className="text-[11px] text-zinc-400">Target: 80%+</p>
          </div>

          <div className="p-5 space-y-1">
            <span className="text-xs text-zinc-500">Interviews completed</span>
            <div className="text-2xl font-semibold text-zinc-900 tabular-nums">
              {interviewsCount}
            </div>
            <p className="text-[11px] text-zinc-400">10–15 questions each</p>
          </div>

          <div className="p-5 space-y-1">
            <span className="text-xs text-zinc-500">Topics resolved</span>
            <div className="text-2xl font-semibold text-zinc-900 tabular-nums">
              {resolvedCount}
              <span className="text-sm font-normal text-zinc-400"> / {totalWeaknesses}</span>
            </div>
            <p className="text-[11px] text-zinc-400">Cleared via quizzes</p>
          </div>

          <div className="p-5 space-y-1">
            <span className="text-xs text-zinc-500">Focus areas</span>
            <div className="text-2xl font-semibold text-zinc-900 tabular-nums">
              {activeWeaknesses.length}
            </div>
            <p className="text-[11px] text-zinc-400">Open items to review</p>
          </div>
        </section>

        {/* Main 2-column workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 cols: Focus Areas list + Score Trend */}
          <div className="lg:col-span-7 space-y-6">
            <section className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-900">Focus areas</h2>
                  <p className="text-xs text-zinc-500">
                    Topics where your recent score was under 80%.
                  </p>
                </div>
                <span className="text-xs text-zinc-500 tabular-nums">
                  {loadingTelemetry ? 'Loading...' : `${activeWeaknesses.length} open`}
                </span>
              </div>

              {activeWeaknesses.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto" />
                  <p className="text-sm font-medium text-zinc-900">No open focus areas</p>
                  <p className="text-xs text-zinc-500">
                    Take a mock interview to benchmark new topics.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-zinc-200">
                  {activeWeaknesses.map((w) => (
                    <li
                      key={w.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-zinc-50/70 transition-colors"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${severityDot(w.severity)}`} />
                          <span className="text-sm font-medium text-zinc-900 truncate">
                            {w.topic}
                          </span>
                          <span className="text-[11px] text-zinc-400 hidden sm:inline">
                            · {w.category}
                          </span>
                        </div>
                        {w.description && (
                          <p className="text-xs text-zinc-500 truncate pl-4">{w.description}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() =>
                            navigate(
                              `/e-learning?topic=${encodeURIComponent(w.topic)}&weaknessId=${w.id}`
                            )
                          }
                          className="px-3 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 text-xs font-medium text-zinc-800 transition-colors"
                        >
                          Practice
                        </button>
                        <button
                          onClick={() => handleDeleteWeakness(w.id)}
                          title="Remove"
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {telemetry?.scoreTrend && telemetry.scoreTrend.length > 0 && (
              <section className="bg-white border border-zinc-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-zinc-900">Recent interview scores</h2>
                  <button
                    onClick={() => navigate('/history')}
                    className="text-xs font-medium text-zinc-600 hover:text-zinc-900 flex items-center gap-1"
                  >
                    All sessions <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 items-end pt-2">
                  {telemetry.scoreTrend.map((pt, idx) => (
                    <div key={pt.id} className="flex flex-col items-center gap-1">
                      <span className="text-[11px] font-medium text-zinc-700 tabular-nums">
                        {pt.score}%
                      </span>
                      <div className="w-full h-20 bg-zinc-100 rounded-md flex items-end p-1">
                        <div
                          className={`w-full rounded-sm ${
                            pt.score >= 80 ? 'bg-emerald-600' : 'bg-zinc-800'
                          }`}
                          style={{ height: `${Math.max(8, pt.score)}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-zinc-400 truncate max-w-full">
                        #{idx + 1}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right 5 cols: Practice Tracks */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-zinc-200 rounded-xl divide-y divide-zinc-200">
              <div className="px-5 py-3.5">
                <h2 className="text-sm font-semibold text-zinc-900">Practice</h2>
              </div>

              <button
                onClick={() => navigate('/interview')}
                className="w-full p-5 text-left hover:bg-zinc-50 transition-colors flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-medium text-zinc-900">
                    <Mic className="w-4 h-4 text-zinc-600" />
                    <span>Mock Interview</span>
                  </div>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    10–15 role and resume questions with voice, text, and a 16-language code editor.
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
              </button>

              <button
                onClick={() => navigate('/e-learning')}
                className="w-full p-5 text-left hover:bg-zinc-50 transition-colors flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-medium text-zinc-900">
                    <BookOpen className="w-4 h-4 text-zinc-600" />
                    <span>Learning Path</span>
                  </div>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    8-video locked progression with per-video tests and a 20-question master quiz.
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default Dashboard;
