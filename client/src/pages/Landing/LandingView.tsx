import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowRight,
  Lock,
  Mail,
  AlertCircle,
  X,
  CheckCircle2,
  ChevronDown,
} from 'lucide-react';

const PREVIEW_TABS = [
  {
    id: 'interview',
    label: 'Mock interview',
    heading: 'Voice, text, and live coding in one split workspace.',
    body: 'Answer 10–15 questions calibrated to your role, job description, and resume. Includes at least 2 coding challenges in a 16-language editor.',
    rows: [
      { label: 'Question 4 of 12 · Live Coding Challenge', value: 'JavaScript / Python / Go…' },
      { label: 'Resume Deep Dive (4–5 questions)', value: 'From your uploaded PDF' },
      { label: 'End-of-session rubric', value: '50% Tech · 30% Comp · 20% Comm' },
    ],
  },
  {
    id: 'learning',
    label: '8-video path',
    heading: 'Master one topic at a time—no skipping ahead.',
    body: 'Every topic builds an 8-video sequence. Pass each 4-question check (80%+) to unlock the next video, then clear the 20-question master quiz.',
    rows: [
      { label: 'Videos 1 – 8', value: 'Unlocked sequentially' },
      { label: 'Progress persistence', value: 'Saved per topic' },
      { label: 'Master Quiz (20 questions)', value: 'Unlocks Interview Room' },
    ],
  },
  {
    id: 'focus',
    label: 'Focus areas',
    heading: 'Every weak answer turns into a concrete follow-up.',
    body: 'Questions scored below 80% are logged as open focus areas on your dashboard with a direct link to the exact video and quiz you need.',
    rows: [
      { label: 'Automated gap detection', value: 'Triggered below 80%' },
      { label: 'One-click remediation', value: 'Video + verification quiz' },
      { label: 'Downloadable reports', value: 'Markdown transcript export' },
    ],
  },
];

const FAQS = [
  {
    q: 'How are mock interview answers scored?',
    a: 'All answers are evaluated together at the end of the session across Technical Accuracy (50%), Completeness (30%), and Communication (20%). Skipped or empty responses are scored 0.',
  },
  {
    q: 'Can I upload my resume before starting?',
    a: 'Yes. Upload a PDF, TXT, or MD file (or paste text in Settings) to get 4–5 questions grounded directly in your past projects.',
  },
  {
    q: 'Do I have to use a microphone?',
    a: 'No. You can switch between Voice, Type Answer, and the 16-language Code Editor on any question.',
  },
];

export const LandingView: React.FC = () => {
  const { loginWithGoogle, loginWithEmail, signupWithEmail, loading, authError, clearAuthError } =
    useAuth();

  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('interview');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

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
    document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const currentTab = PREVIEW_TABS.find((t) => t.id === activeTab) || PREVIEW_TABS[0]!;

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900 flex flex-col justify-between font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-sm border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="SkillForge"
              className="w-7 h-7 rounded-lg object-cover border border-zinc-200"
            />
            <span className="text-base font-semibold tracking-tight text-zinc-900">
              SkillForge
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-zinc-500">
            <a href="#how-it-works" className="hover:text-zinc-900 transition-colors">
              How it works
            </a>
            <a href="#preview" className="hover:text-zinc-900 transition-colors">
              Product
            </a>
            <a href="#faq" className="hover:text-zinc-900 transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                setIsSignUp(false);
                scrollToAuth();
              }}
              className="text-xs font-medium text-zinc-600 hover:text-zinc-900 px-2.5 py-1.5 hidden sm:block"
            >
              Sign in
            </button>
            <button
              onClick={() => {
                setIsSignUp(true);
                scrollToAuth();
              }}
              className="px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium transition-colors"
            >
              Get started
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-12 lg:py-20 w-full space-y-24">
        {/* Hero + Auth */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="font-serif-display text-5xl sm:text-6xl tracking-tight text-zinc-900 leading-[1.06] max-w-xl">
              Technical interview prep that finds and fixes your weak spots.
            </h1>

            <p className="text-base text-zinc-600 max-w-lg leading-relaxed">
              Practice 10–15 question interviews with voice and a 16-language code editor, then drill missing concepts through an 8-video locked study path.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={scrollToAuth}
                className="px-5 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium transition-colors flex items-center gap-2"
              >
                <span>Start practicing</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#preview"
                className="px-4 py-2.5 rounded-lg bg-white hover:bg-zinc-50 text-zinc-700 border border-zinc-200 text-sm font-medium transition-colors"
              >
                See how it works
              </a>
            </div>

            <div className="pt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-zinc-200 max-w-lg text-xs text-zinc-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Resume-aware questions
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                16-language code editor
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                20-question master quiz
              </span>
            </div>
          </div>

          {/* Sign-In / Sign-Up Card */}
          <div id="auth-section" className="lg:col-span-5 w-full">
            <div className="p-6 sm:p-7 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-zinc-900">
                  {isSignUp ? 'Create an account' : 'Sign in to SkillForge'}
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Save interview transcripts, scores, and study progress.
                </p>
              </div>

              {authError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-start justify-between gap-2 text-xs">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                  <button onClick={clearAuthError}>
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <button
                onClick={loginWithGoogle}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-800 font-medium text-sm transition-colors disabled:opacity-50"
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
                  <div className="w-full border-t border-zinc-200" />
                </div>
                <span className="relative px-3 bg-white text-[11px] uppercase tracking-wider text-zinc-400">
                  or
                </span>
              </div>

              <div className="grid grid-cols-2 p-1 rounded-lg bg-zinc-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(false);
                    clearAuthError();
                  }}
                  className={`py-1.5 rounded-md text-xs font-medium transition-all ${
                    !isSignUp ? 'bg-white text-zinc-900 shadow-2xs' : 'text-zinc-500'
                  }`}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(true);
                    clearAuthError();
                  }}
                  className={`py-1.5 rounded-md text-xs font-medium transition-all ${
                    isSignUp ? 'bg-white text-zinc-900 shadow-2xs' : 'text-zinc-500'
                  }`}
                >
                  Sign up
                </button>
              </div>

              <form onSubmit={handleEmailAuthSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Email</label>
                  <div className="relative flex items-center">
                    <Mail className="absolute left-3 w-4 h-4 text-zinc-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="input-maven w-full pl-9 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Password {isSignUp && <span className="text-zinc-400">(min 6 chars)</span>}
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-3 w-4 h-4 text-zinc-400" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="input-maven w-full pl-9 py-2 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary-maven w-full py-2.5"
                >
                  {loading
                    ? 'Please wait...'
                    : isSignUp
                    ? 'Create account'
                    : 'Sign in with email'}
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* How it works (3 steps, clean flat border) */}
        <section id="how-it-works" className="grid grid-cols-1 md:grid-cols-3 border border-zinc-200 bg-white rounded-2xl divide-y md:divide-y-0 md:divide-x divide-zinc-200">
          <div className="p-6 space-y-2">
            <span className="text-xs font-medium text-zinc-400 tabular-nums">01</span>
            <h3 className="text-sm font-semibold text-zinc-900">Run a full interview</h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Answer 10–15 tailored questions by voice, text, or code—including resume deep-dives and coding problems.
            </p>
          </div>
          <div className="p-6 space-y-2">
            <span className="text-xs font-medium text-zinc-400 tabular-nums">02</span>
            <h3 className="text-sm font-semibold text-zinc-900">Pinpoint what you missed</h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Review per-question scores across Technical Accuracy, Completeness, and Communication. Gaps under 80% are saved automatically.
            </p>
          </div>
          <div className="p-6 space-y-2">
            <span className="text-xs font-medium text-zinc-400 tabular-nums">03</span>
            <h3 className="text-sm font-semibold text-zinc-900">Clear the 8-video path</h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Work through 8 locked tutorials and a 20-question master quiz to close each gap before your next mock round.
            </p>
          </div>
        </section>

        {/* Interactive Product Preview */}
        <section id="preview" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-serif-display text-3xl sm:text-4xl text-zinc-900">
                Inside the workspace
              </h2>
              <p className="text-sm text-zinc-500 mt-1">
                Built around real coding, spoken practice, and structured follow-ups.
              </p>
            </div>
            <div className="inline-flex p-1 rounded-lg bg-zinc-100 border border-zinc-200 w-fit">
              {PREVIEW_TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    activeTab === tab.id ? 'bg-white text-zinc-900 shadow-2xs' : 'text-zinc-500'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-8 rounded-2xl bg-white border border-zinc-200">
            <div className="lg:col-span-6 space-y-3">
              <h3 className="text-xl font-semibold text-zinc-900">{currentTab.heading}</h3>
              <p className="text-sm text-zinc-600 leading-relaxed">{currentTab.body}</p>
            </div>

            <div className="lg:col-span-6 divide-y divide-zinc-200 border border-zinc-200 rounded-xl bg-zinc-50 overflow-hidden">
              {currentTab.rows.map((r, i) => (
                <div key={i} className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
                  <span className="text-zinc-600">{r.label}</span>
                  <span className="font-medium text-zinc-900 tabular-nums">{r.value}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="max-w-2xl mx-auto w-full space-y-5">
          <h2 className="font-serif-display text-3xl text-zinc-900 text-center">
            Frequently asked questions
          </h2>
          <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-2xl bg-white overflow-hidden">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx}>
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-zinc-50 transition-colors"
                  >
                    <span className="text-sm font-medium text-zinc-900">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-zinc-600 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 bg-white py-6 text-xs text-zinc-500">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 flex items-center justify-between">
          <span className="font-medium text-zinc-800">SkillForge</span>
          <span>© 2026 SkillForge</span>
        </div>
      </footer>
    </div>
  );
};

export default LandingView;
