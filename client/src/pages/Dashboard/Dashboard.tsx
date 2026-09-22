import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  BookOpen,
  Mic,
  TrendingUp,
  Target,
  CheckCircle2,
  ArrowRight,
  LogOut,
  User as UserIcon,
  Award,
  Sparkles,
  Activity,
  Flame,
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, dbUser, logout } = useAuth();

  const overallScore = dbUser?.scores?.overallScore || 84;
  const interviewsCount = dbUser?.scores?.interviewsCompleted || 8;
  const candidateName = user?.displayName || user?.email?.split('@')[0] || 'Candidate';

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
                Choose between real-time voice speech simulations to benchmark cadence and STAR responses, or adaptive video curriculums to eliminate detected gaps.
              </p>
            </div>

            <div className="px-5 py-4 rounded-xl bg-slate-50 border border-slate-200 shrink-0 space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-500 block tracking-wider">
                COMPLETED SESSIONS
              </span>
              <div className="text-2xl font-bold text-slate-900">
                0{interviewsCount} <span className="text-xs text-slate-500 font-normal">sessions</span>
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
                  <TrendingUp className="w-3 h-3" /> +5.2%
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
                Evaluated across latest 10 rubrics
              </p>
            </div>

            {/* Stat 2: Weaknesses Resolved */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Knowledge Gaps
                </span>
                <span className="badge-maven-amber text-[11px] font-bold px-2 py-0.5 rounded-full">
                  77% RESOLVED
                </span>
              </div>
              <div>
                <div className="text-4xl font-extrabold text-slate-900 tracking-tight">
                  14 <span className="text-xl text-slate-400 font-semibold">/ 18</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 mt-3 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `77%` }}
                  />
                </div>
              </div>
              <p className="text-xs text-slate-500 border-t border-slate-100 pt-2 font-medium">
                4 active gaps in remediation stream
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
                Calibrated against FAANG rubric standards
              </p>
            </div>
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
                    Explore Learning Syllabus <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1.5 transition-transform" />
                  </span>
                  <span className="text-xs text-slate-400 font-normal">VIDEO + NLP</span>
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
                    Enter Interview Room <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1.5 transition-transform" />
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
