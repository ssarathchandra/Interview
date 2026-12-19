import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ApiClient from '../../services/api';
import AppShell from '../../components/AppShell';
import FeedbackModal, { EvaluationData } from '../../components/FeedbackModal';
import {
  Search,
  PlayCircle,
  Loader2,
  ChevronRight,
  CheckCircle2,
  ClipboardCheck,
  Award,
  RotateCcw,
  Lock,
  Unlock,
  Mic,
  Trophy,
  Globe,
} from 'lucide-react';

const VIDEO_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi (हिन्दी)' },
  { code: 'te', label: 'Telugu (తెలుగు)' },
  { code: 'ta', label: 'Tamil (தமிழ்)' },
  { code: 'kn', label: 'Kannada (ಕನ್ನಡ)' },
  { code: 'ml', label: 'Malayalam (മലയാളം)' },
  { code: 'es', label: 'Spanish (Español)' },
  { code: 'fr', label: 'French (Français)' },
  { code: 'de', label: 'German (Deutsch)' },
  { code: 'ja', label: 'Japanese (日本語)' },
  { code: 'ko', label: 'Korean (한국어)' },
  { code: 'pt', label: 'Portuguese (Português)' },
];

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
  const [videoLanguage, setVideoLanguage] = useState<string>('en');
  const [isLoadingVideos, setIsLoadingVideos] = useState<boolean>(false);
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

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [isLoadingQuiz, setIsLoadingQuiz] = useState<boolean>(false);
  const [isSubmittingQuiz, setIsSubmittingQuiz] = useState<boolean>(false);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [masterQuizResult, setMasterQuizResult] = useState<QuizResult | null>(null);

  const [evaluationResult] = useState<EvaluationData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const loadTopicModule = useCallback(
    async (topicValue: string, langOverride?: string) => {
      const cleanTopic = topicValue.trim();
      if (!cleanTopic) return;
      const targetLang = langOverride || videoLanguage;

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
            `/content/videos?q=${encodeURIComponent(cleanTopic)}&count=8&lang=${encodeURIComponent(
              targetLang
            )}`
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
    },
    [videoLanguage]
  );

  const handleLanguageChange = async (nextLang: string) => {
    setVideoLanguage(nextLang);
    if (viewState === 'learning' && activeTopic) {
      setIsLoadingVideos(true);
      try {
        const videoRes = await ApiClient.get(
          `/content/videos?q=${encodeURIComponent(activeTopic)}&count=8&lang=${encodeURIComponent(
            nextLang
          )}`
        ).catch(() => null);
        if (videoRes?.data && Array.isArray(videoRes.data)) {
          setVideoList(videoRes.data);
          setVideoCached(Boolean(videoRes.cached));
        }
      } finally {
        setIsLoadingVideos(false);
      }
    }
  };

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
    <AppShell
      title="Learning Path"
      subtitle={
        viewState === 'learning'
          ? `${activeTopic} · ${completedModules.length}/${syllabusList.length} completed`
          : '8-video sequential curriculum and 20-question master quiz'
      }
      actions={
        viewState === 'learning' ? (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs">
              <Globe className="w-3.5 h-3.5 text-zinc-500" />
              <select
                value={videoLanguage}
                onChange={(e) => handleLanguageChange(e.target.value)}
                disabled={isLoadingVideos}
                aria-label="YouTube video language"
                className="bg-transparent text-zinc-800 font-medium focus:outline-none cursor-pointer"
              >
                {VIDEO_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>
            <button onClick={() => setViewState('input')} className="btn-ghost-maven text-xs">
              Change topic
            </button>
          </div>
        ) : undefined
      }
    >
      <FeedbackModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        evaluationData={evaluationResult}
      />

      {viewState === 'input' && (
        <div className="max-w-xl mx-auto py-12 space-y-6">
          <div className="space-y-2">
            <h2 className="font-serif-display text-4xl text-zinc-900">
              Pick a topic to master.
            </h2>
            <p className="text-sm text-zinc-500">
              Get 8 sequential tutorials with a gated check after each video, followed by a 20-question master quiz.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1 flex items-center">
                <Search className="absolute left-3.5 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  placeholder="e.g. Distributed Consensus, React Fiber, PostgreSQL Indexing"
                  className="input-maven w-full pl-10 pr-4 py-2.5 text-sm"
                />
              </div>
              <div className="relative flex items-center sm:w-48">
                <Globe className="absolute left-3 w-4 h-4 text-zinc-400 pointer-events-none" />
                <select
                  value={videoLanguage}
                  onChange={(e) => setVideoLanguage(e.target.value)}
                  aria-label="Video language"
                  className="input-maven w-full pl-9 pr-3 py-2.5 text-sm bg-white cursor-pointer"
                >
                  {VIDEO_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={isGeneratingSyllabus || !topicInput.trim()}
                className="btn-primary-maven py-2.5 px-5 shrink-0"
              >
                {isGeneratingSyllabus ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Loading...</span>
                  </>
                ) : (
                  <>
                    <span>Start</span>
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="flex flex-wrap gap-2">
            {[
              'Distributed Consensus (Raft/Paxos)',
              'React Fiber & Reconciliation',
              'PostgreSQL Query Optimization',
              'Event-Driven Microservices',
            ].map((tag, idx) => (
              <button
                key={idx}
                onClick={() => setTopicInput(tag)}
                className="text-xs px-3 py-1.5 rounded-lg bg-white text-zinc-700 hover:border-zinc-400 border border-zinc-200 transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {viewState === 'learning' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 cols */}
          <div className="lg:col-span-8 space-y-4">
            {learningStage === 'WATCHING' && (
              <>
                <div className="bg-white border border-zinc-200 rounded-xl p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <span className="text-[11px] text-zinc-500">
                      Video {activeSyllabusIndex + 1} of {syllabusList.length}
                      {videoCached ? ' · Cached' : ''}
                    </span>
                    <h3 className="text-sm font-semibold text-zinc-900 truncate">
                      {activeModule?.title || activeVideo?.title}
                    </h3>
                  </div>
                  {completedModules.includes(activeSyllabusIndex) ? (
                    <span className="text-xs font-medium text-emerald-700 flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-4 h-4" /> Done
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-zinc-500 flex items-center gap-1 shrink-0">
                      <Unlock className="w-3.5 h-3.5" /> Unlocked
                    </span>
                  )}
                </div>

                <div className="w-full aspect-video rounded-xl overflow-hidden bg-black border border-zinc-200">
                  <iframe
                    src={activeVideoEmbedUrl}
                    title={activeVideo?.title || 'Tutorial Video'}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>

                <div className="p-4 rounded-xl bg-white border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-zinc-900">
                      Verify video {activeSyllabusIndex + 1} (80%+ to unlock next)
                    </h4>
                    <p className="text-xs text-zinc-500">
                      Complete the 4-question check after watching.
                    </p>
                  </div>
                  <button
                    onClick={handleStartModuleQuiz}
                    disabled={isLoadingQuiz}
                    className="btn-primary-maven text-xs shrink-0"
                  >
                    {isLoadingQuiz ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Loading quiz...</span>
                      </>
                    ) : (
                      <>
                        <ClipboardCheck className="w-4 h-4" />
                        <span>Take video test</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            )}

            {learningStage === 'TESTING' && (
              <form
                onSubmit={handleSubmitModuleQuiz}
                className="p-6 rounded-xl bg-white border border-zinc-200 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                  <h3 className="text-sm font-semibold text-zinc-900">
                    Video {activeSyllabusIndex + 1} check
                  </h3>
                  <button
                    type="button"
                    onClick={() => setLearningStage('WATCHING')}
                    className="text-xs text-zinc-500 hover:text-zinc-900"
                  >
                    Back to video
                  </button>
                </div>

                <div className="space-y-4">
                  {quizQuestions.map((q, qIdx) => (
                    <div key={q.id} className="p-4 rounded-lg bg-zinc-50 border border-zinc-200 space-y-2.5">
                      <span className="text-[11px] font-medium text-zinc-500">
                        Q{qIdx + 1} · {q.concept}
                      </span>
                      <p className="text-sm font-medium text-zinc-900">{q.question}</p>
                      <div className="space-y-1.5">
                        {q.options.map((opt, oIdx) => {
                          const checked = selectedAnswers[q.id] === oIdx;
                          return (
                            <label
                              key={oIdx}
                              className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer text-xs ${
                                checked
                                  ? 'bg-white border-zinc-900 text-zinc-900 font-medium'
                                  : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`quiz-${q.id}`}
                                checked={checked}
                                onChange={() =>
                                  setSelectedAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                                }
                                className="mt-0.5 accent-zinc-900"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={
                    isSubmittingQuiz || Object.keys(selectedAnswers).length < quizQuestions.length
                  }
                  className="btn-primary-maven w-full py-2.5"
                >
                  {isSubmittingQuiz ? 'Grading...' : 'Submit answers'}
                </button>
              </form>
            )}

            {learningStage === 'FEEDBACK' && quizResult && (
              <div className="p-6 rounded-xl bg-white border border-zinc-200 space-y-5">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
                  <div className="flex items-center gap-3">
                    <Award
                      className={`w-6 h-6 ${
                        quizResult.passed ? 'text-emerald-600' : 'text-amber-600'
                      }`}
                    />
                    <div>
                      <h3 className="text-base font-semibold text-zinc-900 tabular-nums">
                        Score: {quizResult.score}% ({quizResult.correctCount}/{quizResult.totalQuestions})
                      </h3>
                      <p className="text-xs text-zinc-500">
                        {quizResult.passed ? 'Passed — next video unlocked' : 'Below 80% — retry to unlock next'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {quizResult.breakdown.map((item, idx) => (
                    <div
                      key={item.questionId}
                      className={`p-3.5 rounded-lg border text-xs ${
                        item.isCorrect
                          ? 'bg-emerald-50/50 border-emerald-200'
                          : 'bg-rose-50/50 border-rose-200'
                      }`}
                    >
                      <div className="font-medium text-zinc-900 mb-1">
                        Q{idx + 1} · {item.concept} — {item.isCorrect ? 'Correct' : 'Missed'}
                      </div>
                      <p className="text-zinc-600">{item.explanation}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => setLearningStage('WATCHING')}
                    className="btn-ghost-maven text-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Rewatch
                  </button>

                  {!quizResult.passed ? (
                    <button onClick={handleStartModuleQuiz} className="btn-primary-maven text-xs">
                      Retry quiz
                    </button>
                  ) : activeSyllabusIndex < syllabusList.length - 1 ? (
                    <button onClick={handleGoToNextModule} className="btn-primary-maven text-xs">
                      Next video ({activeSyllabusIndex + 2})
                    </button>
                  ) : (
                    <button
                      onClick={handleStartMasterQuiz}
                      className="btn-primary-maven text-xs bg-emerald-600 hover:bg-emerald-700"
                    >
                      Start 20-question master quiz
                    </button>
                  )}
                </div>
              </div>
            )}

            {learningStage === 'MASTER_QUIZ' && (
              <form
                onSubmit={handleSubmitMasterQuiz}
                className="p-6 rounded-xl bg-white border border-zinc-200 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                  <h3 className="text-base font-semibold text-zinc-900">
                    Master quiz ({quizQuestions.length} questions)
                  </h3>
                  <span className="text-xs text-zinc-500 tabular-nums">
                    {Object.keys(selectedAnswers).length} / {quizQuestions.length} answered
                  </span>
                </div>

                <div className="space-y-4">
                  {quizQuestions.map((q, qIdx) => (
                    <div key={q.id} className="p-4 rounded-lg bg-zinc-50 border border-zinc-200 space-y-2.5">
                      <span className="text-[11px] font-medium text-zinc-500">
                        Q{qIdx + 1} / {quizQuestions.length} · {q.concept}
                      </span>
                      <p className="text-sm font-medium text-zinc-900">{q.question}</p>
                      <div className="space-y-1.5">
                        {q.options.map((opt, oIdx) => {
                          const checked = selectedAnswers[q.id] === oIdx;
                          return (
                            <label
                              key={oIdx}
                              className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer text-xs ${
                                checked
                                  ? 'bg-white border-zinc-900 text-zinc-900 font-medium'
                                  : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`master-${q.id}`}
                                checked={checked}
                                onChange={() =>
                                  setSelectedAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                                }
                                className="mt-0.5 accent-zinc-900"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={
                    isSubmittingQuiz || Object.keys(selectedAnswers).length < quizQuestions.length
                  }
                  className="btn-primary-maven w-full py-2.5"
                >
                  {isSubmittingQuiz ? 'Grading 20 questions...' : 'Submit master quiz'}
                </button>
              </form>
            )}

            {learningStage === 'MASTER_RESULT' && masterQuizResult && (
              <div className="p-6 rounded-xl bg-white border border-zinc-200 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-zinc-900 tabular-nums">
                      Master quiz score: {masterQuizResult.score}% ({masterQuizResult.correctCount}/
                      {masterQuizResult.totalQuestions})
                    </h3>
                    <p className="text-xs text-zinc-500">
                      {masterQuizResult.passed
                        ? 'All modules and master assessment passed.'
                        : 'Score below 80%. Review missed questions or try again.'}
                    </p>
                  </div>
                  <button
                    onClick={() => navigate('/interview')}
                    className="btn-primary-maven bg-emerald-600 hover:bg-emerald-700 text-xs shrink-0"
                  >
                    <Mic className="w-3.5 h-3.5" /> Ready for interview
                  </button>
                </div>

                <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                  {masterQuizResult.breakdown.map((item, idx) => (
                    <div
                      key={item.questionId}
                      className={`p-3.5 rounded-lg border text-xs ${
                        item.isCorrect
                          ? 'bg-emerald-50/50 border-emerald-200'
                          : 'bg-rose-50/50 border-rose-200'
                      }`}
                    >
                      <div className="font-medium text-zinc-900 mb-1">
                        Q{idx + 1} · {item.concept} — {item.isCorrect ? 'Correct' : 'Missed'}
                      </div>
                      <p className="text-zinc-600">{item.explanation}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button onClick={handleStartMasterQuiz} className="btn-ghost-maven text-xs">
                    <RotateCcw className="w-3.5 h-3.5" /> Retake master quiz
                  </button>
                  <button
                    onClick={() => navigate('/interview')}
                    className="btn-primary-maven bg-emerald-600 hover:bg-emerald-700 text-xs"
                  >
                    <Mic className="w-3.5 h-3.5" /> Ready for interview
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right 4 cols: Sequential Playlist */}
          <div className="lg:col-span-4 bg-white border border-zinc-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-900">Playlist</span>
              <span className="text-xs text-zinc-500 tabular-nums">
                {completedModules.length}/{syllabusList.length}
              </span>
            </div>

            <div className="divide-y divide-zinc-200">
              {syllabusList.map((item, index) => {
                const isActive = index === activeSyllabusIndex;
                const isUnlocked = index <= unlockedUpToIndex;
                const isCompleted = completedModules.includes(index);

                return (
                  <button
                    key={index}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => {
                      if (!isUnlocked) return;
                      setActiveSyllabusIndex(index);
                      setLearningStage('WATCHING');
                      setQuizResult(null);
                    }}
                    className={`w-full px-4 py-3 text-left flex items-start justify-between gap-3 transition-colors ${
                      !isUnlocked
                        ? 'bg-zinc-50 text-zinc-400 cursor-not-allowed'
                        : isActive
                        ? 'bg-zinc-100 text-zinc-900'
                        : 'hover:bg-zinc-50 text-zinc-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate">{item.title}</p>
                      <p className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5">
                        {item.description}
                      </p>
                    </div>
                    {!isUnlocked ? (
                      <Lock className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <PlayCircle className="w-3.5 h-3.5 text-zinc-700 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={!allVideosCompleted}
                onClick={handleStartMasterQuiz}
                className={`w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors ${
                  allVideosCompleted
                    ? 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100/70'
                    : 'bg-zinc-50 text-zinc-400 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold">Master quiz (20 questions)</p>
                    <p className="text-[11px] opacity-80">
                      {allVideosCompleted ? 'Unlocked' : 'Complete all 8 videos'}
                    </p>
                  </div>
                </div>
                {allVideosCompleted ? (
                  <Unlock className="w-3.5 h-3.5" />
                ) : (
                  <Lock className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default ELearningView;
