import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ApiClient from '../../services/api';
import {
  BookOpen,
  Mic,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  LogOut,
  User as UserIcon,
  Sparkles,
  Flame,
  AlertTriangle,
  PlayCircle,
  ShieldCheck,
  Trash2,
  Settings,
  History,
  BarChart3,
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
  const { user, dbUser, logout } = useAuth();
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

  const overallScore = telemetry?.scores?.overallScore ?? dbUser?.scores?.overallScore ?? 0;
  const interviewsCount =
    telemetry?.scores?.interviewsCompleted ?? dbUser?.scores?.interviewsCompleted ?? 0;
  const activeWeaknesses = telemetry?.weaknesses?.active ?? [];
  const resolvedCount = telemetry?.weaknesses?.resolvedCount ?? 0;
  const totalWeaknesses = telemetry?.weaknesses?.totalCount ?? 0;
  const resolvedPercent =
    totalWeaknesses > 0 ? Math.round((resolvedCount / totalWeaknesses) * 100) : 100;

  const candidateName =
    telemetry?.user?.displayName ||
    dbUser?.displayName ||
    user?.displayName ||
    user?.email?.split('@')[0] ||
    'Candidate';

  const getSeverityBadge = (severity: string) => {
    if (severity === 'high') return 'bg-rose-50 text-rose-700 border-rose-200';
    if (severity === 'low') return 'bg-slate-100 text-slate-600 border-slate-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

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
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8 selection:bg-indigo-500 selection:text-white flex flex-col justify-between">
      <div className="max-w-7xl mx-auto w-full space-y-8">
        {/* Top Navbar */}
        <header className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  PrepMind<span className="text-indigo-600">.ai</span>
                </h1>
                <span className="badge-maven-indigo text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full">
                  Candidate Hub
                </span>
              </div>
              <p className="text-xs text-slate-500">Adaptive Mock Interviews &amp; Telemetry</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={candidateName}
                  className="w-6 h-6 rounded-full border border-indigo-200"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                  <UserIcon className="w-3.5 h-3.5" />
                </div>
              )}
              <span className="text-xs font-semibold text-slate-700 hidden sm:inline">
                {candidateName}
              </span>
            </div>

            <button
              onClick={() => navigate('/history')}
              className="flex items-center gap-1.5 px-3 py-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-xl border border-transparent hover:border-slate-200 transition-colors text-xs font-semibold"
              title="Interview History"
            >
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">History</span>
            </button>

            <button
              onClick={() => navigate('/settings')}
              className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-xl border border-transparent hover:border-slate-200 transition-colors"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>

            <button
              onClick={logout}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-xl border border-transparent hover:border-slate-200 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="space-y-8">
          {/* Welcome Greeting Banner */}
          <div className="p-6 md:p-8 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-xs font-bold text-indigo-700">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span>ACTIVE INTERVIEW PREPARATION STREAM</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                Welcome back, {candidateName}.
              </h2>
              <p className="text-slate-600 text-sm max-w-2xl leading-relaxed">
                Choose between real-time voice speech simulations to benchmark cadence and technical rigor, or adaptive video curriculums to eliminate detected gaps.
              </p>
            </div>

            <div className="px-5 py-4 rounded-xl bg-slate-50 border border-slate-200 shrink-0 space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-500 block tracking-wider">
                COMPLETED SESSIONS
              </span>
              <div className="text-2xl font-bold text-slate-900">
                {String(interviewsCount).padStart(2, '0')}{' '}
                <span className="text-xs text-slate-500 font-normal">sessions</span>
              </div>
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Rubrics verified
              </span>
            </div>
          </div>

          {/* Stats Cards Section */}
          <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {/* Stat 1: Overall Performance Score */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Performance Score
                </span>
                <span className="badge-maven-emerald text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> Tri-Factor
                </span>
              </div>
              <div>
                <div className="text-4xl font-extrabold text-slate-900 tracking-tight">
                  {overallScore}%
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 mt-3 overflow-hidden">
                  <div
                    className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${overallScore}%` }}
                  />
                </div>
              </div>
              <p className="text-xs text-slate-500 border-t border-slate-100 pt-2 font-medium">
                Mastery threshold: &ge; 80% composite score
              </p>
            </div>

            {/* Stat 2: Weaknesses Resolved */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Knowledge Gaps
                </span>
                <span className="badge-maven-amber text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {resolvedPercent}% RESOLVED
                </span>
              </div>
              <div>
                <div className="text-4xl font-extrabold text-slate-900 tracking-tight">
                  {resolvedCount}{' '}
                  <span className="text-xl text-slate-400 font-semibold">/ {totalWeaknesses}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 mt-3 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${resolvedPercent}%` }}
                  />
                </div>
              </div>
              <p className="text-xs text-slate-500 border-t border-slate-100 pt-2 font-medium">
                {activeWeaknesses.length} active gaps in remediation stream
              </p>
            </div>

            {/* Stat 3: Target Seniority */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-4 sm:col-span-2 md:col-span-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Benchmark Level
                </span>
                <span className="badge-maven-indigo text-[11px] font-bold px-2 py-0.5 rounded-full">
                  L5 / SENIOR
                </span>
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 tracking-tight">
                  Senior Engineer
                </div>
                <p className="text-xs text-slate-500 mt-1 font-medium">
                  System Design &amp; Async Runtime
                </p>
              </div>
              <p className="text-xs text-slate-500 border-t border-slate-100 pt-2 font-medium">
                Calibrated against schema-constrained rubrics
              </p>
            </div>
          </section>

          {/* Score Trend Chart (when history exists) */}
          {telemetry?.scoreTrend && telemetry.scoreTrend.length > 0 && (
            <section className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                    <BarChart3 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Interview Performance Trend
                    </h3>
                    <p className="text-xs text-slate-500">
                      Composite Tri-Factor scores across your latest {telemetry.scoreTrend.length} sessions
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/history')}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                >
                  View All Transcripts <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3 items-end pt-2">
                {telemetry.scoreTrend.map((pt, idx) => (
                  <div key={pt.id} className="flex flex-col items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-700">{pt.score}%</span>
                    <div className="w-full h-24 bg-slate-100 rounded-xl flex items-end overflow-hidden p-1">
                      <div
                        className={`w-full rounded-lg transition-all duration-500 ${
                          pt.score >= 80 ? 'bg-emerald-500' : 'bg-indigo-600'
                        }`}
                        style={{ height: `${Math.max(8, pt.score)}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500 truncate max-w-full">
                      #{idx + 1} {pt.label}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Focus Areas / Active Weaknesses Remediation Widget */}
          <section className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Focus Areas &amp; Active Remediation
                  </h3>
                  <p className="text-xs text-slate-500">
                    Atomic concepts flagged below 80% mastery — click to launch targeted video &amp; micro-quiz remediation.
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {loadingTelemetry ? 'Syncing...' : `${activeWeaknesses.length} ACTIVE`}
              </span>
            </div>

            {activeWeaknesses.length === 0 ? (
              <div className="p-6 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      All detected knowledge gaps are cleared!
                    </p>
                    <p className="text-xs text-slate-500">
                      Start a new voice mock interview to benchmark your skills or explore an adaptive learning track.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/interview')}
                  className="btn-primary-maven px-4 py-2 text-xs font-bold uppercase tracking-wider shrink-0"
                >
                  Run Mock Interview
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeWeaknesses.map((w) => (
                  <div
                    key={w.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-4 hover:border-indigo-300 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                          {w.category}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${getSeverityBadge(
                            w.severity
                          )}`}
                        >
                          {w.severity} priority
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">{w.topic}</h4>
                      {w.description && (
                        <p className="text-xs text-slate-600 leading-relaxed">{w.description}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          navigate(
                            `/e-learning?topic=${encodeURIComponent(w.topic)}&weaknessId=${w.id}`
                          )
                        }
                        className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        <span>Launch Remediation</span>
                      </button>
                      <button
                        onClick={() => handleDeleteWeakness(w.id)}
                        title="Delete focus area"
                        className="p-2 rounded-xl bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Main Section: Interactive Gateway Track Cards */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Select Practice Track</h3>
              <span className="text-xs font-semibold text-slate-500">DUAL ADAPTIVE ENGINES</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1: Adaptive E-Learning */}
              <div
                onClick={() => navigate('/e-learning')}
                className="group p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 card-maven-hover cursor-pointer flex flex-col justify-between min-h-[260px] shadow-sm"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="p-3.5 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 group-hover:scale-105 transition-transform">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <span className="badge-maven-indigo text-xs font-bold uppercase px-3 py-1 rounded-full">
                      Track A — Learning Loop
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                      Adaptive E-Learning Engine
                    </h4>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      Generate customized video curriculums based on your detected weak spots. Complete video syllabus checks and instant NLP knowledge evaluations.
                    </p>
                  </div>
                </div>

                <div className="pt-6 flex items-center justify-between border-t border-slate-100 text-sm font-semibold text-indigo-600 group-hover:text-indigo-700">
                  <span className="flex items-center gap-1.5">
                    Explore Learning Syllabus{' '}
                    <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1.5 transition-transform" />
                  </span>
                  <span className="text-xs text-slate-400 font-normal">VIDEO + QUIZ</span>
                </div>
              </div>

              {/* Card 2: AI Voice Mock Interview */}
              <div
                onClick={() => navigate('/interview')}
                className="group p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 card-maven-hover cursor-pointer flex flex-col justify-between min-h-[260px] shadow-sm"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 group-hover:scale-105 transition-transform">
                      <Mic className="w-6 h-6" />
                    </div>
                    <span className="badge-maven-emerald text-xs font-bold uppercase px-3 py-1 rounded-full">
                      Track B — Audio Loop
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xl font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
                      AI Voice Mock Interview
                    </h4>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      Practice real-time technical questions with natural voice speech synthesis. Record audio responses and receive structured scoring rubrics.
                    </p>
                  </div>
                </div>

                <div className="pt-6 flex items-center justify-between border-t border-slate-100 text-sm font-semibold text-emerald-600 group-hover:text-emerald-700">
                  <span className="flex items-center gap-1.5">
                    Enter Interview Room{' '}
                    <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1.5 transition-transform" />
                  </span>
                  <span className="text-xs text-slate-400 font-normal">VOICE + RUBRIC</span>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto w-full pt-12 pb-4 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between border-t border-slate-200 mt-12 gap-2">
        <span>PREPMIND EVALUATION CONSOLE &copy; 2026</span>
        <span>STATUS: CALIBRATED &amp; OPERATIONAL</span>
      </footer>
    </div>
  );
};

export default Dashboard;
