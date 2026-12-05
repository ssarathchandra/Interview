import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ApiClient from '../../services/api';
import FeedbackModal, { EvaluationData } from '../../components/FeedbackModal';
import {
  Search,
  BookOpen,
  PlayCircle,
  Loader2,
  ArrowLeft,
  Sparkles,
  ChevronRight,
  Layers,
  CheckCircle2,
  ClipboardCheck,
  Award,
  RotateCcw,
  Lock,
  Unlock,
  Mic,
  Trophy,
} from 'lucide-react';

interface SyllabusTopic {
  title: string;
  category?: string;
  description: string;
  keyConcepts?: string[];
  recommendedPracticeQuestions?: string[];
}

interface VideoItem {
  videoId: string;
  title: string;
  description?: string;
  channelTitle?: string;
}

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  concept: string;
}

interface QuizResult {
  topic: string;
  score: number;
  passed: boolean;
  correctCount: number;
  totalQuestions: number;
  resolvedWeaknesses: number;
  breakdown: Array<{
    questionId: string;
    concept: string;
    selectedOptionIndex: number;
    correctOptionIndex: number;
    isCorrect: boolean;
    explanation: string;
  }>;
}

type LearningStage = 'WATCHING' | 'TESTING' | 'FEEDBACK' | 'MASTER_QUIZ' | 'MASTER_RESULT';

export const ELearningView: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTopicQuery = searchParams.get('topic') || '';
  const weaknessIdParam = searchParams.get('weaknessId');

  const [topicInput, setTopicInput] = useState<string>(initialTopicQuery);
  const [activeTopic, setActiveTopic] = useState<string>('');
  const [viewState, setViewState] = useState<'input' | 'learning'>('input');
  const [learningStage, setLearningStage] = useState<LearningStage>('WATCHING');
  const [isGeneratingSyllabus, setIsGeneratingSyllabus] = useState<boolean>(false);

  const [syllabusList, setSyllabusList] = useState<SyllabusTopic[]>([]);
  const [videoList, setVideoList] = useState<VideoItem[]>([]);
  const [activeSyllabusIndex, setActiveSyllabusIndex] = useState<number>(0);
  const [unlockedUpToIndex, setUnlockedUpToIndex] = useState<number>(0);
  const [completedModules, setCompletedModules] = useState<number[]>([]);
  const [videoCached, setVideoCached] = useState<boolean>(false);

  // Per-video & Master Quiz state
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [isLoadingQuiz, setIsLoadingQuiz] = useState<boolean>(false);
  const [isSubmittingQuiz, setIsSubmittingQuiz] = useState<boolean>(false);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [masterQuizResult, setMasterQuizResult] = useState<QuizResult | null>(null);

  const [evaluationResult] = useState<EvaluationData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const loadTopicModule = useCallback(async (topicValue: string) => {
    const cleanTopic = topicValue.trim();
    if (!cleanTopic) return;

    setIsGeneratingSyllabus(true);
    setActiveTopic(cleanTopic);
    setLearningStage('WATCHING');
    setQuizResult(null);
    setMasterQuizResult(null);
    setSelectedAnswers({});
    setActiveSyllabusIndex(0);
    setUnlockedUpToIndex(0);
    setCompletedModules([]);

    try {
      const [syllabusRes, videoRes, progressRes] = await Promise.all([
        ApiClient.post('/elearning/syllabus', {
          role: 'Software Engineer',
          targetLevel: 'mid',
          weaknesses: [cleanTopic],
        }).catch(() => null),
        ApiClient.get(
          `/content/videos?q=${encodeURIComponent(cleanTopic)}&count=8`
        ).catch(() => null),
        ApiClient.get(
          `/elearning/progress?topic=${encodeURIComponent(cleanTopic)}`
        ).catch(() => null),
      ]);

      if (syllabusRes?.data && Array.isArray(syllabusRes.data)) {
        setSyllabusList(syllabusRes.data);
      }
      if (videoRes?.data && Array.isArray(videoRes.data)) {
        setVideoList(videoRes.data);
        setVideoCached(Boolean(videoRes.cached));
      }
      if (progressRes?.data) {
        const savedUnlocked = Number(progressRes.data.unlockedUpToIndex || 0);
        const savedCompleted = Array.isArray(progressRes.data.completedModules)
          ? progressRes.data.completedModules
          : [];
        setUnlockedUpToIndex(savedUnlocked);
        setCompletedModules(savedCompleted);
        setActiveSyllabusIndex(savedUnlocked);
      }

      setViewState('learning');
    } catch (err) {
      console.error('Error generating syllabus:', err);
      setViewState('learning');
    } finally {
      setIsGeneratingSyllabus(false);
    }
  }, []);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await loadTopicModule(topicInput);
  };

  useEffect(() => {
    if (initialTopicQuery) {
      setTopicInput(initialTopicQuery);
      loadTopicModule(initialTopicQuery);
    }
  }, [initialTopicQuery, loadTopicModule]);

  const activeModule = syllabusList[activeSyllabusIndex];
  const activeVideo = videoList[activeSyllabusIndex] || videoList[0];
  const activeVideoEmbedUrl = activeVideo
    ? `https://www.youtube.com/embed/${activeVideo.videoId}`
    : 'https://www.youtube.com/embed/LDB4uaJ87e0';

  const allVideosCompleted =
    syllabusList.length > 0 && completedModules.length >= syllabusList.length;

  const handleStartModuleQuiz = async () => {
    setIsLoadingQuiz(true);
    try {
      const moduleTopic = activeModule?.title || activeTopic;
      const res = await ApiClient.get(
        `/elearning/quiz?topic=${encodeURIComponent(moduleTopic)}&count=4`
      );
      if (res?.data?.questions) {
        setQuizQuestions(res.data.questions);
        setSelectedAnswers({});
        setQuizResult(null);
        setLearningStage('TESTING');
      }
    } catch (err) {
      console.error('Failed to fetch module quiz:', err);
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  const handleSubmitModuleQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (quizQuestions.length === 0) return;

    setIsSubmittingQuiz(true);
    try {
      const answers = quizQuestions.map((q) => ({
        questionId: q.id,
        selectedOptionIndex: selectedAnswers[q.id] ?? -1,
      }));

      const res = await ApiClient.post('/elearning/quiz/submit', {
        topic: activeModule?.title || activeTopic,
        answers,
        questions: quizQuestions,
      });

      if (res?.data) {
        setQuizResult(res.data);
        if (res.data.passed) {
          const nextCompleted = completedModules.includes(activeSyllabusIndex)
            ? completedModules
            : [...completedModules, activeSyllabusIndex];
          const nextUnlocked = Math.max(
            unlockedUpToIndex,
            Math.min(syllabusList.length - 1, activeSyllabusIndex + 1)
          );
          setCompletedModules(nextCompleted);
          setUnlockedUpToIndex(nextUnlocked);
          ApiClient.put('/elearning/progress', {
            topic: activeTopic,
            unlockedUpToIndex: nextUnlocked,
            completedModules: nextCompleted,
          }).catch(() => {});
        }
        setLearningStage('FEEDBACK');
      }
    } catch (err) {
      console.error('Failed to submit module quiz:', err);
    } finally {
      setIsSubmittingQuiz(false);
    }
  };

  const handleStartMasterQuiz = async () => {
    if (!allVideosCompleted) return;
    setIsLoadingQuiz(true);
    try {
      const res = await ApiClient.get(
        `/elearning/quiz?topic=${encodeURIComponent(activeTopic)}&count=20`
      );
      if (res?.data?.questions) {
        setQuizQuestions(res.data.questions);
        setSelectedAnswers({});
        setMasterQuizResult(null);
        setLearningStage('MASTER_QUIZ');
      }
    } catch (err) {
      console.error('Failed to load 20-question Master Quiz:', err);
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  const handleSubmitMasterQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (quizQuestions.length === 0) return;

    setIsSubmittingQuiz(true);
    try {
      const answers = quizQuestions.map((q) => ({
        questionId: q.id,
        selectedOptionIndex: selectedAnswers[q.id] ?? -1,
      }));

      const res = await ApiClient.post('/elearning/quiz/submit', {
        topic: activeTopic,
        answers,
        questions: quizQuestions,
        weaknessId: weaknessIdParam ? Number(weaknessIdParam) : undefined,
      });

      if (res?.data) {
        setMasterQuizResult(res.data);
        ApiClient.put('/elearning/progress', {
          topic: activeTopic,
          unlockedUpToIndex,
          completedModules,
          masterQuizScore: res.data.score,
          masterQuizPassed: res.data.passed,
        }).catch(() => {});
        setLearningStage('MASTER_RESULT');
      }
    } catch (err) {
      console.error('Failed to submit Master Quiz:', err);
    } finally {
      setIsSubmittingQuiz(false);
    }
  };

  const handleGoToNextModule = () => {
    const nextIdx = activeSyllabusIndex + 1;
    if (nextIdx < syllabusList.length) {
      setActiveSyllabusIndex(nextIdx);
      setLearningStage('WATCHING');
      setQuizResult(null);
    } else if (allVideosCompleted) {
      handleStartMasterQuiz();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8 flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
      <FeedbackModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        evaluationData={evaluationResult}
      />

      <div className="max-w-7xl mx-auto w-full space-y-6">
        {/* Navigation Top Bar */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-white border border-transparent hover:border-slate-200 transition-colors text-xs font-semibold shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>

          <div className="flex items-center gap-2">
            {viewState === 'learning' && (
              <span className="text-xs font-bold text-slate-600 bg-white border border-slate-200 px-3 py-1 rounded-full">
                Progress: {completedModules.length} / {syllabusList.length} Videos
              </span>
            )}
            <span className="badge-maven-indigo text-xs font-bold uppercase px-3 py-1 rounded-full flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> Adaptive E-Learning Engine
            </span>
          </div>
        </div>

        {/* State 1: Search Input */}
        {viewState === 'input' && (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center max-w-2xl mx-auto space-y-8">
            <div className="p-4 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-sm">
              <Sparkles className="w-8 h-8" />
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
                What concept do you want to <span className="gradient-text-maven">master today?</span>
              </h2>
              <p className="text-slate-600 text-sm md:text-base leading-relaxed max-w-lg mx-auto">
                Unlock an 8-video progressive curriculum with gated quizzes after every video, followed by a 20-question Master Quiz before entering the Interview Room.
              </p>
            </div>

            <form onSubmit={handleSearchSubmit} className="w-full relative group">
              <div className="relative flex flex-col sm:flex-row items-stretch gap-2">
                <div className="relative flex-1 flex items-center">
                  <Search className="absolute left-4 w-5 h-5 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                  <input
                    type="text"
                    value={topicInput}
                    onChange={(e) => setTopicInput(e.target.value)}
                    placeholder="e.g. Distributed Consensus, React Fiber Architecture, PostgreSQL Indexing..."
                    className="input-maven w-full pl-11 pr-4 py-3.5 text-sm shadow-xs"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isGeneratingSyllabus || !topicInput.trim()}
                  className="btn-primary-maven py-3.5 px-6 text-xs font-bold uppercase tracking-wider whitespace-nowrap"
                >
                  {isGeneratingSyllabus ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Curating 8 Videos...</span>
                    </>
                  ) : (
                    <>
                      <span>Start Learning</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <span className="text-xs font-medium text-slate-500">Popular Tracks:</span>
              {[
                'Distributed Consensus (Raft/Paxos)',
                'React Fiber & Reconciliation',
                'PostgreSQL Query Optimization',
                'Event-Driven Microservices',
              ].map((tag, idx) => (
                <button
                  key={idx}
                  onClick={() => setTopicInput(tag)}
                  className="text-xs px-3 py-1 rounded-full bg-white text-slate-700 hover:text-indigo-600 hover:border-indigo-200 border border-slate-200 shadow-xs transition-colors font-medium"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* State 2: 2-Column Sequential Learning & Master Quiz Layout */}
        {viewState === 'learning' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                    Active 8-Part Curriculum
                  </span>
                  {videoCached && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      L1 Cache Hit
                    </span>
                  )}
                </div>
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight capitalize">
                  {activeTopic}
                </h3>
              </div>
              <button
                onClick={() => setViewState('input')}
                className="btn-ghost-maven text-xs font-semibold"
              >
                Change Topic
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Stage-driven Player / Module Test / Master Quiz (8 Cols) */}
              <div className="lg:col-span-8 space-y-6">
                {learningStage === 'WATCHING' && (
                  <>
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                          VIDEO {activeSyllabusIndex + 1} OF {syllabusList.length}
                        </span>
                        <h4 className="text-base font-bold text-slate-900">
                          {activeModule?.title || activeVideo?.title}
                        </h4>
                      </div>
                      {completedModules.includes(activeSyllabusIndex) ? (
                        <span className="badge-maven-emerald text-[10px] font-bold uppercase px-2.5 py-1 rounded-full flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                        </span>
                      ) : (
                        <span className="badge-maven-indigo text-[10px] font-bold uppercase px-2.5 py-1 rounded-full flex items-center gap-1">
                          <Unlock className="w-3.5 h-3.5" /> Unlocked
                        </span>
                      )}
                    </div>

                    <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-slate-200 shadow-md">
                      <iframe
                        src={activeVideoEmbedUrl}
                        title={activeVideo?.title || 'Curriculum Lecture Player'}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>

                    <div className="p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          Complete Video {activeSyllabusIndex + 1} Test (&ge; 80%) to Unlock Next Video
                        </h4>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Pass this module check to unlock Video {Math.min(syllabusList.length, activeSyllabusIndex + 2)} and progress toward the 20-question Master Quiz.
                        </p>
                      </div>
                      <button
                        onClick={handleStartModuleQuiz}
                        disabled={isLoadingQuiz}
                        className="btn-primary-maven py-2.5 px-5 text-xs font-bold uppercase tracking-wider shrink-0"
                      >
                        {isLoadingQuiz ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Loading Test...</span>
                          </>
                        ) : (
                          <>
                            <ClipboardCheck className="w-4 h-4" />
                            <span>Take Video Test</span>
                          </>
                        )}
                      </button>
                    </div>
                  </>
                )}

                {learningStage === 'TESTING' && (
                  <form
                    onSubmit={handleSubmitModuleQuiz}
                    className="p-6 md:p-8 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-6"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                          VIDEO {activeSyllabusIndex + 1} VERIFICATION TEST
                        </span>
                        <h4 className="text-lg font-bold text-slate-900">
                          {activeModule?.title}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLearningStage('WATCHING')}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                      >
                        Back to Video
                      </button>
                    </div>

                    <div className="space-y-5">
                      {quizQuestions.map((q, qIdx) => (
                        <div
                          key={q.id}
                          className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                        >
                          <span className="text-xs font-bold text-indigo-600 uppercase">
                            Question {qIdx + 1} of {quizQuestions.length} &bull; {q.concept}
                          </span>
                          <p className="text-sm font-semibold text-slate-900">{q.question}</p>
                          <div className="space-y-2 pt-1">
                            {q.options.map((opt, oIdx) => {
                              const checked = selectedAnswers[q.id] === oIdx;
                              return (
                                <label
                                  key={oIdx}
                                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all text-sm ${
                                    checked
                                      ? 'bg-indigo-50 border-indigo-400 text-indigo-950 font-medium'
                                      : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={`quiz-${q.id}`}
                                    checked={checked}
                                    onChange={() =>
                                      setSelectedAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                                    }
                                    className="mt-1 accent-indigo-600"
                                  />
                                  <span>{opt}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={
                          isSubmittingQuiz ||
                          Object.keys(selectedAnswers).length < quizQuestions.length
                        }
                        className="btn-primary-maven py-3 px-6 text-xs font-bold uppercase tracking-wider"
                      >
                        {isSubmittingQuiz ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Grading Test...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Submit Video Test</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}

                {learningStage === 'FEEDBACK' && quizResult && (
                  <div className="p-6 md:p-8 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-3 rounded-2xl border ${
                            quizResult.passed
                              ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                              : 'bg-amber-50 text-amber-600 border-amber-200'
                          }`}
                        >
                          <Award className="w-6 h-6" />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            VIDEO {activeSyllabusIndex + 1} TEST RESULT
                          </span>
                          <h4 className="text-xl font-extrabold text-slate-900">
                            Score: {quizResult.score}% ({quizResult.correctCount}/
                            {quizResult.totalQuestions})
                          </h4>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${
                          quizResult.passed
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {quizResult.passed ? 'Passed — Next Video Unlocked!' : 'Score < 80% — Retry Required'}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {quizResult.breakdown.map((item, idx) => (
                        <div
                          key={item.questionId}
                          className={`p-4 rounded-xl border ${
                            item.isCorrect
                              ? 'bg-emerald-50/50 border-emerald-200'
                              : 'bg-rose-50/50 border-rose-200'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-slate-700">
                              Q{idx + 1} &bull; {item.concept}
                            </span>
                            <span
                              className={`text-[11px] font-bold uppercase ${
                                item.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {item.isCorrect ? 'Correct' : 'Missed'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{item.explanation}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => setLearningStage('WATCHING')}
                        className="btn-ghost-maven text-xs font-semibold flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Rewatch Video
                      </button>

                      <div className="flex items-center gap-3">
                        {!quizResult.passed ? (
                          <button
                            onClick={handleStartModuleQuiz}
                            className="btn-primary-maven py-2.5 px-5 text-xs font-bold uppercase"
                          >
                            Retry Video Test
                          </button>
                        ) : activeSyllabusIndex < syllabusList.length - 1 ? (
                          <button
                            onClick={handleGoToNextModule}
                            className="btn-primary-maven py-2.5 px-5 text-xs font-bold uppercase"
                          >
                            Continue to Video {activeSyllabusIndex + 2}
                          </button>
                        ) : (
                          <button
                            onClick={handleStartMasterQuiz}
                            className="py-2.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2"
                          >
                            <Trophy className="w-4 h-4" />
                            <span>Start 20-Question Master Quiz</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {learningStage === 'MASTER_QUIZ' && (
                  <form
                    onSubmit={handleSubmitMasterQuiz}
                    className="p-6 md:p-8 rounded-2xl bg-white border border-indigo-200 shadow-sm space-y-6"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                          FINAL ASSESSMENT &bull; ALL {syllabusList.length} MODULES COMPLETED
                        </span>
                        <h4 className="text-lg font-extrabold text-slate-900">
                          Master Quiz ({quizQuestions.length} Questions) — {activeTopic}
                        </h4>
                      </div>
                      <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                        Answered: {Object.keys(selectedAnswers).length} / {quizQuestions.length}
                      </span>
                    </div>

                    <div className="space-y-5">
                      {quizQuestions.map((q, qIdx) => (
                        <div
                          key={q.id}
                          className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                        >
                          <span className="text-xs font-bold text-indigo-600 uppercase">
                            Question {qIdx + 1} of {quizQuestions.length} &bull; {q.concept}
                          </span>
                          <p className="text-sm font-semibold text-slate-900">{q.question}</p>
                          <div className="space-y-2 pt-1">
                            {q.options.map((opt, oIdx) => {
                              const checked = selectedAnswers[q.id] === oIdx;
                              return (
                                <label
                                  key={oIdx}
                                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all text-sm ${
                                    checked
                                      ? 'bg-indigo-50 border-indigo-400 text-indigo-950 font-medium'
                                      : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={`master-${q.id}`}
                                    checked={checked}
                                    onChange={() =>
                                      setSelectedAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                                    }
                                    className="mt-1 accent-indigo-600"
                                  />
                                  <span>{opt}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={
                          isSubmittingQuiz ||
                          Object.keys(selectedAnswers).length < quizQuestions.length
                        }
                        className="btn-primary-maven py-3 px-6 text-xs font-bold uppercase tracking-wider"
                      >
                        {isSubmittingQuiz ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Grading 20 Questions...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Submit 20-Question Master Quiz</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}

                {learningStage === 'MASTER_RESULT' && masterQuizResult && (
                  <div className="p-6 md:p-8 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-3 rounded-2xl border ${
                            masterQuizResult.passed
                              ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                              : 'bg-amber-50 text-amber-600 border-amber-200'
                          }`}
                        >
                          <Trophy className="w-6 h-6" />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            MASTER QUIZ COMPLETE ({masterQuizResult.totalQuestions} QUESTIONS)
                          </span>
                          <h4 className="text-2xl font-extrabold text-slate-900">
                            Final Score: {masterQuizResult.score}% ({masterQuizResult.correctCount}/
                            {masterQuizResult.totalQuestions})
                          </h4>
                        </div>
                      </div>

                      <button
                        onClick={() => navigate('/interview')}
                        className="py-3 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-sm transition-colors"
                      >
                        <Mic className="w-4 h-4" />
                        <span>Ready for Interview</span>
                      </button>
                    </div>

                    <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                      {masterQuizResult.breakdown.map((item, idx) => (
                        <div
                          key={item.questionId}
                          className={`p-4 rounded-xl border ${
                            item.isCorrect
                              ? 'bg-emerald-50/50 border-emerald-200'
                              : 'bg-rose-50/50 border-rose-200'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-slate-700">
                              Q{idx + 1} &bull; {item.concept}
                            </span>
                            <span
                              className={`text-[11px] font-bold uppercase ${
                                item.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {item.isCorrect ? 'Correct' : 'Missed'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{item.explanation}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                      <button
                        onClick={handleStartMasterQuiz}
                        className="btn-ghost-maven text-xs font-semibold flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Retake Master Quiz
                      </button>

                      <button
                        onClick={() => navigate('/interview')}
                        className="py-3 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-sm transition-colors"
                      >
                        <Mic className="w-4 h-4" />
                        <span>Ready for Interview</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Locked Sequential Video Playlist + Master Quiz Milestone (4 Cols) */}
              <div className="lg:col-span-4 space-y-4">
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-600" />
                    <h4 className="font-bold text-slate-900 text-sm">Video Roadmap</h4>
                  </div>
                  <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {syllabusList.length} VIDEOS
                  </span>
                </div>

                <div className="space-y-3">
                  {syllabusList.map((item, index) => {
                    const isActive = index === activeSyllabusIndex;
                    const isUnlocked = index <= unlockedUpToIndex;
                    const isCompleted = completedModules.includes(index);

                    return (
                      <div
                        key={index}
                        onClick={() => {
                          if (!isUnlocked) return;
                          setActiveSyllabusIndex(index);
                          setLearningStage('WATCHING');
                          setQuizResult(null);
                        }}
                        className={`p-4 rounded-2xl border transition-all ${
                          !isUnlocked
                            ? 'bg-slate-100/80 border-slate-200 opacity-65 cursor-not-allowed'
                            : isActive
                            ? 'bg-indigo-50/70 border-indigo-300 shadow-sm cursor-pointer'
                            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/80 shadow-xs cursor-pointer'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h5
                            className={`font-semibold text-sm ${
                              !isUnlocked
                                ? 'text-slate-500'
                                : isActive
                                ? 'text-indigo-900'
                                : 'text-slate-900'
                            }`}
                          >
                            {item.title}
                          </h5>
                          {!isUnlocked ? (
                            <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          ) : isCompleted ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <PlayCircle className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    );
                  })}

                  {/* Master Quiz Milestone Card */}
                  <div
                    onClick={handleStartMasterQuiz}
                    className={`p-4 rounded-2xl border transition-all ${
                      allVideosCompleted
                        ? 'bg-emerald-50 border-emerald-300 cursor-pointer hover:bg-emerald-100/70 shadow-sm'
                        : 'bg-slate-100 border-slate-200 opacity-70 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Trophy
                          className={`w-4 h-4 ${
                            allVideosCompleted ? 'text-emerald-600' : 'text-slate-400'
                          }`}
                        />
                        <h5 className="font-bold text-sm text-slate-900">
                          Master Quiz (20 Questions)
                        </h5>
                      </div>
                      {allVideosCompleted ? (
                        <Unlock className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Lock className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {allVideosCompleted
                        ? 'All videos completed! Click to start the 20-question Master Quiz.'
                        : `Complete all ${syllabusList.length} video tests to unlock the Master Quiz.`}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto w-full pt-12 pb-4 text-xs text-slate-500 flex items-center justify-between border-t border-slate-200 mt-12">
        <span>PREPMIND E-LEARNING INSTRUMENT &copy; 2026</span>
        <span>STATUS: ACTIVE &amp; CALIBRATED</span>
      </footer>
    </div>
  );
};

export default ELearningView;
