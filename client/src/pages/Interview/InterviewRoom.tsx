import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { useSpeech } from '../../hooks/useSpeech';
import ApiClient from '../../services/api';
import FeedbackModal, { EvaluationData } from '../../components/FeedbackModal';
import CodeEditor, { CODING_LANGUAGES } from '../../components/CodeEditor';
import {
  Mic,
  Square,
  Volume2,
  VolumeX,
  ArrowLeft,
  Loader2,
  Send,
  Briefcase,
  Play,
  AlertCircle,
  Radio,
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
  const navigate = useNavigate();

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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8 flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
      <FeedbackModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        evaluationData={evaluationResult}
      />

      <div className="max-w-4xl mx-auto w-full space-y-6">
        {/* Navigation Top Bar */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <button
            onClick={() => {
              cancelSpeech();
              navigate('/dashboard');
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-white border border-transparent hover:border-slate-200 transition-colors text-xs font-semibold shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>

          <div className="flex items-center gap-2">
            <span className="badge-maven-emerald text-xs font-bold uppercase px-3 py-1 rounded-full flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-emerald-600" /> Live Spoken Simulation
            </span>
          </div>
        </div>

        {/* State 1: Setup UI */}
        {interviewState === 'setup' && (
          <div className="py-12 px-6 sm:px-10 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-8 max-w-xl mx-auto text-center">
            <div className="space-y-2 text-center">
              <div className="p-3.5 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 w-fit mx-auto shadow-xs">
                <Briefcase className="w-6 h-6" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Configure Mock Interview
              </h2>
              <p className="text-slate-600 text-sm">
                Complete a full 10–15 question voice interview, then receive an accurate Tri-Factor evaluation.
              </p>
            </div>

            <div className="space-y-5 text-left">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Target Job Role
                </label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="input-maven w-full p-3.5 text-sm font-semibold shadow-xs"
                >
                  {JOB_ROLES.map((role, idx) => (
                    <option key={idx} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Seniority Level
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {EXPERIENCE_LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSelectedLevel(lvl)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold uppercase transition-all ${
                        selectedLevel === lvl
                          ? 'bg-indigo-600 text-white border border-indigo-600 shadow-sm'
                          : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Number of Questions
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {QUESTION_COUNTS.map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setQuestionCount(cnt)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold uppercase transition-all ${
                        questionCount === cnt
                          ? 'bg-indigo-600 text-white border border-indigo-600 shadow-sm'
                          : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {cnt} Questions
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Focus / Job Description <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Focus on distributed caching, React performance, or paste a target job description..."
                  className="input-maven w-full p-3 text-sm resize-none shadow-xs"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Resume <span className="text-slate-400 font-normal normal-case">(Optional — asks 4–5 resume-based questions)</span>
                </label>

                <div className="flex items-center gap-2">
                  <label className="flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-indigo-300 cursor-pointer transition-colors text-xs font-semibold text-slate-700">
                    <Upload className="w-4 h-4 text-indigo-600" />
                    <span>{resumeFile ? resumeFile.name : 'Upload Resume (PDF, TXT, MD)'}</span>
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
                      className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                      title="Remove resume file"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {!resumeFile && (
                  <textarea
                    rows={3}
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Or paste key resume highlights / project experience here..."
                    className="input-maven w-full p-3 text-xs resize-none shadow-xs"
                  />
                )}
              </div>
            </div>

            <button
              onClick={handleStartInterview}
              disabled={isInitializingSession}
              className="btn-primary-maven w-full py-3.5 text-xs font-bold uppercase tracking-wider"
            >
              {isInitializingSession ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>GENERATING {questionCount} QUESTIONS...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>START {questionCount}-QUESTION INTERVIEW</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* State 2: Active Multi-Question Room UI */}
        {interviewState === 'active' && currentQuestion && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="badge-maven-indigo text-xs font-bold uppercase px-3 py-1 rounded-full">
                    QUESTION {currentQuestionIndex + 1} OF {questions.length}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    CATEGORY: {currentQuestion.category}
                  </span>
                  <span className="text-xs font-semibold text-emerald-600">
                    ANSWERED: {answeredCount} / {questions.length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (isSpeaking) cancelSpeech();
                      else speak(currentQuestion.question || '', ttsRate);
                    }}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      isSpeaking
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200 animate-pulse'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {isSpeaking ? (
                      <VolumeX className="w-3.5 h-3.5 text-indigo-600" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    <span>{isSpeaking ? 'Stop Voice' : 'Replay'}</span>
                  </button>

                  {answeredCount > 0 && (
                    <button
                      onClick={handleCompleteSession}
                      disabled={isCompletingSession}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                    >
                      {isCompletingSession ? 'Evaluating...' : 'Finish & Evaluate'}
                    </button>
                  )}
                </div>
              </div>

              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Question Card */}
            <div className="p-8 sm:p-10 rounded-2xl bg-white border border-slate-200 shadow-sm text-center space-y-3">
              <div className="flex items-center justify-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600">
                  INTERVIEW PROMPT
                </span>
                {currentQuestion.questionType === 'coding' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-900 text-emerald-400 text-[10px] font-bold uppercase">
                    <Code2 className="w-3 h-3" /> Coding Challenge
                  </span>
                )}
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug tracking-tight">
                "{currentQuestion.question}"
              </h3>
            </div>

            {permissionError && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-3 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
                <span>{permissionError}</span>
              </div>
            )}

            {/* Voice / Text / Code Mode Switcher + Answer Station */}
            <div className="p-6 sm:p-10 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col items-center justify-center space-y-6 text-center">
              <div className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 border border-slate-200 gap-1">
                <button
                  type="button"
                  onClick={() => setAnswerMode('voice')}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    answerMode === 'voice'
                      ? 'bg-white text-indigo-600 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Voice Answer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAnswerMode('text')}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    answerMode === 'text'
                      ? 'bg-white text-indigo-600 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Keyboard className="w-3.5 h-3.5" />
                  <span>Type Answer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAnswerMode('code')}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    answerMode === 'code'
                      ? 'bg-slate-900 text-emerald-400 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Code Editor</span>
                </button>
              </div>

              {answerMode === 'voice' ? (
                <>
                  <div className="relative flex items-center justify-center">
                    {isRecording && (
                      <div className="absolute w-44 h-44 rounded-full bg-rose-200 animate-ping opacity-60" />
                    )}
                    <button
                      onClick={handleToggleRecording}
                      disabled={isCompletingSession}
                      className={`relative w-32 h-32 rounded-full flex flex-col items-center justify-center transition-all cursor-pointer shadow-lg ${
                        isRecording
                          ? 'bg-rose-600 text-white scale-105 ring-8 ring-rose-100'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:scale-105 ring-8 ring-indigo-50'
                      }`}
                    >
                      {isRecording ? <Square className="w-8 h-8 fill-current" /> : <Mic className="w-8 h-8" />}
                      <span className="text-[11px] font-bold uppercase tracking-wider mt-2">
                        {isRecording ? 'STOP' : 'SPEAK'}
                      </span>
                    </button>
                  </div>

                  <div className="space-y-1">
                    {isRecording ? (
                      <div className="flex items-center justify-center gap-2 text-rose-600 font-mono font-bold text-sm">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse" />
                        <span>RECORDING: {formatTimer(recordingTime)}</span>
                      </div>
                    ) : audioUrl ? (
                      <div className="text-xs font-semibold text-emerald-600 uppercase flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Audio captured ({formatTimer(recordingTime)}) — Ready to save
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500 font-medium">
                        Record your answer to this question, then save to advance. Full evaluation runs after all {questions.length} questions.
                      </span>
                    )}
                  </div>

                  {audioUrl && !isRecording && (
                    <div className="w-full max-w-md p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                      <audio src={audioUrl} controls className="w-full h-10 rounded-lg" />

                      <button
                        onClick={handleSaveAudioAnswer}
                        disabled={isSubmittingAudio || isCompletingSession}
                        className="btn-primary-maven w-full py-3 text-xs font-bold uppercase tracking-wider"
                      >
                        {isSubmittingAudio || isCompletingSession ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>
                              {isCompletingSession
                                ? 'EVALUATING ALL ANSWERS...'
                                : 'TRANSCRIBING & SAVING...'}
                            </span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            <span>
                              {isLastQuestion
                                ? 'SUBMIT FINAL ANSWER & EVALUATE'
                                : 'SAVE ANSWER & NEXT QUESTION'}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </>
              ) : answerMode === 'text' ? (
                <form onSubmit={handleSaveTextAnswer} className="w-full max-w-2xl space-y-4 text-left">
                  <textarea
                    rows={6}
                    value={textAnswer}
                    onChange={(e) => setTextAnswer(e.target.value)}
                    placeholder="Type or paste your technical explanation or architecture notes here..."
                    className="input-maven w-full p-4 text-sm font-sans resize-y shadow-xs"
                  />
                  <button
                    type="submit"
                    disabled={!textAnswer.trim() || isSubmittingAudio || isCompletingSession}
                    className="btn-primary-maven w-full py-3 text-xs font-bold uppercase tracking-wider"
                  >
                    {isSubmittingAudio || isCompletingSession ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{isCompletingSession ? 'EVALUATING ALL ANSWERS...' : 'SAVING...'}</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>
                          {isLastQuestion
                            ? 'SUBMIT FINAL ANSWER & EVALUATE'
                            : 'SAVE ANSWER & NEXT QUESTION'}
                        </span>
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
                    className="btn-primary-maven w-full py-3 text-xs font-bold uppercase tracking-wider"
                  >
                    {isSubmittingAudio || isCompletingSession ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{isCompletingSession ? 'EVALUATING ALL ANSWERS...' : 'SAVING CODE...'}</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>
                          {isLastQuestion
                            ? 'SUBMIT FINAL CODE & EVALUATE'
                            : 'SAVE CODE & NEXT QUESTION'}
                        </span>
                      </>
                    )}
                  </button>
                </form>
              )}

              {!isRecording && !audioUrl && (
                <button
                  onClick={handleSkipQuestion}
                  disabled={isCompletingSession}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-700 flex items-center gap-1.5 transition-colors"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  <span>{isLastQuestion ? 'Skip & Evaluate Session' : 'Skip Question'}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* State 3: Completed Session Breakdown */}
        {interviewState === 'completed' && evaluationResult && (
          <div className="space-y-6">
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Session Complete — Overall Score: {evaluationResult.overallScore}%
                  </h2>
                  <p className="text-xs text-slate-500">
                    Technical: {evaluationResult.technicalAccuracyScore}% &bull; Completeness:{' '}
                    {evaluationResult.relevanceScore}% &bull; Communication:{' '}
                    {evaluationResult.communicationClarityScore}%
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleDownloadSessionReport}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Report</span>
                </button>
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="btn-primary-maven px-4 py-2 text-xs font-bold uppercase"
                >
                  View Full Report
                </button>
                <button
                  onClick={() => setInterviewState('setup')}
                  className="btn-ghost-maven px-4 py-2 text-xs font-semibold"
                >
                  New Session
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {breakdown.map((item, idx) => (
                <div
                  key={item.questionId}
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase text-indigo-600">
                      Q{idx + 1} &bull; {item.category}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        item.compositeScore >= 80
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {item.compositeScore}%
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">{item.question}</p>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start gap-2">
                    <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{item.transcript}</span>
                  </div>
                  {item.note && <p className="text-xs text-slate-500">{item.note}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto w-full pt-12 pb-4 text-xs text-slate-500 flex items-center justify-between border-t border-slate-200 mt-12">
        <span>PREPMIND AUDIO INSTRUMENT &copy; 2026</span>
        <span>STREAM STATUS: ONLINE &amp; CALIBRATED</span>
      </footer>
    </div>
  );
};

export default InterviewRoom;
