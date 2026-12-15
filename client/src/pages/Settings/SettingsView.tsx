import React, { useEffect, useState } from 'react';
import { updateProfile } from 'firebase/auth';
import { useAuth } from '../../context/AuthContext';
import { useSpeech } from '../../hooks/useSpeech';
import ApiClient from '../../services/api';
import AppShell from '../../components/AppShell';
import { Save, Loader2, CheckCircle2, Trash2 } from 'lucide-react';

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
    ApiClient.get('/users/settings')
      .then((res) => {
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
      })
      .catch((err) => console.error('Failed to load settings:', err))
      .finally(() => {
        if (mounted) setLoading(false);
      });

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
      setSaveMessage('Settings saved.');
      setTimeout(() => setSaveMessage(null), 3000);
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
      setSaveMessage('Practice history cleared.');
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (err) {
      console.error('Failed to reset history:', err);
    } finally {
      setResetting(false);
    }
  };

  return (
    <AppShell title="Settings" subtitle="Profile, interview defaults, and voice preferences">
      <div className="max-w-3xl space-y-6">
        {loading ? (
          <div className="p-10 rounded-xl bg-white border border-zinc-200 flex items-center justify-center gap-2 text-sm text-zinc-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading settings...</span>
          </div>
        ) : (
          <form onSubmit={handleSaveSettings} className="space-y-6">
            {/* Profile */}
            <section className="p-6 rounded-xl bg-white border border-zinc-200 space-y-4">
              <h2 className="text-sm font-semibold text-zinc-900">Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Display name</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name"
                    className="input-maven w-full p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Email</label>
                  <input
                    type="text"
                    value={user?.email || ''}
                    disabled
                    className="input-maven w-full p-2.5 text-sm bg-zinc-100 text-zinc-500 cursor-not-allowed"
                  />
                </div>
              </div>
            </section>

            {/* Defaults */}
            <section className="p-6 rounded-xl bg-white border border-zinc-200 space-y-4">
              <h2 className="text-sm font-semibold text-zinc-900">Interview defaults</h2>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Target role</label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="input-maven w-full p-2.5 text-sm"
                >
                  {JOB_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">Level</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {EXPERIENCE_LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setTargetLevel(lvl)}
                        className={`py-2 rounded-lg text-xs font-medium capitalize border transition-colors ${
                          targetLevel === lvl
                            ? 'bg-zinc-900 text-white border-zinc-900'
                            : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Questions per session
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {QUESTION_COUNTS.map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setDefaultQuestionCount(cnt)}
                        className={`py-2 rounded-lg text-xs font-medium border transition-colors tabular-nums ${
                          defaultQuestionCount === cnt
                            ? 'bg-zinc-900 text-white border-zinc-900'
                            : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50'
                        }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Saved Resume */}
            <section className="p-6 rounded-xl bg-white border border-zinc-200 space-y-3">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900">Saved resume text</h2>
                <p className="text-xs text-zinc-500">
                  Pre-fills your mock interview setup automatically.
                </p>
              </div>
              <textarea
                rows={4}
                value={savedResumeText}
                onChange={(e) => setSavedResumeText(e.target.value)}
                placeholder="Paste your resume summary or project highlights..."
                className="input-maven w-full p-3 text-sm resize-y"
              />
            </section>

            {/* Voice */}
            <section className="p-6 rounded-xl bg-white border border-zinc-200 space-y-4">
              <h2 className="text-sm font-semibold text-zinc-900">Voice &amp; speech</h2>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-zinc-900">Auto-read interview questions</p>
                  <p className="text-xs text-zinc-500">Speak each question aloud automatically.</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={ttsAutoRead}
                  onClick={() => setTtsAutoRead((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    ttsAutoRead ? 'bg-emerald-600' : 'bg-zinc-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      ttsAutoRead ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-zinc-100">
                <span className="text-sm text-zinc-900">Playback speed</span>
                <div className="flex items-center gap-1.5">
                  {SPEECH_RATES.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setTtsRate(rate)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                        ttsRate === rate
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-white text-zinc-600 border-zinc-200'
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      if (isSpeaking) cancelSpeech();
                      else speak('Hello, your SkillForge interviewer voice speed is set.', Number(ttsRate));
                    }}
                    className="btn-ghost-maven text-xs py-1 px-2.5"
                  >
                    {isSpeaking ? 'Stop' : 'Test'}
                  </button>
                </div>
              </div>
            </section>

            <div className="flex items-center justify-between gap-4">
              {saveMessage ? (
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{saveMessage}</span>
                </div>
              ) : (
                <span />
              )}

              <button type="submit" disabled={saving} className="btn-primary-maven px-5 py-2.5">
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Reset */}
        <section className="p-6 rounded-xl bg-white border border-rose-200 space-y-3">
          <h2 className="text-sm font-semibold text-rose-700">Reset practice data</h2>
          <p className="text-xs text-zinc-600">
            Delete all mock interviews, quiz submissions, and active focus areas.
          </p>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-3.5 py-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-medium inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset history</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetHistory}
                disabled={resetting}
                className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium"
              >
                {resetting ? 'Clearing...' : 'Confirm reset'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="btn-ghost-maven text-xs"
              >
                Cancel
              </button>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
};

export default SettingsView;
