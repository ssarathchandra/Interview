import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Logo } from '../../components/ui/Logo';
import { ScoreRing } from '../../components/ui/ScoreRing';
import {
  ArrowRight,
  Mic,
  BookOpen,
  Activity,
  Code2,
  FileText,
  Lock,
  Mail,
  AlertCircle,
  X,
  CheckCircle2,
  ShieldCheck,
  Eye,
  EyeOff,
  PlayCircle,
  LayoutDashboard,
  History,
  Settings,
} from 'lucide-react';

const HERO_STATS = [
  { value: '8', label: 'videos in every adaptive curriculum' },
  { value: '3', label: 'answer modes: voice, text and code' },
  { value: '20', label: 'question master quiz before you re-test' },
];

const STEPS = [
  {
    title: 'Run a mock interview',
    body: 'Answer 10–15 role-specific questions out loud, in writing, or in a live code editor.',
  },
  {
    title: 'Get Tri-Factor scoring',
    body: 'Every answer is graded on technical accuracy, completeness and communication clarity.',
  },
  {
    title: 'Close the gaps',
    body: 'Detected weaknesses become an 8-video curriculum, gated by 80% module quizzes.',
  },
  {
    title: 'Prove mastery',
    body: 'Pass the 20-question master quiz, then return to the interview room and re-test.',
  },
];

const PREVIEW_BARS = [58, 64, 61, 72, 69, 78, 84, 88];

const PREVIEW_GAPS = [
  { topic: 'Async effect cleanup', category: 'React', level: 'High', tone: 'rose' },
  { topic: 'Index selection', category: 'PostgreSQL', level: 'Medium', tone: 'amber' },
  { topic: 'Raft leader election', category: 'Distributed systems', level: 'Low', tone: 'slate' },
] as const;

const GAP_TONES: Record<string, string> = {
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  slate: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const LandingView: React.FC = () => {
  const { loginWithGoogle, loginWithEmail, signupWithEmail, loading, authError, clearAuthError } = useAuth();

  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    if (isSignUp) {
      await signupWithEmail(email, password);
    } else {
      await loginWithEmail(email, password);
    }
  };

  const scrollToAuth = (signUp?: boolean) => {
    if (typeof signUp === 'boolean') {
      setIsSignUp(signUp);
      clearAuthError();
    }
    document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const switchMode = (signUp: boolean) => {
    setIsSignUp(signUp);
    clearAuthError();
  };

  return (
    <div className="min-h-screen bg-[#f5f6fa] font-sans text-slate-900">
      {/* ───────────── Navigation ───────────── */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-950/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
          <Logo variant="dark" />

          <nav className="hidden items-center gap-9 text-sm font-medium text-ink-200 md:flex" aria-label="Sections">
            <a href="#features" className="transition-colors hover:text-white">
              Features
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-white">
              How it works
            </a>
            <a href="#auth-section" className="transition-colors hover:text-white">
              Sign in
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollToAuth(false)}
              className="hidden rounded-lg px-3.5 py-2 text-sm font-semibold text-ink-100 transition-colors hover:text-white sm:block"
            >
              Log in
            </button>
            <button onClick={() => scrollToAuth(true)} className="btn-primary-maven px-4 py-2 text-[13px]">
              Get started free <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* ───────────── Hero ───────────── */}
      <section className="relative overflow-hidden bg-ink-950 text-white">
        <div className="pointer-events-none absolute inset-0 bg-aurora" />
        <div className="pointer-events-none absolute inset-0 bg-grid-dark" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-44 pt-16 sm:px-8 lg:grid-cols-12 lg:pb-52 lg:pt-24">
          <div className="animate-fade-up lg:col-span-7">
            <span className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-indigo-100">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Adaptive interview prep · voice, video &amp; rubrics
            </span>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.6rem]">
              Master technical interviews with{' '}
              <span className="gradient-text-light">adaptive AI simulations.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-200 sm:text-lg">
              Find your engineering blind spots in live mock interviews, then close them with a personalised video
              curriculum and rubric-based feedback — in one connected loop.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <button onClick={() => scrollToAuth(true)} className="btn-primary-maven px-6 py-3">
                Start practicing free <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                <PlayCircle className="h-4 w-4 text-indigo-300" /> See how it works
              </a>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[13px] font-medium text-ink-200">
              {['Real-time voice interviews', 'Targeted video loops', 'Staff-level rubrics'].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  {item}
                </li>
              ))}
            </ul>

            <dl className="mt-12 grid max-w-xl grid-cols-3 gap-6 border-t border-white/10 pt-8">
              {HERO_STATS.map((stat) => (
                <div key={stat.label}>
                  <dt className="font-display text-3xl font-extrabold tracking-tight text-white">{stat.value}</dt>
                  <dd className="mt-1 text-[12px] leading-snug text-ink-300">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Auth card */}
          <div id="auth-section" className="animate-fade-up w-full scroll-mt-24 lg:col-span-5" style={{ animationDelay: '0.12s' }}>
            <div className="relative rounded-[28px] bg-gradient-to-b from-white/40 to-white/5 p-px shadow-glow">
              <div className="rounded-[27px] bg-white p-6 text-slate-900 sm:p-8">
                <div className="mb-6">
                  <h2 className="font-display text-2xl font-extrabold tracking-tight">
                    {isSignUp ? 'Create your account' : 'Welcome back'}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {isSignUp
                      ? 'Track your interview progress and knowledge gaps.'
                      : 'Pick up where your last session left off.'}
                  </p>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="mb-5 flex items-start justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700"
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      <span>{authError}</span>
                    </div>
                    <button onClick={clearAuthError} aria-label="Dismiss error" className="text-rose-500 hover:text-rose-700">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <button
                  onClick={loginWithGoogle}
                  disabled={loading}
                  className="btn-ghost-maven w-full py-3"
                >
                  <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" aria-hidden="true">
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
                  Continue with Google
                </button>

                <div className="relative my-6 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200" />
                  </div>
                  <span className="relative bg-white px-3 text-xs font-medium text-slate-400">or use email</span>
                </div>

                <div className="mb-5 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100/80 p-1" role="tablist">
                  {[
                    { label: 'Sign in', value: false },
                    { label: 'Sign up', value: true },
                  ].map((tab) => (
                    <button
                      key={tab.label}
                      type="button"
                      role="tab"
                      aria-selected={isSignUp === tab.value}
                      onClick={() => switchMode(tab.value)}
                      className={`rounded-lg py-2 text-[13px] font-semibold transition-all ${
                        isSignUp === tab.value
                          ? 'bg-white text-indigo-700 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleEmailAuthSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="auth-email" className="label-maven">
                      Email address
                    </label>
                    <div className="relative flex items-center">
                      <Mail className="absolute left-3.5 h-4 w-4 text-slate-400" />
                      <input
                        id="auth-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="engineer@company.com"
                        className="input-maven w-full pl-10"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="auth-password" className="label-maven">
                      Password{' '}
                      {isSignUp && <span className="font-normal text-slate-400">(min. 6 characters)</span>}
                    </label>
                    <div className="relative flex items-center">
                      <Lock className="absolute left-3.5 h-4 w-4 text-slate-400" />
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        autoComplete={isSignUp ? 'new-password' : 'current-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="input-maven w-full px-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 rounded-md p-1 text-slate-400 hover:text-slate-700"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <button type="submit" disabled={loading} className="btn-primary-maven w-full py-3">
                    {loading ? 'Authenticating…' : isSignUp ? 'Create account' : 'Sign in'}
                    {!loading && <ArrowRight className="h-4 w-4" />}
                  </button>
                </form>

                <p className="mt-5 flex items-center justify-center gap-1.5 text-[11.5px] text-slate-400">
                  <ShieldCheck className="h-3.5 w-3.5" /> Secured with Firebase Authentication
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Product preview ───────────── */}
      <section className="relative z-10 mx-auto -mt-32 max-w-6xl px-4 sm:px-8 lg:-mt-40" aria-label="Product preview">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_40px_80px_-30px_rgba(14,20,38,0.45)]">
          <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
            <div className="mx-auto hidden rounded-md border border-slate-200 bg-white px-16 py-1 text-[11px] text-slate-400 sm:block">
              prepmind.ai/dashboard
            </div>
            <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Sample data
            </span>
          </div>

          <div className="grid md:grid-cols-[190px_1fr]">
            <div className="hidden bg-ink-900 p-4 md:block">
              <Logo variant="dark" markClassName="w-7 h-7 shrink-0" className="mb-6 [&>span:last-child]:text-base" />
              {[
                { icon: LayoutDashboard, label: 'Dashboard', active: true },
                { icon: Mic, label: 'Mock Interview' },
                { icon: BookOpen, label: 'Learning Hub' },
                { icon: History, label: 'Session History' },
                { icon: Settings, label: 'Settings' },
              ].map(({ icon: Icon, label, active }) => (
                <div
                  key={label}
                  className={`mb-1 flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium ${
                    active ? 'bg-white/10 text-white' : 'text-ink-300'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-indigo-300' : ''}`} />
                  {label}
                </div>
              ))}
            </div>

            <div className="space-y-5 bg-[#f5f6fa] p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
                  <ScoreRing value={82} size={76} stroke={8} />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Performance</p>
                    <p className="mt-0.5 text-sm font-semibold text-emerald-600">+9 pts this month</p>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Sessions completed</p>
                  <p className="mt-2 font-display text-3xl font-extrabold tracking-tight">12</p>
                  <p className="mt-1 text-xs text-slate-500">Rubrics verified</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Gaps resolved</p>
                  <p className="mt-2 font-display text-3xl font-extrabold tracking-tight">
                    7<span className="text-lg font-semibold text-slate-400"> / 9</span>
                  </p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full w-[78%] rounded-full bg-emerald-500" />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-5">
                <div className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-3">
                  <p className="text-sm font-bold text-slate-900">Interview performance trend</p>
                  <p className="text-xs text-slate-500">Composite score across your latest 8 sessions</p>
                  <div className="mt-4 flex h-28 items-end gap-2.5">
                    {PREVIEW_BARS.map((h, i) => (
                      <div
                        key={i}
                        className={`flex-1 rounded-md ${h >= 80 ? 'bg-gradient-to-t from-emerald-500 to-emerald-300' : 'bg-gradient-to-t from-indigo-600 to-indigo-400'}`}
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                  <div className="mt-2 flex gap-2.5">
                    {PREVIEW_BARS.map((_, i) => (
                      <span key={i} className="flex-1 text-center text-[10px] font-medium text-slate-400">
                        #{i + 1}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-2">
                  <p className="text-sm font-bold text-slate-900">Focus areas</p>
                  <p className="text-xs text-slate-500">Flagged below 80% mastery</p>
                  <ul className="mt-3 space-y-2.5">
                    {PREVIEW_GAPS.map((gap) => (
                      <li
                        key={gap.topic}
                        className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900">{gap.topic}</p>
                          <p className="truncate text-[11px] text-slate-500">{gap.category}</p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${GAP_TONES[gap.tone]}`}
                        >
                          {gap.level}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Features ───────────── */}
      <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-8 pt-24 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Core capabilities</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Everything you need to crack senior engineering rounds.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-500">
            Practice, diagnose and learn in a single workspace — each part feeds the next.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-6">
          {/* Voice */}
          <div className="surface-ink relative overflow-hidden rounded-3xl p-7 md:col-span-4 md:p-9">
            <div className="grid items-center gap-8 sm:grid-cols-2">
              <div>
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-indigo-200">
                  <Mic className="h-5 w-5" />
                </div>
                <h3 className="font-display text-2xl font-extrabold tracking-tight">Live spoken mock interviews</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-200">
                  The interviewer reads each question aloud, you answer by voice, and your speech is transcribed
                  and graded on content, structure and fluency.
                </p>
              </div>
              <div className="glass rounded-2xl p-5">
                <div className="flex items-center justify-between text-[11px] font-medium text-ink-200">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-rose-400" /> Recording
                  </span>
                  <span className="font-mono">00:42</span>
                </div>
                <div className="mt-5 flex h-16 items-center justify-center gap-1" aria-hidden="true">
                  {Array.from({ length: 26 }).map((_, i) => (
                    <span
                      key={i}
                      className="h-full w-1 origin-center animate-wave rounded-full bg-gradient-to-t from-indigo-400 to-cyan-300"
                      style={{ animationDelay: `${(i % 9) * 0.11}s`, animationDuration: `${1 + (i % 5) * 0.15}s` }}
                    />
                  ))}
                </div>
                <p className="mt-4 text-[11.5px] leading-relaxed text-ink-300">
                  “Walk me through how you would design a rate limiter for a multi-region API…”
                </p>
              </div>
            </div>
          </div>

          {/* Rubric */}
          <div className="card-maven card-maven-hover p-7 md:col-span-2">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-amber-100 bg-amber-50 text-amber-600">
              <Activity className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Tri-Factor diagnostics</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Score breakdowns with actionable remediation tips.
            </p>
            <div className="mt-5 space-y-3.5">
              {[
                { label: 'Technical accuracy', value: 86, color: 'bg-indigo-500' },
                { label: 'Completeness', value: 78, color: 'bg-cyan-500' },
                { label: 'Communication', value: 91, color: 'bg-emerald-500' },
              ].map((row) => (
                <div key={row.label}>
                  <div className="mb-1 flex justify-between text-xs font-medium text-slate-600">
                    <span>{row.label}</span>
                    <span className="font-mono text-slate-900">{row.value}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${row.color}`} style={{ width: `${row.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Curriculum */}
          <div className="card-maven card-maven-hover p-7 md:col-span-2">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-600">
              <BookOpen className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Adaptive video curriculum</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Each gap becomes 8 curated videos. Pass a quiz at 80% to unlock the next.
            </p>
            <ol className="mt-5 space-y-2">
              {[
                { t: 'Fundamentals', s: 'done' },
                { t: 'Core patterns', s: 'done' },
                { t: 'Failure modes', s: 'now' },
                { t: 'Production tuning', s: 'locked' },
              ].map((m, i) => (
                <li
                  key={m.t}
                  className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-xs font-medium ${
                    m.s === 'now'
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-900'
                      : m.s === 'locked'
                      ? 'border-slate-200 bg-slate-50 text-slate-400'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                      m.s === 'done'
                        ? 'bg-emerald-500 text-white'
                        : m.s === 'now'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-200 text-slate-400'
                    }`}
                  >
                    {m.s === 'done' ? '✓' : i + 1}
                  </span>
                  {m.t}
                </li>
              ))}
            </ol>
          </div>

          {/* Code */}
          <div className="card-maven card-maven-hover p-7 md:col-span-2">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
              <Code2 className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Built-in code editor</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Coding questions open a multi-language editor with a JavaScript sandbox.
            </p>
            <pre className="mt-5 overflow-hidden rounded-xl bg-ink-950 p-4 font-mono text-[11.5px] leading-relaxed text-ink-200">
              <span className="text-indigo-300">function</span> <span className="text-cyan-300">debounce</span>(fn, ms) {'{'}
              {'\n'}  <span className="text-indigo-300">let</span> t;
              {'\n'}  <span className="text-indigo-300">return</span> (...a) =&gt; {'{'}
              {'\n'}    <span className="text-cyan-300">clearTimeout</span>(t);
              {'\n'}    t = <span className="text-cyan-300">setTimeout</span>(fn, ms);
              {'\n'}  {'}'};
              {'\n'}{'}'}
            </pre>
          </div>

          {/* Resume */}
          <div className="card-maven card-maven-hover p-7 md:col-span-2">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-rose-100 bg-rose-50 text-rose-500">
              <FileText className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Resume-aware questions</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Upload a PDF or paste highlights and get 4–5 questions drawn from your own projects.
            </p>
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-rose-500 shadow-sm">
                <FileText className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-800">resume_2026.pdf</p>
                <p className="text-[11px] text-slate-500">5 tailored questions generated</p>
              </div>
            </div>
          </div>

          {/* History */}
          <div className="card-maven card-maven-hover grid items-center gap-8 p-7 sm:grid-cols-2 md:col-span-6 md:p-9">
            <div>
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-100 bg-cyan-50 text-cyan-600">
                <History className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Transcripts &amp; downloadable reports</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                Every session is saved. Review each answer with its per-question rubric, then export a Markdown
                diagnostic report to share with a mentor or keep for later.
              </p>
            </div>
            <div className="space-y-2.5">
              {[
                { s: 'Frontend Engineer · mid', d: '12 questions', v: 84 },
                { s: 'Backend Engineer · senior', d: '15 questions', v: 71 },
                { s: 'Fullstack Engineer · mid', d: '10 questions', v: 90 },
              ].map((row) => (
                <div
                  key={row.s}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3"
                >
                  <div>
                    <p className="text-[13px] font-semibold text-slate-800">{row.s}</p>
                    <p className="text-[11px] text-slate-500">{row.d}</p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                      row.v >= 80
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-amber-200 bg-amber-50 text-amber-700'
                    }`}
                  >
                    {row.v}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── How it works ───────────── */}
      <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-24 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            One loop from first answer to real mastery.
          </h2>
        </div>

        <ol className="relative mt-14 grid gap-6 md:grid-cols-4">
          <div className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-6 hidden h-px bg-gradient-to-r from-indigo-200 via-indigo-300 to-indigo-200 md:block" />
          {STEPS.map((step, i) => (
            <li key={step.title} className="relative text-center md:px-2">
              <div className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white font-display text-lg font-extrabold text-indigo-600 shadow-soft ring-1 ring-indigo-100">
                {i + 1}
              </div>
              <h3 className="mt-5 text-base font-bold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ───────────── Final CTA ───────────── */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-8">
        <div className="surface-ink relative overflow-hidden rounded-[32px] px-6 py-14 text-center sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-60" />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ready to find your blind spots before the interviewer does?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-ink-200">
              Create a free account and run your first mock interview in minutes.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button onClick={() => scrollToAuth(true)} className="btn-dark-maven px-6 py-3">
                Get started free <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => scrollToAuth(false)}
                className="rounded-xl border border-white/20 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                I already have an account
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Footer ───────────── */}
      <footer className="bg-ink-950 text-ink-300">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-10 text-sm sm:flex-row sm:px-8">
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <Logo variant="dark" markClassName="w-8 h-8 shrink-0" />
            <p className="text-xs text-ink-400">Adaptive interview &amp; e-learning platform</p>
          </div>
          <nav className="flex items-center gap-6 text-[13px] font-medium" aria-label="Footer">
            <a href="#features" className="transition-colors hover:text-white">
              Features
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-white">
              How it works
            </a>
            <a href="#auth-section" className="transition-colors hover:text-white">
              Sign in
            </a>
          </nav>
          <p className="text-xs text-ink-400">© 2026 PrepMind AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingView;
