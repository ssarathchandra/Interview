import React, { useState, useEffect } from 'react';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { useSpeech } from '../../hooks/useSpeech';
import ApiClient from '../../services/api';
import AppShell from '../../components/AppShell';
import FeedbackModal, { EvaluationData } from '../../components/FeedbackModal';
import CodeEditor, { CODING_LANGUAGES } from '../../components/CodeEditor';
import {
  Mic,
  Square,
  Volume2,
  VolumeX,
  Loader2,
  Send,
  Play,
  AlertCircle,
  CheckCircle2,
  FileText,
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
      if (description.trim()) formData.append('description', description.trim());
      if (resumeText.trim()) formData.append('resumeText', resumeText.trim());
      if (resumeFile) formData.append('resume', resumeFile);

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
      const starter = CODING_LANGUAGES.find((l) => l.id === codeLanguage)?.starter || '';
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
      `# SkillForge AI — Interview Diagnostic Report`,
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
    a.download = `skillforge-interview-${interviewId.slice(0, 8) || 'report'}.md`;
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
    <AppShell
      title="Mock Interview"
      subtitle={
        interviewState === 'active'
          ? `${selectedRole} · Question ${currentQuestionIndex + 1} of ${questions.length}`
          : 'Voice, text, and live coding session'
      }
      actions={
        interviewState === 'active' && answeredCount > 0 ? (
          <button
            onClick={handleCompleteSession}
            disabled={isCompletingSession}
            className="btn-primary-maven text-xs"
          >
            {isCompletingSession ? 'Evaluating...' : 'Finish & evaluate'}
          </button>
        ) : undefined
      }
    >
      <FeedbackModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        evaluationData={evaluationResult}
      />

      {/* Setup UI */}
      {interviewState === 'setup' && (
        <div className="max-w-xl mx-auto bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900">Configure interview</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              10–15 questions including at least 2 coding challenges. Evaluated at the end.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">Role</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="input-maven w-full p-2.5 text-sm"
              >
                {JOB_ROLES.map((role, idx) => (
                  <option key={idx} value={role}>
                    {role}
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
                      onClick={() => setSelectedLevel(lvl)}
                      className={`py-2 rounded-lg text-xs font-medium capitalize border transition-colors ${
                        selectedLevel === lvl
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
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">Questions</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {QUESTION_COUNTS.map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setQuestionCount(cnt)}
                      className={`py-2 rounded-lg text-xs font-medium border transition-colors tabular-nums ${
                        questionCount === cnt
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

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Job or focus description <span className="text-zinc-400">(optional)</span>
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Distributed caching, React state performance, or paste a job description..."
                className="input-maven w-full p-2.5 text-sm resize-none"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-zinc-700">
                Resume <span className="text-zinc-400">(optional — adds 4–5 resume questions)</span>
              </label>

              <div className="flex items-center gap-2">
                <label className="flex-1 flex items-center justify-center gap-2 p-2.5 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 hover:bg-zinc-100 cursor-pointer transition-colors text-xs font-medium text-zinc-700">
                  <Upload className="w-3.5 h-3.5 text-zinc-500" />
                  <span>{resumeFile ? resumeFile.name : 'Upload PDF, TXT, or MD'}</span>
                  <input
                    type="file"
                    accept=".pdf,.txt,.md"
                    className="hidden"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  />
                </label>
                {resumeFile && (
                  <button
                    type="button"
                    onClick={() => setResumeFile(null)}
                    className="p-2 rounded-lg border border-zinc-200 text-zinc-500 hover:text-rose-600"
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
                  placeholder="Or paste resume text / project highlights..."
                  className="input-maven w-full p-2.5 text-xs resize-none"
                />
              )}
            </div>
          </div>

          <button
            onClick={handleStartInterview}
            disabled={isInitializingSession}
            className="btn-primary-maven w-full py-2.5"
          >
            {isInitializingSession ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating {questionCount} questions...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Start interview</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Active Split-Pane CoderPad Workspace */}
      {interviewState === 'active' && currentQuestion && (
        <div className="space-y-4">
          <div className="w-full bg-zinc-200 rounded-full h-1 overflow-hidden">
            <div
              className="bg-zinc-900 h-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Pane (5 Cols): Prompt & Controls */}
            <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                <span className="font-medium text-zinc-900 tabular-nums">
                  Question {currentQuestionIndex + 1} / {questions.length}
                </span>
                <span>Answered: {answeredCount}</span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-zinc-100 text-zinc-700">
                  {currentQuestion.category}
                </span>
                {currentQuestion.questionType === 'coding' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-zinc-900 text-emerald-400 text-[11px] font-medium">
                    <Code2 className="w-3 h-3" /> Coding
                  </span>
                )}
              </div>

              <h2 className="text-lg sm:text-xl font-semibold text-zinc-900 leading-snug">
                {currentQuestion.question}
              </h2>

              <div className="pt-4 border-t border-zinc-200 flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    if (isSpeaking) cancelSpeech();
                    else speak(currentQuestion.question || '', ttsRate);
                  }}
                  className="btn-ghost-maven text-xs py-1.5 px-3"
                >
                  {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isSpeaking ? 'Stop audio' : 'Read aloud'}</span>
                </button>

                <button
                  onClick={handleSkipQuestion}
                  disabled={isCompletingSession}
                  className="text-xs font-medium text-zinc-500 hover:text-zinc-900 flex items-center gap-1"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  <span>{isLastQuestion ? 'Skip & finish' : 'Skip'}</span>
                </button>
              </div>

              {permissionError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{permissionError}</span>
                </div>
              )}
            </div>

            {/* Right Pane (7 Cols): Voice / Text / Code Editor */}
            <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-3 border-b border-zinc-200 pb-4">
                <div className="inline-flex p-1 rounded-lg bg-zinc-100 gap-1">
                  <button
                    type="button"
                    onClick={() => setAnswerMode('voice')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                      answerMode === 'voice'
                        ? 'bg-white text-zinc-900 shadow-2xs'
                        : 'text-zinc-500 hover:text-zinc-800'
                    }`}
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>Voice</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnswerMode('text')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                      answerMode === 'text'
                        ? 'bg-white text-zinc-900 shadow-2xs'
                        : 'text-zinc-500 hover:text-zinc-800'
                    }`}
                  >
                    <Keyboard className="w-3.5 h-3.5" />
                    <span>Text</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnswerMode('code')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                      answerMode === 'code'
                        ? 'bg-zinc-900 text-white shadow-2xs'
                        : 'text-zinc-500 hover:text-zinc-800'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Code</span>
                  </button>
                </div>
              </div>

              {answerMode === 'voice' ? (
                <div className="py-8 flex flex-col items-center justify-center space-y-5 text-center">
                  <button
                    onClick={handleToggleRecording}
                    disabled={isCompletingSession}
                    className={`w-24 h-24 rounded-full flex flex-col items-center justify-center transition-all cursor-pointer border ${
                      isRecording
                        ? 'bg-rose-600 text-white border-rose-700 ring-4 ring-rose-100'
                        : 'bg-zinc-900 hover:bg-zinc-800 text-white border-zinc-900'
                    }`}
                  >
                    {isRecording ? (
                      <Square className="w-6 h-6 fill-current" />
                    ) : (
                      <Mic className="w-6 h-6" />
                    )}
                    <span className="text-[11px] font-medium mt-1.5">
                      {isRecording ? 'Stop' : 'Record'}
                    </span>
                  </button>

                  {isRecording ? (
                    <div className="flex items-center gap-2 text-rose-600 font-mono text-xs font-medium">
                      <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
                      <span>{formatTimer(recordingTime)}</span>
                    </div>
                  ) : audioUrl ? (
                    <div className="w-full max-w-md space-y-3">
                      <div className="text-xs font-medium text-emerald-700 flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Recorded ({formatTimer(recordingTime)})</span>
                      </div>
                      <audio src={audioUrl} controls className="w-full h-9" />
                      <button
                        onClick={handleSaveAudioAnswer}
                        disabled={isSubmittingAudio || isCompletingSession}
                        className="btn-primary-maven w-full py-2.5"
                      >
                        {isSubmittingAudio || isCompletingSession ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>
                              {isCompletingSession ? 'Evaluating session...' : 'Saving...'}
                            </span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            <span>{isLastQuestion ? 'Submit & evaluate' : 'Save & next'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-500">
                      Click Record to answer by voice, or switch to Text / Code above.
                    </p>
                  )}
                </div>
              ) : answerMode === 'text' ? (
                <form onSubmit={handleSaveTextAnswer} className="space-y-4">
                  <textarea
                    rows={10}
                    value={textAnswer}
                    onChange={(e) => setTextAnswer(e.target.value)}
                    placeholder="Write your technical answer..."
                    className="input-maven w-full p-3.5 text-sm resize-y"
                  />
                  <button
                    type="submit"
                    disabled={!textAnswer.trim() || isSubmittingAudio || isCompletingSession}
                    className="btn-primary-maven w-full py-2.5"
                  >
                    {isSubmittingAudio || isCompletingSession ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{isCompletingSession ? 'Evaluating...' : 'Saving...'}</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>{isLastQuestion ? 'Submit & evaluate' : 'Save & next'}</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSaveCodeAnswer} className="space-y-4">
                  <CodeEditor
                    language={codeLanguage}
                    onLanguageChange={setCodeLanguage}
                    code={codeAnswer}
                    onChange={setCodeAnswer}
                  />
                  <button
                    type="submit"
                    disabled={!codeAnswer.trim() || isSubmittingAudio || isCompletingSession}
                    className="btn-primary-maven w-full py-2.5"
                  >
                    {isSubmittingAudio || isCompletingSession ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{isCompletingSession ? 'Evaluating...' : 'Saving code...'}</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>{isLastQuestion ? 'Submit code & evaluate' : 'Save code & next'}</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Completed Session */}
      {interviewState === 'completed' && evaluationResult && (
        <div className="space-y-6">
          <div className="p-6 rounded-xl bg-white border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-zinc-900">
                Session complete · {evaluationResult.overallScore}%
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                Technical {evaluationResult.technicalAccuracyScore}% · Completeness{' '}
                {evaluationResult.relevanceScore}% · Communication{' '}
                {evaluationResult.communicationClarityScore}%
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={handleDownloadSessionReport} className="btn-ghost-maven text-xs">
                <Download className="w-3.5 h-3.5" /> Download .md
              </button>
              <button onClick={() => setIsModalOpen(true)} className="btn-primary-maven text-xs">
                Full report
              </button>
              <button onClick={() => setInterviewState('setup')} className="btn-ghost-maven text-xs">
                New session
              </button>
            </div>
          </div>

          <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-xl bg-white overflow-hidden">
            {breakdown.map((item, idx) => (
              <div key={item.questionId} className="p-5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-zinc-500">
                    Q{idx + 1} · {item.category}
                  </span>
                  <span
                    className={`font-semibold tabular-nums ${
                      item.compositeScore >= 80 ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {item.compositeScore}%
                  </span>
                </div>
                <p className="text-sm font-medium text-zinc-900">{item.question}</p>
                <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200 text-xs text-zinc-700 flex items-start gap-2 whitespace-pre-wrap">
                  <FileText className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                  <span>{item.transcript}</span>
                </div>
                {item.note && <p className="text-xs text-zinc-500">{item.note}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default InterviewRoom;
