import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  BookOpen,
  Mic,
  TrendingUp,
  Target,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  LogOut,
  User as UserIcon,
  Flame,
  Award,
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, dbUser, logout } = useAuth();

  const overallScore = dbUser?.scores?.overallScore || 84;
  const interviewsCount = dbUser?.scores?.interviewsCompleted || 8;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-4 md:p-8 selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <header className="max-w-7xl mx-auto flex items-center justify-between py-4 mb-8 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-200">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              PrepMind <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-indigo-100 text-indigo-700 border border-indigo-200">AI</span>
            </h1>
            <p className="text-xs text-slate-500">Adaptive E-Learning & Mock Interview Platform</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-sm">
              {user?.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || 'User'} className="w-7 h-7 rounded-full border border-indigo-200" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                  <UserIcon className="w-4 h-4" />
                </div>
              )}
              <span className="text-sm font-semibold text-slate-700 hidden sm:inline">
                {user?.displayName || user?.email || 'Candidate'}
              </span>
            </div>
            <button
              onClick={logout}
              className="p-2 text-slate-500 hover:text-rose-600 hover:bg-slate-100 rounded-xl transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Greeting Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5 mb-1">
              <Flame className="w-4 h-4 text-amber-500" /> Welcome back
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              Ready to elevate your engineering performance?
            </h2>
            <p className="text-slate-600 text-sm mt-1 max-w-xl">
              Target your technical knowledge gaps with adaptive video curriculums or conduct real-time audio mock interviews.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
              <Award className="w-5 h-5 text-amber-500" />
              <div>
                <div className="text-xs text-slate-500 font-medium">Interviews Completed</div>
                <div className="text-base font-bold text-slate-900">{interviewsCount} Sessions</div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards Section */}
        <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {/* Stat 1: Overall Performance Score */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Performance Score</span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-4xl font-extrabold text-slate-900 tracking-tight">{overallScore}</span>
                <span className="text-xs font-bold text-emerald-600 flex items-center">
                  <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> +5.2%
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-2">Based on latest 10 rubric evaluations</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <Award className="w-7 h-7" />
            </div>
          </div>

          {/* Stat 2: Weaknesses Resolved */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Weaknesses Resolved</span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-4xl font-extrabold text-slate-900 tracking-tight">14 / 18</span>
                <span className="text-xs font-bold text-emerald-600">77% Solved</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">4 active gaps in remediation loop</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <CheckCircle2 className="w-7 h-7" />
            </div>
          </div>

          {/* Stat 3: Seniority Target */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between sm:col-span-2 md:col-span-1">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Target Level</span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-extrabold text-slate-900 tracking-tight">Senior Level</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">System Design & Async Engineering</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-purple-50 text-purple-600 border border-purple-100">
              <Target className="w-7 h-7" />
            </div>
          </div>
        </section>

        {/* Main Section: Interactive Gateway Cards */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">Choose Your Training Track</h3>
            <span className="text-xs text-slate-500">Select an engine to start practicing</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Card 1: Adaptive E-Learning */}
            <div
              onClick={() => navigate('/e-learning')}
              className="group p-8 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-indigo-500/50 hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col justify-between min-h-[260px]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-4 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 group-hover:scale-105 transition-transform">
                    <BookOpen className="w-8 h-8" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                    Track A - Learning Loop
                  </span>
                </div>

                <div>
                  <h4 className="text-2xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    Adaptive E-Learning Engine
                  </h4>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    Generate customized video curriculums based on your detected weak spots. Complete video syllabus checks and instant NLP knowledge evaluations.
                  </p>
                </div>
              </div>

              <div className="pt-6 flex items-center text-sm font-semibold text-indigo-600 group-hover:text-indigo-700">
                <span>Explore Learning Syllabus</span>
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" />
              </div>
            </div>

            {/* Card 2: AI Mock Interview */}
            <div
              onClick={() => navigate('/interview')}
              className="group p-8 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-emerald-500/50 hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col justify-between min-h-[260px]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 group-hover:scale-105 transition-transform">
                    <Mic className="w-8 h-8" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                    Track B - Audio Loop
                  </span>
                </div>

                <div>
                  <h4 className="text-2xl font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
                    AI Voice Mock Interview
                  </h4>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    Practice real-time technical questions with natural voice speech synthesis. Record audio responses and receive structured scoring rubrics.
                  </p>
                </div>
              </div>

              <div className="pt-6 flex items-center text-sm font-semibold text-emerald-600 group-hover:text-emerald-700">
                <span>Enter Interview Room</span>
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" />
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
