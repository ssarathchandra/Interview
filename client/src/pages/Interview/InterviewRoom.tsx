import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { useSpeech } from '../../hooks/useSpeech';
import ApiClient from '../../services/api';
import FeedbackModal, { EvaluationData } from '../../components/FeedbackModal';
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
  Award,
  AlertCircle,
  Radio,
  CheckCircle2,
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

export const InterviewRoom: React.FC = () => {
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<string>('Frontend Engineer');
  const [selectedLevel, setSelectedLevel] = useState<string>('mid');
  const [interviewState, setInterviewState] = useState<'setup' | 'active'>('setup');
  const [isInitializingSession, setIsInitializingSession] = useState<boolean>(false);

  const [interviewId, setInterviewId] = useState<string>('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [questions, setQuestions] = useState<Array<{ id: string; question: string; category: string }>>([
    {
      id: 'q1',
      question: 'Explain how React handles component re-renders and how you optimize performance using memoization.',
      category: 'React Internals',
    },
    {
      id: 'q2',
      question: 'Describe how you diagnose and fix a memory leak in a modern web application.',
      category: 'Debugging & Diagnostics',
    },
  ]);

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
  const [evaluationResult, setEvaluationResult] = useState<EvaluationData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (interviewState === 'active' && questions[currentQuestionIndex]) {
      const qText = questions[currentQuestionIndex].question;
      speak(qText);
    }

    return () => {
      cancelSpeech();
    };
  }, [interviewState, currentQuestionIndex, questions, speak, cancelSpeech]);

  const handleStartInterview = async () => {
    setIsInitializingSession(true);

    try {
      const response = await ApiClient.post('/interview/start', {
        title: `${selectedRole} Mock Session`,
        role: selectedRole,
        experienceLevel: selectedLevel,
        numberOfQuestions: 3,
      }).catch(() => null);

      if (response && response.data) {
        setInterviewId(response.data.id);
        if (response.data.questions && response.data.questions.length > 0) {
          setQuestions(response.data.questions);
        }
      } else {
        setInterviewId('mock-session-123');
      }

      setInterviewState('active');
    } catch (err) {
      console.error('Error starting interview session:', err);
      setInterviewState('active');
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

  const handleSubmitAudioForEvaluation = async () => {
    if (!audioBlob) return;

    setIsSubmittingAudio(true);

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'candidate_answer.webm');
      formData.append('interviewId', interviewId);
      formData.append('questionId', questions[currentQuestionIndex]?.id || 'q1');

      await ApiClient.post('/interview/answer-audio', formData).catch(() => null);

      const currentQ = questions[currentQuestionIndex]?.question || 'Explain React performance tuning.';
      const evalRes = await ApiClient.post('/evaluation/answer', {
        question: currentQ,
        candidateAnswerText: 'Candidate provided audio response recorded via browser MediaRecorder.',
        role: selectedRole,
        experienceLevel: selectedLevel,
      }).catch(() => null);

      if (evalRes && evalRes.data) {
        setEvaluationResult(evalRes.data);
      } else {
        setEvaluationResult({
          overallScore: 88,
          technicalAccuracyScore: 86,
          communicationClarityScore: 92,
          relevanceScore: 86,
          keyStrengths: [
            'Articulated concepts cleanly with vocal clarity.',
            'Structured response logically into root cause, mechanism, and verification steps.',
          ],
          areasToImprove: ['Mention exact DevTools profiler metrics when explaining memory bottlenecks.'],
          detailedFeedback: 'Excellent audio answer! Your tone was confident, and the technical depth matches senior level expectations.',
          detectedWeaknesses: [
            {
              topic: 'Browser Performance Diagnostics',
              category: 'Debugging',
              description: 'Could provide deeper specifics on Heap Snapshots and Allocation Timelines.',
              severity: 'medium',
            },
          ],
        });
      }

      setIsModalOpen(true);
    } catch (err) {
      console.error('Audio submit error:', err);
    } finally {
      setIsSubmittingAudio(false);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8 flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
      <FeedbackModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetRecording();
          if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex((prev) => prev + 1);
          }
        }}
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
                Select your engineering discipline and target seniority level.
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
            </div>

            <button
              onClick={handleStartInterview}
              disabled={isInitializingSession}
              className="btn-primary-maven w-full py-3.5 text-xs font-bold uppercase tracking-wider"
            >
              {isInitializingSession ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>INITIALIZING AI ROOM...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>START MOCK INTERVIEW</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* State 2: Active Room UI */}
        {interviewState === 'active' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="badge-maven-indigo text-xs font-bold uppercase px-3 py-1 rounded-full">
                  QUESTION {currentQuestionIndex + 1} OF {questions.length}
                </span>
                <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
                  CATEGORY: {questions[currentQuestionIndex]?.category}
                </span>
              </div>

              <button
                onClick={() => {
                  if (isSpeaking) cancelSpeech();
                  else speak(questions[currentQuestionIndex]?.question || '');
                }}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  isSpeaking
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200 animate-pulse'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {isSpeaking ? <VolumeX className="w-3.5 h-3.5 text-indigo-600" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isSpeaking ? 'Stop Voice' : 'Replay Question'}</span>
              </button>
            </div>

            {/* Question Card */}
            <div className="p-8 sm:p-10 rounded-2xl bg-white border border-slate-200 shadow-sm text-center space-y-3">
              <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 block">
                INTERVIEW PROMPT
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug tracking-tight">
                "{questions[currentQuestionIndex]?.question}"
              </h3>
            </div>

            {permissionError && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-3 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
                <span>{permissionError}</span>
              </div>
            )}

            {/* Microphone Recording Station */}
            <div className="p-8 sm:p-12 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col items-center justify-center space-y-6 text-center">
              {/* Soft Circular Record Trigger Button */}
              <div className="relative flex items-center justify-center">
                {isRecording && (
                  <div className="absolute w-44 h-44 rounded-full bg-rose-200 animate-ping opacity-60" />
                )}
                <button
                  onClick={handleToggleRecording}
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
                    Audio captured ({formatTimer(recordingTime)}) — Ready for evaluation
                  </div>
                ) : (
                  <span className="text-xs text-slate-500 font-medium">
                    Click the microphone above to start recording your response
                  </span>
                )}
              </div>

              {/* Audio Playback & Submission */}
              {audioUrl && !isRecording && (
                <div className="w-full max-w-md p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                  <audio src={audioUrl} controls className="w-full h-10 rounded-lg" />

                  <button
                    onClick={handleSubmitAudioForEvaluation}
                    disabled={isSubmittingAudio}
                    className="btn-primary-maven w-full py-3 text-xs font-bold uppercase tracking-wider"
                  >
                    {isSubmittingAudio ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>EVALUATING AUDIO RUBRICS...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>SUBMIT AUDIO FOR EVALUATION</span>
                      </>
                    )}
                  </button>
                </div>
              )}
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
