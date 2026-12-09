import React, { useEffect, useState } from 'react';
import { updateProfile } from 'firebase/auth';
import { useAuth } from '../../context/AuthContext';
import { useSpeech } from '../../hooks/useSpeech';
import ApiClient from '../../services/api';
import AppShell from '../../components/layout/AppShell';
import {
  Save,
  Loader2,
  CheckCircle2,
  Volume2,
  Briefcase,
  FileText,
  Trash2,
  User as UserIcon,
  AlertTriangle,
  Play,
  Square,
} from 'lucide-react';

const JOB_ROLES = [
  'Frontend Engineer',
  'Backend Engineer',
  'Fullstack Engineer',
  'Data Scientist',
  'DevOps & Platform Engineer',
  'Mobile Engineer (iOS/Android)',
];

const EXPERIENCE_LEVELS = ['junior', 'mid', 'senior', 'lead'];
const QUESTION_COUNTS = [10, 12, 15];
const SPEECH_RATES = ['0.85', '1.0', '1.15', '1.25'];

const SettingsSection: React.FC<{
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  children: React.ReactNode;
}> = ({ icon: Icon, title, description, children }) => (
  <section className="card-maven overflow-hidden">
    <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/50 px-6 py-4">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <div>
        <h2 className="text-[15px] font-bold text-slate-900">{title}</h2>
        {description && <p className="text-xs text-slate-500">{description}</p>}
      </div>
    </div>
    <div className="space-y-5 p-6">{children}</div>
  </section>
);

const Segmented: React.FC<{
  options: Array<{ value: string | number; label: string }>;
  value: string | number;
  onChange: (v: any) => void;
  label: string;
}> = ({ options, value, onChange, label }) => (
  <div
    role="radiogroup"
    aria-label={label}
    className="grid gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1"
    style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
  >
    {options.map((opt) => (
      <button
        key={String(opt.value)}
        type="button"
        role="radio"
        aria-checked={value === opt.value}
        onClick={() => onChange(opt.value)}
        className={`rounded-lg px-2 py-2 text-[13px] font-semibold capitalize transition-all ${
          value === opt.value ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        {opt.label}
      </button>
    ))}
  </div>
);

export const SettingsView: React.FC = () => {
  const { user, syncWithBackend } = useAuth();
  const { speak, cancel: cancelSpeech, isSpeaking } = useSpeech();

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [resetting, setResetting] = useState<boolean>(false);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  const [displayName, setDisplayName] = useState<string>('');
  const [targetRole, setTargetRole] = useState<string>('Frontend Engineer');
  const [targetLevel, setTargetLevel] = useState<string>('mid');
  const [defaultQuestionCount, setDefaultQuestionCount] = useState<number>(12);
  const [ttsAutoRead, setTtsAutoRead] = useState<boolean>(true);
  const [ttsRate, setTtsRate] = useState<string>('1.0');
  const [savedResumeText, setSavedResumeText] = useState<string>('');

  useEffect(() => {
    let mounted = true;
    const loadSettings = async () => {
      try {
        const res = await ApiClient.get('/users/settings');
        if (mounted && res?.data) {
          const s = res.data;
          setDisplayName(s.displayName || user?.displayName || '');
          setTargetRole(s.targetRole || 'Frontend Engineer');
          setTargetLevel(s.targetLevel || 'mid');
          setDefaultQuestionCount(s.defaultQuestionCount || 12);
          setTtsAutoRead(s.ttsAutoRead !== undefined ? Boolean(s.ttsAutoRead) : true);
          setTtsRate(String(s.ttsRate || '1.0'));
          setSavedResumeText(s.savedResumeText || '');
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadSettings();
    return () => {
      mounted = false;
      cancelSpeech();
    };
  }, [user?.displayName, cancelSpeech]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    try {
      const trimmedName = displayName.trim();
      await ApiClient.put('/users/settings', {
        displayName: trimmedName,
        targetRole,
        targetLevel,
        defaultQuestionCount,
        ttsAutoRead,
        ttsRate,
        savedResumeText,
      });
      if (user && trimmedName) {
        await updateProfile(user, { displayName: trimmedName }).catch(() => {});
      }
      await syncWithBackend();
      setSaveMessage('Settings saved successfully.');
      setTimeout(() => setSaveMessage(null), 3500);
    } catch (err) {
      console.error('Failed to save settings:', err);
      setSaveMessage('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetHistory = async () => {
    setResetting(true);
    try {
      await ApiClient.delete('/users/history');
      setConfirmReset(false);
      setSaveMessage('Practice history and active weaknesses cleared.');
      setTimeout(() => setSaveMessage(null), 3500);
    } catch (err) {
      console.error('Failed to reset history:', err);
    } finally {
      setResetting(false);
    }
  };

  const saveFailed = saveMessage?.startsWith('Failed');

  return (
    <AppShell
      eyebrow="Workspace"
      title="Settings"
      description="Set your defaults once — every new interview session starts calibrated to them."
    >
      <div className="max-w-4xl space-y-6">
        {loading ? (
          <div className="card-maven flex items-center justify-center gap-3 p-14 text-sm text-slate-600">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
            <span>Loading preferences…</span>
          </div>
        ) : (
          <form onSubmit={handleSaveSettings} className="space-y-6">
            <SettingsSection icon={UserIcon} title="Candidate profile" description="How you appear across the workspace.">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="display-name" className="label-maven">
                    Display name
                  </label>
                  <input
                    id="display-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name"
                    className="input-maven w-full"
                  />
                </div>
                <div>
                  <label htmlFor="account-email" className="label-maven">
                    Account email
                  </label>
                  <input
                    id="account-email"
                    type="text"
                    value={user?.email || ''}
                    disabled
                    className="input-maven w-full cursor-not-allowed bg-slate-100 text-slate-500"
                  />
                </div>
              </div>
            </SettingsSection>

            <SettingsSection
              icon={Briefcase}
              title="Default interview calibration"
              description="Pre-fills the Interview Room setup."
            >
              <div>
                <label htmlFor="target-role" className="label-maven">
                  Default target role
                </label>
                <select
                  id="target-role"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="input-maven w-full font-medium"
                >
                  {JOB_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <span className="label-maven">Default seniority level</span>
                  <Segmented
                    label="Seniority level"
                    value={targetLevel}
                    onChange={setTargetLevel}
                    options={EXPERIENCE_LEVELS.map((l) => ({ value: l, label: l }))}
                  />
                </div>
                <div>
                  <span className="label-maven">Questions per session</span>
                  <Segmented
                    label="Questions per session"
                    value={defaultQuestionCount}
                    onChange={setDefaultQuestionCount}
                    options={QUESTION_COUNTS.map((c) => ({ value: c, label: `${c} questions` }))}
                  />
                </div>
              </div>
            </SettingsSection>

            <SettingsSection
              icon={FileText}
              title="Saved resume summary"
              description="Automatically pre-fills the Interview Room so you always get 4–5 resume-based questions."
            >
              <textarea
                rows={5}
                value={savedResumeText}
                onChange={(e) => setSavedResumeText(e.target.value)}
                placeholder="Paste your resume text or key projects and skills here…"
                aria-label="Saved resume summary"
                className="input-maven w-full resize-y leading-relaxed"
              />
            </SettingsSection>

            <SettingsSection icon={Volume2} title="Voice & audio" description="Controls for the AI interviewer's voice.">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Auto-read interview questions</p>
                  <p className="text-xs text-slate-500">
                    Speak each question aloud as soon as it appears in the Interview Room.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={ttsAutoRead}
                  aria-label="Auto-read interview questions"
                  onClick={() => setTtsAutoRead((prev) => !prev)}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                    ttsAutoRead ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
                      ttsAutoRead ? 'left-[22px]' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>

              <div className="h-px bg-slate-100" />

              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Speech playback speed</p>
                  <p className="text-xs text-slate-500">Adjust how fast the interviewer speaks.</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex rounded-xl border border-slate-200 bg-slate-100/80 p-1" role="radiogroup" aria-label="Speech rate">
                    {SPEECH_RATES.map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        role="radio"
                        aria-checked={ttsRate === rate}
                        onClick={() => setTtsRate(rate)}
                        className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-all ${
                          ttsRate === rate ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {rate}×
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (isSpeaking) cancelSpeech();
                      else speak('Hello! Your PrepMind AI interviewer voice speed is calibrated.', Number(ttsRate));
                    }}
                    className="btn-ghost-maven px-3.5 py-2 text-[13px]"
                  >
                    {isSpeaking ? (
                      <>
                        <Square className="h-3.5 w-3.5 fill-current text-rose-500" /> Stop
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current text-indigo-600" /> Test voice
                      </>
                    )}
                  </button>
                </div>
              </div>
            </SettingsSection>

            <div className="sticky bottom-4 z-20 flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/90 px-5 py-3.5 shadow-lift backdrop-blur sm:flex-row">
              {saveMessage ? (
                <div
                  role="status"
                  className={`flex items-center gap-2 text-[13px] font-semibold ${
                    saveFailed ? 'text-rose-600' : 'text-emerald-700'
                  }`}
                >
                  {saveFailed ? <AlertTriangle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                  <span>{saveMessage}</span>
                </div>
              ) : (
                <span className="text-[13px] text-slate-500">Changes apply immediately to future sessions.</span>
              )}

              <button type="submit" disabled={saving} className="btn-primary-maven w-full px-6 sm:w-auto">
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Saving…
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" /> Save settings
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Danger zone */}
        <section className="overflow-hidden rounded-[18px] border border-rose-200 bg-white">
          <div className="flex items-center gap-3 border-b border-rose-100 bg-rose-50/70 px-6 py-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <AlertTriangle className="h-[18px] w-[18px]" />
            </span>
            <div>
              <h2 className="text-[15px] font-bold text-rose-900">Danger zone</h2>
              <p className="text-xs text-rose-700/80">Actions here cannot be undone.</p>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-slate-900">Reset practice data</p>
              <p className="max-w-md text-xs leading-relaxed text-slate-500">
                Clear all recorded mock interviews, quiz submissions and active weaknesses to start fresh.
              </p>
            </div>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-300 bg-white px-4 py-2.5 text-[13px] font-semibold text-rose-700 transition-colors hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" /> Reset practice history
              </button>
            ) : (
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetHistory}
                  disabled={resetting}
                  className="rounded-xl bg-rose-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:opacity-60"
                >
                  {resetting ? 'Clearing…' : 'Yes, erase everything'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="btn-ghost-maven px-4 py-2.5 text-[13px]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
};

export default SettingsView;
