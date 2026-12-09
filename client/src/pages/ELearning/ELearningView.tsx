import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ApiClient from '../../services/api';
import FeedbackModal, { EvaluationData } from '../../components/FeedbackModal';
import AppShell from '../../components/layout/AppShell';
import { QuizQuestionCard, QuizBreakdownList } from '../../components/ui/QuizParts';
import {
  Search,
  PlayCircle,
  Loader2,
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

  const progressPct =
    syllabusList.length > 0 ? Math.round((completedModules.length / syllabusList.length) * 100) : 0;

  return (
    <AppShell
      eyebrow={viewState === 'learning' ? 'Active curriculum' : 'Learning hub'}
      title={viewState === 'learning' && activeTopic ? activeTopic : 'Adaptive e-learning engine'}
      description={
        viewState === 'learning'
          ? `${completedModules.length} of ${syllabusList.length} modules completed. Pass each module test at 80% to unlock the next video.`
          : 'Turn any weak spot into a gated, video-based curriculum with quizzes and a final master quiz.'
      }
      width="wide"
      actions={
        viewState === 'learning' ? (
          <>
            {videoCached && (
              <span className="badge-maven-emerald rounded-full px-3 py-1 text-xs font-semibold">Cache hit</span>
            )}
            <button onClick={() => setViewState('input')} className="btn-ghost-maven">
              Change topic
            </button>
          </>
        ) : undefined
      }
    >
      <FeedbackModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        evaluationData={evaluationResult}
      />

      {/* ───────── State 1: Topic search ───────── */}
      {viewState === 'input' && (
        <div className="mx-auto max-w-3xl space-y-8">
          <div className="surface-ink relative overflow-hidden rounded-[28px] px-6 py-12 text-center sm:px-12 sm:py-14">
            <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-60" />
            <div className="relative">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-indigo-200">
                <Sparkles className="h-7 w-7" />
              </span>

              <h2 className="mx-auto mt-6 max-w-xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                What concept do you want to <span className="gradient-text-light">master today?</span>
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-ink-200 sm:text-base">
                Unlock an 8-video progressive curriculum with a gated quiz after every video, then a 20-question master
                quiz before you re-enter the interview room.
              </p>

              <form onSubmit={handleSearchSubmit} className="mx-auto mt-8 max-w-xl">
                <div className="flex flex-col items-stretch gap-2.5 sm:flex-row">
                  <div className="group relative flex flex-1 items-center">
                    <Search className="absolute left-4 h-[18px] w-[18px] text-slate-400 transition-colors group-focus-within:text-indigo-600" />
                    <input
                      type="text"
                      value={topicInput}
                      onChange={(e) => setTopicInput(e.target.value)}
                      placeholder="e.g. Distributed consensus, React Fiber…"
                      aria-label="Learning topic"
                      className="input-maven w-full py-3.5 pl-11 pr-4 shadow-lg"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isGeneratingSyllabus || !topicInput.trim()}
                    className="btn-primary-maven whitespace-nowrap px-6 py-3.5"
                  >
                    {isGeneratingSyllabus ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Curating 8 videos…</span>
                      </>
                    ) : (
                      <>
                        <span>Start learning</span>
                        <ChevronRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                <span className="text-xs font-medium text-ink-300">Popular tracks:</span>
                {[
                  'Distributed Consensus (Raft/Paxos)',
                  'React Fiber & Reconciliation',
                  'PostgreSQL Query Optimization',
                  'Event-Driven Microservices',
                ].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setTopicInput(tag)}
                    className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-ink-100 transition-colors hover:border-indigo-300/50 hover:bg-white/10 hover:text-white"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: PlayCircle, title: '8 curated videos', body: 'A structured path from fundamentals to production.', tone: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
              { icon: ClipboardCheck, title: 'Gated module tests', body: 'Score 80% or higher to unlock the next video.', tone: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
              { icon: Trophy, title: '20-question master quiz', body: 'Prove mastery, then go back to the interview room.', tone: 'bg-amber-50 text-amber-600 border-amber-100' },
            ].map(({ icon: Icon, title, body, tone }) => (
              <div key={title} className="card-maven p-5">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl border ${tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-sm font-bold text-slate-900">{title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-500">{body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ───────── State 2: Learning ───────── */}
      {viewState === 'learning' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Main stage */}
          <div className="space-y-5 lg:col-span-8">
            {learningStage === 'WATCHING' && (
              <>
                <div className="card-maven flex items-center justify-between gap-4 p-4 sm:p-5">
                  <div className="min-w-0">
                    <span className="eyebrow">
                      Video {activeSyllabusIndex + 1} of {syllabusList.length}
                    </span>
                    <h2 className="mt-1 truncate text-base font-bold text-slate-900">
                      {activeModule?.title || activeVideo?.title}
                    </h2>
                  </div>
                  {completedModules.includes(activeSyllabusIndex) ? (
                    <span className="badge-maven-emerald flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                    </span>
                  ) : (
                    <span className="badge-maven-indigo flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
                      <Unlock className="h-3.5 w-3.5" /> Unlocked
                    </span>
                  )}
                </div>

                <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-ink-950 shadow-lift ring-1 ring-slate-900/10">
                  <iframe
                    src={activeVideoEmbedUrl}
                    title={activeVideo?.title || 'Curriculum lecture player'}
                    className="h-full w-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>

                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-5 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                      <ClipboardCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        Pass the Video {activeSyllabusIndex + 1} test (≥ 80%) to continue
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        This unlocks Video {Math.min(syllabusList.length, activeSyllabusIndex + 2)} and moves you toward
                        the 20-question master quiz.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleStartModuleQuiz}
                    disabled={isLoadingQuiz}
                    className="btn-primary-maven shrink-0 px-5"
                  >
                    {isLoadingQuiz ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Loading test…</span>
                      </>
                    ) : (
                      <>
                        <ClipboardCheck className="h-4 w-4" />
                        <span>Take video test</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            )}

            {learningStage === 'TESTING' && (
              <form onSubmit={handleSubmitModuleQuiz} className="card-maven space-y-6 p-6 md:p-8">
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
                  <div>
                    <span className="eyebrow">Video {activeSyllabusIndex + 1} verification test</span>
                    <h2 className="mt-1 text-lg font-bold text-slate-900">{activeModule?.title}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLearningStage('WATCHING')}
                    className="shrink-0 text-[13px] font-semibold text-slate-500 hover:text-slate-800"
                  >
                    Back to video
                  </button>
                </div>

                <div className="space-y-4">
                  {quizQuestions.map((q, qIdx) => (
                    <QuizQuestionCard
                      key={q.id}
                      question={q}
                      index={qIdx}
                      total={quizQuestions.length}
                      selected={selectedAnswers[q.id]}
                      onSelect={(oIdx) => setSelectedAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      groupName={`quiz-${q.id}`}
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
                  <span className="text-xs font-medium text-slate-500">
                    {Object.keys(selectedAnswers).length} / {quizQuestions.length} answered
                  </span>
                  <button
                    type="submit"
                    disabled={isSubmittingQuiz || Object.keys(selectedAnswers).length < quizQuestions.length}
                    className="btn-primary-maven px-6"
                  >
                    {isSubmittingQuiz ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Grading test…</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Submit video test</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {learningStage === 'FEEDBACK' && quizResult && (
              <div className="card-maven space-y-6 p-6 md:p-8">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
                        quizResult.passed
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
                          : 'border-amber-200 bg-amber-50 text-amber-600'
                      }`}
                    >
                      <Award className="h-6 w-6" />
                    </span>
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Video {activeSyllabusIndex + 1} test result
                      </span>
                      <h2 className="font-display text-xl font-extrabold text-slate-900">
                        {quizResult.score}%{' '}
                        <span className="text-base font-semibold text-slate-400">
                          ({quizResult.correctCount}/{quizResult.totalQuestions})
                        </span>
                      </h2>
                    </div>
                  </div>
                  <span
                    className={`w-fit rounded-full border px-3 py-1 text-xs font-semibold ${
                      quizResult.passed
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-rose-200 bg-rose-50 text-rose-700'
                    }`}
                  >
                    {quizResult.passed ? 'Passed — next video unlocked' : 'Below 80% — retry required'}
                  </span>
                </div>

                <QuizBreakdownList items={quizResult.breakdown} />

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                  <button onClick={() => setLearningStage('WATCHING')} className="btn-ghost-maven px-4 py-2 text-[13px]">
                    <RotateCcw className="h-3.5 w-3.5" /> Rewatch video
                  </button>

                  {!quizResult.passed ? (
                    <button onClick={handleStartModuleQuiz} className="btn-primary-maven px-5 py-2 text-[13px]">
                      Retry video test
                    </button>
                  ) : activeSyllabusIndex < syllabusList.length - 1 ? (
                    <button onClick={handleGoToNextModule} className="btn-primary-maven px-5 py-2 text-[13px]">
                      Continue to video {activeSyllabusIndex + 2} <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      onClick={handleStartMasterQuiz}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                    >
                      <Trophy className="h-4 w-4" />
                      <span>Start 20-question master quiz</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {learningStage === 'MASTER_QUIZ' && (
              <form onSubmit={handleSubmitMasterQuiz} className="card-maven space-y-6 border-indigo-200 p-6 md:p-8">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
                  <div>
                    <span className="eyebrow">Final assessment · all {syllabusList.length} modules completed</span>
                    <h2 className="mt-1 text-lg font-extrabold text-slate-900">
                      Master quiz ({quizQuestions.length} questions)
                    </h2>
                  </div>
                  <span className="badge-maven-indigo w-fit rounded-full px-3 py-1 text-xs font-semibold">
                    Answered {Object.keys(selectedAnswers).length} / {quizQuestions.length}
                  </span>
                </div>

                <div className="space-y-4">
                  {quizQuestions.map((q, qIdx) => (
                    <QuizQuestionCard
                      key={q.id}
                      question={q}
                      index={qIdx}
                      total={quizQuestions.length}
                      selected={selectedAnswers[q.id]}
                      onSelect={(oIdx) => setSelectedAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      groupName={`master-${q.id}`}
                    />
                  ))}
                </div>

                <div className="flex justify-end border-t border-slate-100 pt-5">
                  <button
                    type="submit"
                    disabled={isSubmittingQuiz || Object.keys(selectedAnswers).length < quizQuestions.length}
                    className="btn-primary-maven px-6"
                  >
                    {isSubmittingQuiz ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Grading {quizQuestions.length} questions…</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Submit master quiz</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {learningStage === 'MASTER_RESULT' && masterQuizResult && (
              <div className="card-maven space-y-6 p-6 md:p-8">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
                        masterQuizResult.passed
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
                          : 'border-amber-200 bg-amber-50 text-amber-600'
                      }`}
                    >
                      <Trophy className="h-6 w-6" />
                    </span>
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Master quiz complete · {masterQuizResult.totalQuestions} questions
                      </span>
                      <h2 className="font-display text-2xl font-extrabold text-slate-900">
                        {masterQuizResult.score}%{' '}
                        <span className="text-base font-semibold text-slate-400">
                          ({masterQuizResult.correctCount}/{masterQuizResult.totalQuestions})
                        </span>
                      </h2>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate('/interview')}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                  >
                    <Mic className="h-4 w-4" />
                    <span>Ready for interview</span>
                  </button>
                </div>

                <QuizBreakdownList items={masterQuizResult.breakdown} scrollable />

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                  <button onClick={handleStartMasterQuiz} className="btn-ghost-maven px-4 py-2 text-[13px]">
                    <RotateCcw className="h-3.5 w-3.5" /> Retake master quiz
                  </button>
                  <button
                    onClick={() => navigate('/interview')}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                  >
                    <Mic className="h-4 w-4" />
                    <span>Ready for interview</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Roadmap */}
          <aside className="lg:col-span-4">
            <div className="space-y-4 lg:sticky lg:top-6">
              <div className="card-maven p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Layers className="h-4 w-4 text-indigo-600" />
                    <h2 className="text-sm font-bold text-slate-900">Video roadmap</h2>
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-500">{progressPct}%</span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <ol className="space-y-2.5">
                {syllabusList.map((item, index) => {
                  const isActive = index === activeSyllabusIndex;
                  const isUnlocked = index <= unlockedUpToIndex;
                  const isCompleted = completedModules.includes(index);

                  return (
                    <li key={index}>
                      <button
                        type="button"
                        disabled={!isUnlocked}
                        onClick={() => {
                          if (!isUnlocked) return;
                          setActiveSyllabusIndex(index);
                          setLearningStage('WATCHING');
                          setQuizResult(null);
                        }}
                        className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                          !isUnlocked
                            ? 'cursor-not-allowed border-slate-200 bg-slate-100/70 opacity-70'
                            : isActive
                            ? 'border-indigo-300 bg-white shadow-lift ring-1 ring-indigo-200'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-soft'
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                            isCompleted
                              ? 'bg-emerald-500 text-white'
                              : isActive
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : !isUnlocked ? (
                            <Lock className="h-3.5 w-3.5" />
                          ) : (
                            index + 1
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block text-sm font-semibold ${
                              !isUnlocked ? 'text-slate-500' : isActive ? 'text-indigo-900' : 'text-slate-900'
                            }`}
                          >
                            {item.title}
                          </span>
                          <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-slate-500">
                            {item.description}
                          </span>
                        </span>
                        {isUnlocked && !isCompleted && (
                          <PlayCircle className={`mt-0.5 h-4 w-4 shrink-0 ${isActive ? 'text-indigo-600' : 'text-slate-300'}`} />
                        )}
                      </button>
                    </li>
                  );
                })}

                <li>
                  <button
                    type="button"
                    onClick={handleStartMasterQuiz}
                    disabled={!allVideosCompleted}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                      allVideosCompleted
                        ? 'border-emerald-300 bg-emerald-50 shadow-soft hover:bg-emerald-100/70'
                        : 'cursor-not-allowed border-slate-200 bg-slate-100/70 opacity-70'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                        allVideosCompleted ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-400'
                      }`}
                    >
                      <Trophy className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-slate-900">Master quiz (20 questions)</span>
                      <span className="mt-1 block text-xs leading-relaxed text-slate-600">
                        {allVideosCompleted
                          ? 'All videos completed — start the final assessment.'
                          : `Complete all ${syllabusList.length} video tests to unlock.`}
                      </span>
                    </span>
                    {allVideosCompleted ? (
                      <Unlock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                  </button>
                </li>
              </ol>
            </div>
          </aside>
        </div>
      )}
    </AppShell>
  );
};

export default ELearningView;
