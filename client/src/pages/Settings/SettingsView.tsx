import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateProfile } from 'firebase/auth';
import { useAuth } from '../../context/AuthContext';
import { useSpeech } from '../../hooks/useSpeech';
import ApiClient from '../../services/api';
import {
  ArrowLeft,
  Settings,
  Save,
  Loader2,
  CheckCircle2,
  Volume2,
  Briefcase,
  FileText,
  Trash2,
  User as UserIcon,
  AlertTriangle,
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

export const SettingsView: React.FC = () => {
  const navigate = useNavigate();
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8 flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
      <div className="max-w-4xl mx-auto w-full space-y-6">
        {/* Top Navigation */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-white border border-transparent hover:border-slate-200 transition-colors text-xs font-semibold shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>

          <span className="badge-maven-indigo text-xs font-bold uppercase px-3 py-1 rounded-full flex items-center gap-1.5">
            <Settings className="w-3.5 h-3.5" /> Workspace Settings
          </span>
        </div>

        {loading ? (
          <div className="p-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center gap-3 text-sm text-slate-600">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
            <span>Loading preferences...</span>
          </div>
        ) : (
          <form onSubmit={handleSaveSettings} className="space-y-6">
            {/* Profile Section */}
            <section className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <UserIcon className="w-4 h-4 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-900">Candidate Profile</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name"
                    className="input-maven w-full p-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Account Email
                  </label>
                  <input
                    type="text"
                    value={user?.email || ''}
                    disabled
                    className="input-maven w-full p-3 text-sm bg-slate-100 text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>
            </section>

            {/* Interview Calibration Defaults */}
            <section className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <Briefcase className="w-4 h-4 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-900">
                  Default Interview Calibration
                </h2>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Default Target Role
                </label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="input-maven w-full p-3 text-sm font-semibold"
                >
                  {JOB_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    Default Seniority Level
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {EXPERIENCE_LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setTargetLevel(lvl)}
                        className={`py-2 px-2 rounded-xl text-xs font-bold uppercase transition-all ${
                          targetLevel === lvl
                            ? 'bg-indigo-600 text-white border border-indigo-600'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    Default Questions Per Session
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {QUESTION_COUNTS.map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setDefaultQuestionCount(cnt)}
                        className={`py-2 px-2 rounded-xl text-xs font-bold uppercase transition-all ${
                          defaultQuestionCount === cnt
                            ? 'bg-indigo-600 text-white border border-indigo-600'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {cnt} Qs
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Saved Resume */}
            <section className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <FileText className="w-4 h-4 text-indigo-600" />
                <div>
                  <h2 className="text-base font-bold text-slate-900">Saved Resume Summary</h2>
                  <p className="text-xs text-slate-500">
                    Automatically pre-fills the Interview Room so you always get 4–5 resume-based questions.
                  </p>
                </div>
              </div>

              <textarea
                rows={4}
                value={savedResumeText}
                onChange={(e) => setSavedResumeText(e.target.value)}
                placeholder="Paste your resume text or key projects/skills here..."
                className="input-maven w-full p-3 text-sm resize-y"
              />
            </section>

            {/* Voice & TTS Preferences */}
            <section className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <Volume2 className="w-4 h-4 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-900">Voice &amp; Audio Preferences</h2>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Auto-read Interview Questions (TTS)
                  </p>
                  <p className="text-xs text-slate-500">
                    Automatically speak each question aloud when it appears in the Interview Room.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTtsAutoRead((prev) => !prev)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-colors ${
                    ttsAutoRead
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {ttsAutoRead ? 'Enabled' : 'Disabled'}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Speech Playback Speed</p>
                  <p className="text-xs text-slate-500">Adjust AI interviewer speaking pace.</p>
                </div>

                <div className="flex items-center gap-2">
                  {SPEECH_RATES.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setTtsRate(rate)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        ttsRate === rate
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      if (isSpeaking) cancelSpeech();
                      else
                        speak(
                          'Hello! Your PrepMind AI interviewer voice speed is calibrated.',
                          Number(ttsRate)
                        );
                    }}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {isSpeaking ? 'Stop' : 'Test Voice'}
                  </button>
                </div>
              </div>
            </section>

            {/* Save Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {saveMessage ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{saveMessage}</span>
                </div>
              ) : (
                <span className="text-xs text-slate-500">
                  Changes apply immediately to future sessions.
                </span>
              )}

              <button
                type="submit"
                disabled={saving}
                className="btn-primary-maven px-6 py-3 text-xs font-bold uppercase tracking-wider"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Settings</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Danger Zone */}
        <section className="p-6 rounded-2xl bg-rose-50/60 border border-rose-200 space-y-4">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <h2 className="text-sm font-bold text-rose-900 uppercase tracking-wider">
              Reset Practice Data
            </h2>
          </div>
          <p className="text-xs text-rose-700 leading-relaxed">
            Clear all recorded mock interviews, quiz submissions, and active weaknesses from your account to start fresh.
          </p>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-4 py-2 rounded-xl bg-white border border-rose-300 text-rose-700 hover:bg-rose-100 text-xs font-bold uppercase tracking-wider flex items-center gap-2"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset Practice History</span>
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleResetHistory}
                disabled={resetting}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold uppercase tracking-wider"
              >
                {resetting ? 'Clearing...' : 'Confirm Reset All History'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-semibold"
              >
                Cancel
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto w-full pt-12 pb-4 text-xs text-slate-500 flex items-center justify-between border-t border-slate-200 mt-12">
        <span>PREPMIND SETTINGS CONSOLE &copy; 2026</span>
        <span>PREFERENCES SYNCED TO MYSQL</span>
      </footer>
    </div>
  );
};

export default SettingsView;
