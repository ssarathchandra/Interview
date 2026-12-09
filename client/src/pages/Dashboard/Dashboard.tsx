import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ApiClient from '../../services/api';
import AppShell from '../../components/layout/AppShell';
import ScoreRing from '../../components/ui/ScoreRing';
import {
  BookOpen,
  Mic,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  AlertTriangle,
  PlayCircle,
  ShieldCheck,
  Trash2,
  BarChart3,
  Target,
  Gauge,
  Layers,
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

const MASTERY_THRESHOLD = 80;

const SEVERITY_STYLES: Record<string, string> = {
  high: 'bg-rose-50 text-rose-700 border-rose-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  low: 'bg-slate-100 text-slate-600 border-slate-200',
};

interface KpiProps {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: 'indigo' | 'emerald' | 'amber' | 'cyan';
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const KPI_TONES: Record<KpiProps['tone'], string> = {
  indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  amber: 'bg-amber-50 text-amber-600 border-amber-100',
  cyan: 'bg-cyan-50 text-cyan-600 border-cyan-100',
};

const Kpi: React.FC<KpiProps> = ({ label, icon: Icon, tone, children, footer }) => (
  <div className="card-maven flex flex-col justify-between p-5">
    <div className="flex items-center justify-between">
      <span className="text-[13px] font-semibold text-slate-500">{label}</span>
      <span className={`flex h-9 w-9 items-center justify-center rounded-xl border ${KPI_TONES[tone]}`}>
        <Icon className="h-[18px] w-[18px]" />
      </span>
    </div>
    <div className="mt-4">{children}</div>
    {footer && <div className="mt-4 border-t border-slate-100 pt-3 text-xs font-medium text-slate-500">{footer}</div>}
  </div>
);

const SkillBar: React.FC<{ label: string; value: number; color: string }> = ({ label, value, color }) => (
  <div>
    <div className="mb-1.5 flex items-center justify-between text-[13px]">
      <span className="font-medium text-slate-600">{label}</span>
      <span className="font-mono font-semibold text-slate-900">{value}%</span>
    </div>
    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
      <div
        className={`h-full rounded-full transition-all duration-700 ${color}`}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  </div>
);

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, dbUser } = useAuth();
  const [telemetry, setTelemetry] = useState<DashboardTelemetry | null>(null);
  const [loadingTelemetry, setLoadingTelemetry] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    const fetchDashboard = async () => {
      try {
        const res = await ApiClient.get('/users/dashboard');
        if (mounted && res?.data) {
          setTelemetry(res.data);
        }
      } catch (err) {
        console.warn('Could not load live dashboard telemetry:', err);
      } finally {
        if (mounted) setLoadingTelemetry(false);
      }
    };
    fetchDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  const scores = telemetry?.scores ?? dbUser?.scores;
  const overallScore = scores?.overallScore ?? 0;
  const technicalScore = scores?.technicalScore ?? 0;
  const communicationScore = scores?.communicationScore ?? 0;
  const problemSolvingScore = scores?.problemSolvingScore ?? 0;
  const interviewsCount = scores?.interviewsCompleted ?? 0;
  const activeWeaknesses = telemetry?.weaknesses?.active ?? [];
  const resolvedCount = telemetry?.weaknesses?.resolvedCount ?? 0;
  const totalWeaknesses = telemetry?.weaknesses?.totalCount ?? 0;
  const resolvedPercent =
    totalWeaknesses > 0 ? Math.round((resolvedCount / totalWeaknesses) * 100) : 100;
  const trend = telemetry?.scoreTrend ?? [];

  const candidateName =
    telemetry?.user?.displayName ||
    dbUser?.displayName ||
    user?.displayName ||
    user?.email?.split('@')[0] ||
    'Candidate';
  const firstName = candidateName.split(/\s+/)[0];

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

  return (
    <AppShell
      eyebrow="Candidate hub"
      title={`Welcome back, ${firstName}`}
      description="Your scores, knowledge gaps and next best step — all in one place."
      actions={
        <>
          <button onClick={() => navigate('/e-learning')} className="btn-ghost-maven">
            <BookOpen className="h-4 w-4 text-indigo-600" /> Continue learning
          </button>
          <button onClick={() => navigate('/interview')} className="btn-primary-maven">
            <Mic className="h-4 w-4" /> Start mock interview
          </button>
        </>
      }
    >
      <div className="space-y-6">
        {/* KPI row */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key metrics">
          <Kpi
            label="Performance score"
            icon={TrendingUp}
            tone="indigo"
            footer={`Mastery threshold: ${MASTERY_THRESHOLD}% composite`}
          >
            <div className="font-display text-4xl font-extrabold tracking-tight text-slate-900">
              {overallScore}
              <span className="text-2xl font-bold text-slate-400">%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-700"
                style={{ width: `${overallScore}%` }}
              />
            </div>
          </Kpi>

          <Kpi
            label="Sessions completed"
            icon={CheckCircle2}
            tone="emerald"
            footer={
              <span className="flex items-center gap-1.5 text-emerald-600">
                <CheckCircle2 className="h-3.5 w-3.5" /> Rubrics verified
              </span>
            }
          >
            <div className="font-display text-4xl font-extrabold tracking-tight text-slate-900">
              {String(interviewsCount).padStart(2, '0')}
            </div>
            <p className="mt-1 text-sm text-slate-500">mock interviews finished</p>
          </Kpi>

          <Kpi
            label="Knowledge gaps"
            icon={Target}
            tone="amber"
            footer={`${activeWeaknesses.length} active in your remediation plan`}
          >
            <div className="font-display text-4xl font-extrabold tracking-tight text-slate-900">
              {resolvedCount}
              <span className="text-2xl font-bold text-slate-400"> / {totalWeaknesses}</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                style={{ width: `${resolvedPercent}%` }}
              />
            </div>
          </Kpi>

          <Kpi label="Benchmark level" icon={Gauge} tone="cyan" footer="Calibrated against schema-constrained rubrics">
            <div className="font-display text-2xl font-extrabold tracking-tight text-slate-900">Senior Engineer</div>
            <p className="mt-1 text-sm text-slate-500">L5 · System design &amp; async runtime</p>
          </Kpi>
        </section>

        {/* Trend + skills */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="card-maven p-6 lg:col-span-2">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
                  <BarChart3 className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Interview performance trend</h2>
                  <p className="text-xs text-slate-500">
                    {trend.length > 0
                      ? `Composite score across your latest ${trend.length} sessions`
                      : 'Composite score for each completed session'}
                  </p>
                </div>
              </div>
              {trend.length > 0 && (
                <button
                  onClick={() => navigate('/history')}
                  className="flex shrink-0 items-center gap-1 text-[13px] font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View transcripts <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {trend.length === 0 ? (
              <div className="mt-6 flex h-52 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 text-center">
                <BarChart3 className="h-8 w-8 text-slate-300" />
                <p className="mt-3 text-sm font-semibold text-slate-700">No sessions yet</p>
                <p className="mt-1 max-w-sm text-xs text-slate-500">
                  Finish your first mock interview and your score trend will appear here.
                </p>
                <button onClick={() => navigate('/interview')} className="btn-primary-maven mt-4 px-4 py-2 text-[13px]">
                  <Mic className="h-4 w-4" /> Start your first interview
                </button>
              </div>
            ) : (
              <div className="mt-8">
                <div className="relative h-60 pl-9">
                  {[100, 75, 50, 25, 0].map((tick) => (
                    <div
                      key={tick}
                      className="pointer-events-none absolute left-0 right-0 flex items-center"
                      style={{ bottom: `${tick}%` }}
                    >
                      <span className="w-7 -translate-y-1/2 text-right font-mono text-[10px] text-slate-400">{tick}</span>
                      <div className="ml-2 flex-1 border-t border-dashed border-slate-200" />
                    </div>
                  ))}
                  <div
                    className="pointer-events-none absolute left-9 right-0 border-t-2 border-dashed border-emerald-300/80"
                    style={{ bottom: `${MASTERY_THRESHOLD}%` }}
                  />

                  <div className="absolute inset-y-0 left-9 right-0 flex items-end gap-3">
                    {trend.map((pt, idx) => (
                      <div key={pt.id} className="group relative flex h-full flex-1 items-end" title={`${pt.label}: ${pt.score}%`}>
                        <div
                          className={`relative w-full rounded-t-lg transition-all duration-700 ${
                            pt.score >= MASTERY_THRESHOLD
                              ? 'bg-gradient-to-t from-emerald-500 to-emerald-300'
                              : 'bg-gradient-to-t from-indigo-600 to-indigo-400'
                          }`}
                          style={{ height: `${Math.max(4, pt.score)}%` }}
                        >
                          <span className="absolute -top-5 left-1/2 -translate-x-1/2 font-mono text-[11px] font-semibold text-slate-700">
                            {pt.score}
                          </span>
                        </div>
                        <span className="sr-only">Session {idx + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-2 flex gap-3 pl-9">
                  {trend.map((pt, idx) => (
                    <span key={pt.id} className="flex-1 truncate text-center text-[10.5px] font-medium text-slate-500">
                      #{idx + 1} {pt.label}
                    </span>
                  ))}
                </div>
                <p className="mt-4 flex items-center gap-2 pl-9 text-[11.5px] font-medium text-slate-500">
                  <span className="inline-block w-5 border-t-2 border-dashed border-emerald-400" />
                  {MASTERY_THRESHOLD}% mastery threshold
                </p>
              </div>
            )}
          </div>

          <div className="card-maven flex flex-col p-6">
            <h2 className="text-base font-bold text-slate-900">Skill breakdown</h2>
            <p className="text-xs text-slate-500">Averaged across all evaluated sessions</p>
            <div className="my-6 flex justify-center">
              <ScoreRing value={overallScore} size={128} stroke={11} caption="Overall" />
            </div>
            <div className="space-y-4">
              <SkillBar label="Technical accuracy" value={technicalScore} color="bg-indigo-500" />
              <SkillBar label="Communication" value={communicationScore} color="bg-cyan-500" />
              <SkillBar label="Problem solving" value={problemSolvingScore} color="bg-emerald-500" />
            </div>
          </div>
        </section>

        {/* Focus areas */}
        <section className="card-maven p-6">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-100 bg-amber-50 text-amber-600">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900">Focus areas &amp; active remediation</h2>
                <p className="text-xs text-slate-500">
                  Concepts flagged below {MASTERY_THRESHOLD}% mastery. Launch a targeted video and micro-quiz.
                </p>
              </div>
            </div>
            <span className="badge-maven-amber w-fit rounded-full px-3 py-1 text-xs font-semibold">
              {loadingTelemetry ? 'Syncing…' : `${activeWeaknesses.length} active`}
            </span>
          </div>

          {activeWeaknesses.length === 0 ? (
            <div className="mt-5 flex flex-col items-center justify-between gap-4 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5 text-center sm:flex-row sm:text-left">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <ShieldCheck className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900">All detected knowledge gaps are cleared</p>
                  <p className="text-xs text-slate-600">
                    Benchmark yourself with a new voice interview or explore an adaptive learning track.
                  </p>
                </div>
              </div>
              <button onClick={() => navigate('/interview')} className="btn-primary-maven shrink-0 px-4 py-2 text-[13px]">
                Run mock interview <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              {activeWeaknesses.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 transition-colors hover:border-indigo-300 hover:bg-white"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">{w.category}</span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold capitalize ${
                          SEVERITY_STYLES[w.severity] ?? SEVERITY_STYLES.medium
                        }`}
                      >
                        {w.severity} priority
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{w.topic}</h3>
                    {w.description && <p className="text-xs leading-relaxed text-slate-600">{w.description}</p>}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        navigate(`/e-learning?topic=${encodeURIComponent(w.topic)}&weaknessId=${w.id}`)
                      }
                      className="btn-primary-maven flex-1 px-3 py-2 text-[13px]"
                    >
                      <PlayCircle className="h-4 w-4" /> Launch remediation
                    </button>
                    <button
                      onClick={() => handleDeleteWeakness(w.id)}
                      title="Delete focus area"
                      aria-label={`Delete focus area ${w.topic}`}
                      className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Practice tracks */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Choose your practice track</h2>
            <span className="hidden items-center gap-1.5 text-xs font-medium text-slate-500 sm:flex">
              <Layers className="h-3.5 w-3.5" /> Two adaptive engines, one loop
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <button
              onClick={() => navigate('/interview')}
              className="surface-ink group relative flex min-h-[250px] flex-col justify-between overflow-hidden rounded-3xl p-7 text-left shadow-lift transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="pointer-events-none absolute -right-6 bottom-0 flex h-24 items-end gap-1 opacity-30" aria-hidden="true">
                {[30, 55, 40, 75, 50, 90, 60, 45, 70, 35, 55, 25].map((h, i) => (
                  <span key={i} className="w-1.5 rounded-full bg-gradient-to-t from-indigo-400 to-cyan-300" style={{ height: `${h}%` }} />
                ))}
              </div>
              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-indigo-200">
                    <Mic className="h-6 w-6" />
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-100">
                    Track B · Audio loop
                  </span>
                </div>
                <h3 className="mt-6 font-display text-2xl font-extrabold tracking-tight">AI voice mock interview</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-200">
                  Practice real-time technical questions with natural speech. Record your answers and receive
                  structured scoring rubrics.
                </p>
              </div>
              <span className="relative mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white">
                Enter interview room
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1.5" />
              </span>
            </button>

            <button
              onClick={() => navigate('/e-learning')}
              className="card-maven card-maven-hover group relative flex min-h-[250px] flex-col justify-between overflow-hidden rounded-3xl p-7 text-left"
            >
              <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-indigo-100/70 blur-2xl" />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-indigo-600">
                    <BookOpen className="h-6 w-6" />
                  </span>
                  <span className="badge-maven-indigo rounded-full px-3 py-1 text-xs font-semibold">
                    Track A · Learning loop
                  </span>
                </div>
                <h3 className="mt-6 font-display text-2xl font-extrabold tracking-tight text-slate-900">
                  Adaptive e-learning engine
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                  Generate a video curriculum from your weak spots, pass gated module quizzes and finish with a
                  20-question master quiz.
                </p>
              </div>
              <span className="relative mt-6 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
                Explore learning syllabus
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1.5" />
              </span>
            </button>
          </div>
        </section>
      </div>
    </AppShell>
  );
};

export default Dashboard;
