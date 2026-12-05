import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  Award,
  Lock,
  Mail,
  AlertCircle,
  X,
  Mic,
  BookOpen,
  CheckCircle2,
  Play,
  Activity,
  Layers,
  Star,
} from 'lucide-react';

export const LandingView: React.FC = () => {
  const { loginWithGoogle, loginWithEmail, signupWithEmail, loading, authError, clearAuthError } = useAuth();

  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    if (isSignUp) {
      await signupWithEmail(email, password);
    } else {
      await loginWithEmail(email, password);
    }
  };

  const scrollToAuth = () => {
    const el = document.getElementById('auth-section');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between selection:bg-indigo-500 selection:text-white relative overflow-hidden font-sans">
      {/* Soft Top Mesh Gradient */}
      <div className="absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-b from-indigo-50/70 via-white to-transparent pointer-events-none -z-10" />
      <div className="absolute top-20 right-10 w-96 h-96 bg-indigo-100/40 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-purple-100/30 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-slate-900">
                PrepMind<span className="text-indigo-600">.ai</span>
              </span>
              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60 hidden sm:inline-block">
                SaaS Edition
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <a href="#features" className="hover:text-indigo-600 transition-colors">
              Features
            </a>
            <a href="#curriculum" className="hover:text-indigo-600 transition-colors">
              Adaptive Loop
            </a>
            <a href="#auth-section" className="hover:text-indigo-600 transition-colors">
              Portal
            </a>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setIsSignUp(false);
                scrollToAuth();
              }}
              className="text-xs font-semibold text-slate-600 hover:text-indigo-600 px-3 py-1.5 transition-colors hidden sm:block"
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setIsSignUp(true);
                scrollToAuth();
              }}
              className="btn-primary-maven text-xs py-2 px-4"
            >
              Get Started Free <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero & Auth Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-12 lg:py-16 my-auto w-full space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero Left Column (7 Cols) */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-xs font-bold text-indigo-700">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>NEXT-GEN ADAPTIVE INTERVIEW PLATFORM</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              Master your technical interviews with <span className="gradient-text-maven">adaptive AI simulations.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              Target your engineering blindspots with personalized video curriculums, live spoken mock interviews, and automated rubric assessments.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button onClick={scrollToAuth} className="btn-primary-maven text-sm px-6 py-3">
                Start Practicing Free <ArrowRight className="w-4 h-4 ml-1" />
              </button>
              <a
                href="#features"
                className="btn-ghost-maven text-sm px-5 py-3"
              >
                Browse Syllabus
              </a>
            </div>

            <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-slate-200 max-w-xl text-xs font-semibold text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Real-Time Voice AI</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Targeted Video Loops</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Staff+ Rubrics</span>
              </div>
            </div>
          </div>

          {/* Auth Card Right Column (5 Cols) */}
          <div id="auth-section" className="lg:col-span-5 w-full">
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xl shadow-slate-200/50 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    {isSignUp ? 'Create your account' : 'Welcome back'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isSignUp ? 'Track your interview progress and gaps' : 'Access your console & simulations'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    clearAuthError();
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  {isSignUp ? 'Sign In →' : 'Sign Up →'}
                </button>
              </div>

              {/* Error Banner */}
              {authError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start justify-between gap-2 text-xs">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                  <button onClick={clearAuthError} className="text-rose-500 hover:text-rose-700">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Google OAuth Button */}
              <button
                onClick={loginWithGoogle}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm shadow-xs transition-all transform hover:-translate-y-0.5 disabled:opacity-50"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <span className="relative px-3 bg-white text-xs uppercase font-semibold text-slate-400">
                  or with email
                </span>
              </div>

              {/* Email Mode Tabs */}
              <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(false);
                    clearAuthError();
                  }}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${
                    !isSignUp
                      ? 'bg-white text-indigo-600 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(true);
                    clearAuthError();
                  }}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${
                    isSignUp
                      ? 'bg-white text-indigo-600 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              {/* Email & Password Form */}
              <form onSubmit={handleEmailAuthSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="absolute left-3.5 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="engineer@company.com"
                      className="input-maven w-full pl-10 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Password {isSignUp && <span className="text-slate-400 font-normal normal-case">(min 6 characters)</span>}
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-3.5 w-4 h-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="input-maven w-full pl-10 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary-maven w-full py-3 text-sm"
                >
                  {loading ? 'Authenticating...' : isSignUp ? 'Create Engineer Profile' : 'Sign In with Email'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <section id="features" className="pt-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                CORE CAPABILITIES
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
                Everything you need to crack senior engineering rounds.
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-500">FAANG & TIER-1 BENCHMARKS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 card-maven-hover space-y-3 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                <Mic className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Live Spoken Voice Mock</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Experience real-time verbal technical questions. Our low-latency voice engine analyzes your speech cadence, confidence, and STAR response structure.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 card-maven-hover space-y-3 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Adaptive Video Curriculum</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Discovered gaps trigger targeted video playlists and syllabus checklists. Complete interactive written assessments with NLP verification.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 card-maven-hover space-y-3 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
                <Activity className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Detailed Diagnostic Rubrics</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Receive instant score breakdowns across Technical Accuracy, Communication Fluency, and Architecture Depth with actionable remediation tips.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">PrepMind AI</span>
            <span>·</span>
            <span>Adaptive Interview &amp; E-Learning Platform</span>
          </div>
          <div>
            © 2026 PrepMind AI Platform. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingView;
