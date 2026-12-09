import React, { useState, useEffect } from 'react';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { useSpeech } from '../../hooks/useSpeech';
import ApiClient from '../../services/api';
import FeedbackModal, { EvaluationData } from '../../components/FeedbackModal';
import CodeEditor, { CODING_LANGUAGES } from '../../components/CodeEditor';
import AppShell from '../../components/layout/AppShell';
import ScoreRing from '../../components/ui/ScoreRing';
import Segmented from '../../components/ui/Segmented';
import {
  Mic,
  Square,
  Volume2,
  VolumeX,
  Loader2,
  Send,
  Briefcase,
  Play,
  AlertCircle,
  CheckCircle2,
  FileText,
  Award,
  SkipForward,
  Upload,
  X,
  Keyboard,
  Download,
  Code2,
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

interface InterviewQuestion {
  id: string;
  question: string;
  category: string;
  questionType?: 'verbal' | 'coding';
}

interface QuestionBreakdown {
  questionId: string;
  question: string;
  category: string;
  transcript: string;
  technicalAccuracyScore: number;
  completenessScore: number;
  communicationClarityScore: number;
  compositeScore: number;
  note: string;
}

export const InterviewRoom: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<string>('Frontend Engineer');
  const [selectedLevel, setSelectedLevel] = useState<string>('mid');
  const [questionCount, setQuestionCount] = useState<number>(12);
  const [description, setDescription] = useState<string>('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState<string>('');
  const [ttsAutoRead, setTtsAutoRead] = useState<boolean>(true);
  const [ttsRate, setTtsRate] = useState<number>(1.0);
  const [interviewState, setInterviewState] = useState<'setup' | 'active' | 'completed'>('setup');
  const [isInitializingSession, setIsInitializingSession] = useState<boolean>(false);

  const [interviewId, setInterviewId] = useState<string>('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [transcriptsByQuestion, setTranscriptsByQuestion] = useState<Record<string, string>>({});

  const {
    isRecording,
    recordingTime,
    audioBlob,
    audioUrl,
    permissionError,
    startRecording,
    stopRecording,
    resetRecording,
  } = useAudioRecorder();

  const { isSpeaking, speak, cancel: cancelSpeech } = useSpeech();

  const [isSubmittingAudio, setIsSubmittingAudio] = useState<boolean>(false);
  const [isCompletingSession, setIsCompletingSession] = useState<boolean>(false);
  const [answerMode, setAnswerMode] = useState<'voice' | 'text' | 'code'>('voice');
  const [textAnswer, setTextAnswer] = useState<string>('');
  const [codeLanguage, setCodeLanguage] = useState<string>('javascript');
  const [codeAnswer, setCodeAnswer] = useState<string>(CODING_LANGUAGES[0]!.starter);
  const [evaluationResult, setEvaluationResult] = useState<EvaluationData | null>(null);
  const [breakdown, setBreakdown] = useState<QuestionBreakdown[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    ApiClient.get('/users/settings')
      .then((res) => {
        if (!mounted || !res?.data) return;
        const s = res.data;
        if (s.targetRole) setSelectedRole(s.targetRole);
        if (s.targetLevel) setSelectedLevel(s.targetLevel);
        if (s.defaultQuestionCount) setQuestionCount(Number(s.defaultQuestionCount));
        if (s.savedResumeText) setResumeText(s.savedResumeText);
        if (s.ttsAutoRead !== undefined) setTtsAutoRead(Boolean(s.ttsAutoRead));
        if (s.ttsRate) setTtsRate(Number(s.ttsRate) || 1.0);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const q = questions[currentQuestionIndex];
    if (interviewState === 'active' && q) {
      if (q.questionType === 'coding' || q.category?.toLowerCase().includes('coding')) {
        setAnswerMode('code');
      } else {
        setAnswerMode('voice');
      }
      if (ttsAutoRead) {
        speak(q.question, ttsRate);
      }
    }

    return () => {
      cancelSpeech();
    };
  }, [interviewState, currentQuestionIndex, questions, ttsAutoRead, ttsRate, speak, cancelSpeech]);

  const handleStartInterview = async () => {
    setIsInitializingSession(true);

    try {
      const formData = new FormData();
      formData.append('title', `${selectedRole} Mock Session`);
      formData.append('role', selectedRole);
      formData.append('experienceLevel', selectedLevel);
      formData.append('numberOfQuestions', String(questionCount));
      if (description.trim()) {
        formData.append('description', description.trim());
      }
      if (resumeText.trim()) {
        formData.append('resumeText', resumeText.trim());
      }
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      const response = await ApiClient.post('/interview/start', formData);

      if (response?.data) {
        setInterviewId(response.data.id);
        if (response.data.questions && response.data.questions.length > 0) {
          setQuestions(response.data.questions);
        }
      }

      setCurrentQuestionIndex(0);
      setTranscriptsByQuestion({});
      setBreakdown([]);
      setEvaluationResult(null);
      setInterviewState('active');
    } catch (err) {
      console.error('Error starting interview session:', err);
    } finally {
      setIsInitializingSession(false);
    }
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      cancelSpeech();
      startRecording();
    }
  };

  const handleCompleteSession = async () => {
    if (!interviewId) return;
    cancelSpeech();
    setIsCompletingSession(true);
    try {
      const res = await ApiClient.post('/interview/complete', { interviewId });
      if (res?.data) {
        setEvaluationResult(res.data.evaluation);
        setBreakdown(res.data.perQuestionBreakdown || []);
        setInterviewState('completed');
        setIsModalOpen(true);
      }
    } catch (err) {
      console.error('Error completing interview session:', err);
    } finally {
      setIsCompletingSession(false);
    }
  };

  const handleSaveAudioAnswer = async () => {
    if (!audioBlob || !questions[currentQuestionIndex]) return;

    setIsSubmittingAudio(true);
    const currentQ = questions[currentQuestionIndex];
    const isLastQuestion = currentQuestionIndex >= questions.length - 1;

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'candidate_answer.webm');
      formData.append('interviewId', interviewId);
      formData.append('questionId', currentQ.id);

      const res = await ApiClient.post('/interview/answer-audio', formData);
      const savedTranscript = res?.data?.transcript || '[Recorded]';

      setTranscriptsByQuestion((prev) => ({
        ...prev,
        [currentQ.id]: savedTranscript,
      }));

      resetRecording();

      if (isLastQuestion) {
        await handleCompleteSession();
      } else {
        setCurrentQuestionIndex((prev) => prev + 1);
      }
    } catch (err) {
      console.error('Audio submit error:', err);
    } finally {
      setIsSubmittingAudio(false);
    }
  };

  const handleSkipQuestion = async () => {
    resetRecording();
    setTextAnswer('');
    if (currentQuestionIndex >= questions.length - 1) {
      await handleCompleteSession();
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handleSaveTextAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textAnswer.trim() || !questions[currentQuestionIndex]) return;

    setIsSubmittingAudio(true);
    const currentQ = questions[currentQuestionIndex];
    const isLastQuestion = currentQuestionIndex >= questions.length - 1;

    try {
      await ApiClient.post('/interview/answer-text', {
        interviewId,
        questionId: currentQ.id,
        answerText: textAnswer.trim(),
      });

      setTranscriptsByQuestion((prev) => ({
        ...prev,
        [currentQ.id]: textAnswer.trim(),
      }));
      setTextAnswer('');

      if (isLastQuestion) {
        await handleCompleteSession();
      } else {
        setCurrentQuestionIndex((prev) => prev + 1);
      }
    } catch (err) {
      console.error('Text answer submit error:', err);
    } finally {
      setIsSubmittingAudio(false);
    }
  };

  const handleSaveCodeAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeAnswer.trim() || !questions[currentQuestionIndex]) return;

    setIsSubmittingAudio(true);
    const currentQ = questions[currentQuestionIndex];
    const isLastQuestion = currentQuestionIndex >= questions.length - 1;
    const formattedCode = `[Language: ${codeLanguage}]\n\n${codeAnswer.trim()}`;

    try {
      await ApiClient.post('/interview/answer-text', {
        interviewId,
        questionId: currentQ.id,
        answerText: formattedCode,
      });

      setTranscriptsByQuestion((prev) => ({
        ...prev,
        [currentQ.id]: formattedCode,
      }));
      const starter =
        CODING_LANGUAGES.find((l) => l.id === codeLanguage)?.starter || '';
      setCodeAnswer(starter);

      if (isLastQuestion) {
        await handleCompleteSession();
      } else {
        setCurrentQuestionIndex((prev) => prev + 1);
      }
    } catch (err) {
      console.error('Code submit error:', err);
    } finally {
      setIsSubmittingAudio(false);
    }
  };

  const handleDownloadSessionReport = () => {
    if (!evaluationResult) return;
    const lines = [
      `# PrepMind AI — Interview Diagnostic Report`,
      `**Role:** ${selectedRole} (${selectedLevel})`,
      `**Overall Score:** ${evaluationResult.overallScore}%`,
      `**Technical Accuracy:** ${evaluationResult.technicalAccuracyScore}% | **Completeness:** ${evaluationResult.relevanceScore}% | **Communication:** ${evaluationResult.communicationClarityScore}%`,
      ``,
      `## Detailed Feedback`,
      evaluationResult.detailedFeedback || '',
      ``,
      `## Question-by-Question Breakdown`,
      ...breakdown.map(
        (b, i) =>
          `### Q${i + 1} (${b.category}): ${b.question}\n- **Score:** ${b.compositeScore}%\n- **Response:** ${b.transcript}\n- **Note:** ${b.note}\n`
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prepmind-interview-${interviewId.slice(0, 8) || 'report'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const answeredCount = Object.keys(transcriptsByQuestion).length;
  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = questions.length > 0 && currentQuestionIndex >= questions.length - 1;
  const progressPercent =
    questions.length > 0 ? Math.round(((currentQuestionIndex + 1) / questions.length) * 100) : 0;

  const pageTitle =
    interviewState === 'setup'
      ? 'Configure your mock interview'
      : interviewState === 'active'
      ? 'Interview in progress'
      : 'Session complete';
  const pageDescription =
    interviewState === 'setup'
      ? 'Complete a full 10–15 question interview, then receive an accurate Tri-Factor evaluation.'
      : interviewState === 'active'
      ? 'Answer each question by voice, in writing or in code. Full evaluation runs after the final question.'
      : 'Review your scores, per-question rubric and detected knowledge gaps.';

  const answerModes: Array<{ id: 'voice' | 'text' | 'code'; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'voice', label: 'Voice', icon: Mic },
    { id: 'text', label: 'Type', icon: Keyboard },
    { id: 'code', label: 'Code', icon: Code2 },
  ];

  const submitLabel = (kind: 'answer' | 'code') =>
    isLastQuestion
      ? kind === 'code'
        ? 'Submit final code & evaluate'
        : 'Submit final answer & evaluate'
      : kind === 'code'
      ? 'Save code & next question'
      : 'Save answer & next question';

  const busyLabel = (fallback: string) => (isCompletingSession ? 'Evaluating all answers…' : fallback);

  return (
    <AppShell
      eyebrow={interviewState === 'active' ? 'Live simulation' : 'Mock interview'}
      title={pageTitle}
      description={pageDescription}
      actions={
        interviewState === 'active' ? (
          <span className="badge-maven-emerald flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Live spoken simulation
          </span>
        ) : undefined
      }
    >
      <FeedbackModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        evaluationData={evaluationResult}
      />

      {/* ───────── State 1: Setup ───────── */}
      {interviewState === 'setup' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="card-maven space-y-6 p-6 sm:p-8 lg:col-span-7 xl:col-span-8">
            <div>
              <label htmlFor="role" className="label-maven">
                Target job role
              </label>
              <select
                id="role"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="input-maven w-full py-3 font-medium"
              >
                {JOB_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <span className="label-maven">Seniority level</span>
                <Segmented
                  label="Seniority level"
                  value={selectedLevel}
                  onChange={setSelectedLevel}
                  options={EXPERIENCE_LEVELS.map((l) => ({ value: l, label: l }))}
                />
              </div>
              <div>
                <span className="label-maven">Number of questions</span>
                <Segmented
                  label="Number of questions"
                  value={questionCount}
                  onChange={setQuestionCount}
                  options={QUESTION_COUNTS.map((c) => ({ value: c, label: String(c) }))}
                />
              </div>
            </div>

            <div>
              <label htmlFor="focus" className="label-maven">
                Focus / job description <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <textarea
                id="focus"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Focus on distributed caching and React performance, or paste a target job description…"
                className="input-maven w-full resize-none leading-relaxed"
              />
            </div>

            <div className="space-y-2.5">
              <span className="label-maven mb-0">
                Resume{' '}
                <span className="font-normal text-slate-400">(optional — adds 4–5 resume-based questions)</span>
              </span>

              <div className="flex items-center gap-2">
                <label className="flex flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3.5 text-[13px] font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50/50">
                  <Upload className="h-4 w-4 text-indigo-600" />
                  <span className="truncate">{resumeFile ? resumeFile.name : 'Upload resume (PDF, TXT, MD)'}</span>
                  <input
                    type="file"
                    accept=".pdf,.txt,.md"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setResumeFile(file);
                    }}
                  />
                </label>
                {resumeFile && (
                  <button
                    type="button"
                    onClick={() => setResumeFile(null)}
                    className="rounded-xl border border-slate-200 p-3 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    title="Remove resume file"
                    aria-label="Remove resume file"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {!resumeFile && (
                <textarea
                  rows={3}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Or paste key resume highlights and project experience here…"
                  aria-label="Resume highlights"
                  className="input-maven w-full resize-none text-[13px] leading-relaxed"
                />
              )}
            </div>

            <button
              onClick={handleStartInterview}
              disabled={isInitializingSession}
              className="btn-primary-maven w-full py-3.5"
            >
              {isInitializingSession ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Generating {questionCount} questions…</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  <span>Start {questionCount}-question interview</span>
                </>
              )}
            </button>
          </div>

          <aside className="space-y-5 lg:col-span-5 xl:col-span-4">
            <div className="surface-ink rounded-3xl p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-indigo-200">
                  <Briefcase className="h-[18px] w-[18px]" />
                </span>
                <h2 className="text-base font-bold">How the session works</h2>
              </div>
              <ol className="mt-5 space-y-4">
                {[
                  'Each question is read aloud by the AI interviewer.',
                  'Answer by voice, type your reasoning, or write code.',
                  'Save and move on — no feedback until the end.',
                  'Get a Tri-Factor evaluation and a remediation plan.',
                ].map((text, i) => (
                  <li key={text} className="flex gap-3 text-[13px] leading-relaxed text-ink-200">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-bold text-indigo-200">
                      {i + 1}
                    </span>
                    {text}
                  </li>
                ))}
              </ol>
            </div>

            <div className="card-maven p-6">
              <h2 className="text-sm font-bold text-slate-900">Session summary</h2>
              <dl className="mt-4 space-y-3 text-[13px]">
                {[
                  ['Role', selectedRole],
                  ['Level', selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1)],
                  ['Questions', String(questionCount)],
                  ['Resume', resumeFile ? 'File attached' : resumeText.trim() ? 'Text provided' : 'Not added'],
                  ['Voice playback', ttsAutoRead ? `Auto-read · ${ttsRate.toFixed(2).replace(/0$/, '')}×` : 'Manual'],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-start justify-between gap-4">
                    <dt className="text-slate-500">{k}</dt>
                    <dd className="text-right font-semibold text-slate-900">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>
      )}

      {/* ───────── State 2: Active ───────── */}
      {interviewState === 'active' && currentQuestion && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            {/* Progress */}
            <div className="card-maven space-y-3.5 p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="badge-maven-indigo rounded-full px-3 py-1 text-xs font-semibold">
                    Question {currentQuestionIndex + 1} of {questions.length}
                  </span>
                  <span className="text-xs font-medium text-slate-500">{currentQuestion.category}</span>
                  <span className="text-xs font-semibold text-emerald-600">
                    {answeredCount}/{questions.length} answered
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (isSpeaking) cancelSpeech();
                      else speak(currentQuestion.question || '', ttsRate);
                    }}
                    className={`flex items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      isSpeaking
                        ? 'animate-pulse border-indigo-200 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {isSpeaking ? (
                      <VolumeX className="h-3.5 w-3.5 text-indigo-600" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                    <span>{isSpeaking ? 'Stop voice' : 'Replay question'}</span>
                  </button>

                  {answeredCount > 0 && (
                    <button
                      onClick={handleCompleteSession}
                      disabled={isCompletingSession}
                      className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-60"
                    >
                      {isCompletingSession ? 'Evaluating…' : 'Finish & evaluate'}
                    </button>
                  )}
                </div>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Question */}
            <div className="surface-ink relative overflow-hidden rounded-3xl p-7 sm:p-10">
              <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-50" />
              <div className="relative">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-100">
                    Interview prompt
                  </span>
                  {currentQuestion.questionType === 'coding' && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-[11px] font-semibold text-emerald-300">
                      <Code2 className="h-3.5 w-3.5" /> Coding challenge
                    </span>
                  )}
                </div>
                <h2 className="mt-5 font-display text-2xl font-extrabold leading-snug tracking-tight sm:text-[1.9rem]">
                  {currentQuestion.question}
                </h2>
              </div>
            </div>

            {permissionError && (
              <div
                role="alert"
                className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
              >
                <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
                <span>{permissionError}</span>
              </div>
            )}

            {/* Answer station */}
            <div className="card-maven space-y-6 p-6 sm:p-8">
              <div className="flex justify-center">
                <div className="inline-flex gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1" role="tablist" aria-label="Answer mode">
                  {answerModes.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={answerMode === id}
                      onClick={() => setAnswerMode(id)}
                      className={`flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-semibold transition-all ${
                        answerMode === id
                          ? id === 'code'
                            ? 'bg-ink-900 text-emerald-300 shadow-sm'
                            : 'bg-white text-indigo-700 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {answerMode === 'voice' ? (
                <div className="flex flex-col items-center space-y-6 text-center">
                  <div className="relative flex h-44 w-44 items-center justify-center">
                    {isRecording && (
                      <>
                        <span className="absolute h-44 w-44 animate-ping rounded-full bg-rose-200/70" />
                        <span className="absolute h-36 w-36 rounded-full bg-rose-100" />
                      </>
                    )}
                    {!isRecording && <span className="absolute h-40 w-40 rounded-full bg-indigo-50" />}
                    <button
                      onClick={handleToggleRecording}
                      disabled={isCompletingSession}
                      aria-label={isRecording ? 'Stop recording' : 'Start recording'}
                      className={`relative flex h-28 w-28 cursor-pointer flex-col items-center justify-center rounded-full text-white shadow-xl transition-all hover:scale-105 disabled:opacity-60 ${
                        isRecording
                          ? 'bg-gradient-to-b from-rose-500 to-rose-600 ring-8 ring-rose-100'
                          : 'bg-gradient-to-b from-indigo-500 to-indigo-700 ring-8 ring-indigo-100'
                      }`}
                    >
                      {isRecording ? <Square className="h-8 w-8 fill-current" /> : <Mic className="h-8 w-8" />}
                      <span className="mt-1.5 text-[11px] font-semibold tracking-wide">
                        {isRecording ? 'Stop' : 'Speak'}
                      </span>
                    </button>
                  </div>

                  <div className="min-h-[2.5rem] space-y-1">
                    {isRecording ? (
                      <div className="flex items-center justify-center gap-3 text-rose-600">
                        <span className="flex h-5 items-center gap-0.5" aria-hidden="true">
                          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                            <span
                              key={i}
                              className="h-full w-0.5 origin-center animate-wave rounded-full bg-rose-500"
                              style={{ animationDelay: `${i * 0.1}s` }}
                            />
                          ))}
                        </span>
                        <span className="font-mono text-sm font-semibold">Recording {formatTimer(recordingTime)}</span>
                      </div>
                    ) : audioUrl ? (
                      <div className="flex items-center justify-center gap-1.5 text-sm font-semibold text-emerald-600">
                        <CheckCircle2 className="h-4 w-4" />
                        Audio captured ({formatTimer(recordingTime)}) — ready to save
                      </div>
                    ) : (
                      <p className="mx-auto max-w-md text-[13px] leading-relaxed text-slate-500">
                        Record your answer, then save to advance. Full evaluation runs after all {questions.length}{' '}
                        questions.
                      </p>
                    )}
                  </div>

                  {audioUrl && !isRecording && (
                    <div className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                      <audio src={audioUrl} controls className="h-10 w-full rounded-lg" />

                      <button
                        onClick={handleSaveAudioAnswer}
                        disabled={isSubmittingAudio || isCompletingSession}
                        className="btn-primary-maven w-full py-3"
                      >
                        {isSubmittingAudio || isCompletingSession ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>{busyLabel('Transcribing & saving…')}</span>
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4" />
                            <span>{submitLabel('answer')}</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              ) : answerMode === 'text' ? (
                <form onSubmit={handleSaveTextAnswer} className="mx-auto w-full max-w-2xl space-y-4 text-left">
                  <textarea
                    rows={7}
                    value={textAnswer}
                    onChange={(e) => setTextAnswer(e.target.value)}
                    placeholder="Type or paste your technical explanation or architecture notes here…"
                    aria-label="Your answer"
                    className="input-maven w-full resize-y p-4 leading-relaxed"
                  />
                  <button
                    type="submit"
                    disabled={!textAnswer.trim() || isSubmittingAudio || isCompletingSession}
                    className="btn-primary-maven w-full py-3"
                  >
                    {isSubmittingAudio || isCompletingSession ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{busyLabel('Saving…')}</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>{submitLabel('answer')}</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSaveCodeAnswer} className="w-full space-y-4 text-left">
                  <CodeEditor
                    language={codeLanguage}
                    onLanguageChange={setCodeLanguage}
                    code={codeAnswer}
                    onChange={setCodeAnswer}
                  />
                  <button
                    type="submit"
                    disabled={!codeAnswer.trim() || isSubmittingAudio || isCompletingSession}
                    className="btn-primary-maven w-full py-3"
                  >
                    {isSubmittingAudio || isCompletingSession ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{busyLabel('Saving code…')}</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>{submitLabel('code')}</span>
                      </>
                    )}
                  </button>
                </form>
              )}

              {!isRecording && !audioUrl && (
                <div className="flex justify-center border-t border-slate-100 pt-4">
                  <button
                    onClick={handleSkipQuestion}
                    disabled={isCompletingSession}
                    className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-400 transition-colors hover:text-slate-700"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                    <span>{isLastQuestion ? 'Skip & evaluate session' : 'Skip question'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Outline */}
          <aside className="lg:col-span-4">
            <div className="card-maven p-5 lg:sticky lg:top-6">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">Session outline</h2>
                <span className="font-mono text-xs font-semibold text-slate-500">{progressPercent}%</span>
              </div>
              <ol className="mt-4 max-h-[26rem] space-y-1 overflow-y-auto pr-1">
                {questions.map((q, idx) => {
                  const isCurrent = idx === currentQuestionIndex;
                  const isAnswered = Boolean(transcriptsByQuestion[q.id]);
                  return (
                    <li
                      key={q.id}
                      aria-current={isCurrent ? 'step' : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] ${
                        isCurrent ? 'bg-indigo-50 font-semibold text-indigo-900' : 'text-slate-600'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                          isAnswered
                            ? 'bg-emerald-500 text-white'
                            : isCurrent
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {isAnswered ? <CheckCircle2 className="h-3.5 w-3.5" /> : idx + 1}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{q.category || `Question ${idx + 1}`}</span>
                      {q.questionType === 'coding' && <Code2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />}
                    </li>
                  );
                })}
              </ol>
              <p className="mt-4 border-t border-slate-100 pt-4 text-[12px] leading-relaxed text-slate-500">
                Questions stay hidden until you reach them, like a real interview.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* ───────── State 3: Completed ───────── */}
      {interviewState === 'completed' && evaluationResult && (
        <div className="space-y-6">
          <div className="card-maven grid items-center gap-6 p-6 sm:p-8 md:grid-cols-[auto_1fr]">
            <div className="flex justify-center">
              <ScoreRing value={evaluationResult.overallScore ?? 0} size={132} stroke={12} caption="Overall" />
            </div>

            <div className="space-y-5">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-indigo-600">
                    <Award className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">Session complete</h2>
                    <p className="text-[13px] text-slate-500">
                      {selectedRole} · <span className="capitalize">{selectedLevel}</span> · {questions.length} questions
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button onClick={handleDownloadSessionReport} className="btn-ghost-maven px-3.5 py-2 text-[13px]">
                    <Download className="h-4 w-4 text-indigo-600" /> Download
                  </button>
                  <button onClick={() => setIsModalOpen(true)} className="btn-primary-maven px-3.5 py-2 text-[13px]">
                    View full report
                  </button>
                  <button onClick={() => setInterviewState('setup')} className="btn-ghost-maven px-3.5 py-2 text-[13px]">
                    New session
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { label: 'Technical accuracy', value: evaluationResult.technicalAccuracyScore ?? 0, color: 'bg-indigo-500' },
                  { label: 'Completeness', value: evaluationResult.relevanceScore ?? 0, color: 'bg-cyan-500' },
                  { label: 'Communication', value: evaluationResult.communicationClarityScore ?? 0, color: 'bg-emerald-500' },
                ].map((m) => (
                  <div key={m.label} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                      <span>{m.label}</span>
                      <span className="font-mono text-sm font-semibold text-slate-900">{m.value}%</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                      <div className={`h-full rounded-full ${m.color}`} style={{ width: `${m.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {breakdown.map((item, idx) => (
              <article key={item.questionId} className="card-maven space-y-3.5 p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-600">
                      {idx + 1}
                    </span>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                        {item.category}
                      </span>
                      <p className="mt-0.5 text-sm font-bold leading-snug text-slate-900">{item.question}</p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                      item.compositeScore >= 80
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-amber-200 bg-amber-50 text-amber-700'
                    }`}
                  >
                    {item.compositeScore}%
                  </span>
                </div>
                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-[13px] leading-relaxed text-slate-700">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <span className="whitespace-pre-wrap">{item.transcript}</span>
                </div>
                {item.note && (
                  <p className="border-l-2 border-indigo-200 pl-3 text-[13px] leading-relaxed text-slate-600">{item.note}</p>
                )}
              </article>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default InterviewRoom;
