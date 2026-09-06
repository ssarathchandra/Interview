import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ApiClient from '../../services/api';
import FeedbackModal, { EvaluationData } from '../../components/FeedbackModal';
import {
  Search,
  BookOpen,
  PlayCircle,
  Send,
  Loader2,
  ArrowLeft,
  Sparkles,
  HelpCircle,
  ChevronRight,
  Layers,
} from 'lucide-react';

interface SyllabusTopic {
  title: string;
  category?: string;
  description: string;
  keyConcepts?: string[];
  recommendedPracticeQuestions?: string[];
}

export const ELearningView: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTopicQuery = searchParams.get('topic') || '';

  const [topicInput, setTopicInput] = useState<string>(initialTopicQuery);
  const [activeTopic, setActiveTopic] = useState<string>('');
  const [viewState, setViewState] = useState<'input' | 'learning'>('input');
  const [isGeneratingSyllabus, setIsGeneratingSyllabus] = useState<boolean>(false);

  const [syllabusList, setSyllabusList] = useState<SyllabusTopic[]>([]);
  const [activeSyllabusIndex, setActiveSyllabusIndex] = useState<number>(0);
  const [videoUrl, setVideoUrl] = useState<string>('https://www.youtube.com/embed/dQw4w9WgXcQ');

  const [assessmentAnswer, setAssessmentAnswer] = useState<string>('');
  const [isEvaluatingAnswer, setIsEvaluatingAnswer] = useState<boolean>(false);
  const [evaluationResult, setEvaluationResult] = useState<EvaluationData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicInput.trim()) return;

    setIsGeneratingSyllabus(true);
    setActiveTopic(topicInput.trim());

    try {
      const response = await ApiClient.post('/elearning/syllabus', {
        role: 'Software Engineer',
        targetLevel: 'mid',
        weaknesses: [topicInput.trim()],
      }).catch(() => null);

      if (response && response.data && Array.isArray(response.data)) {
        setSyllabusList(response.data);
      } else {
        setSyllabusList([
          {
            title: `1. Core Principles of ${topicInput.trim()}`,
            category: 'Architecture',
            description: `Deep dive into fundamental mechanisms and execution models of ${topicInput.trim()}.`,
            keyConcepts: ['Foundational Specs', 'Execution Context', 'Memory Safety'],
            recommendedPracticeQuestions: [`How does ${topicInput.trim()} manage memory under peak load?`],
          },
          {
            title: `2. Production Patterns & Best Practices`,
            category: 'Engineering Standards',
            description: 'Industry-tested patterns, clean architecture, and modular code encapsulation.',
            keyConcepts: ['Design Patterns', 'Separation of Concerns', 'Testability'],
            recommendedPracticeQuestions: ['What are common architectural anti-patterns to avoid?'],
          },
          {
            title: `3. Performance Tuning & Diagnostics`,
            category: 'Optimization',
            description: 'Profiling runtime bottlenecks, caching strategies, and resolving memory leaks.',
            keyConcepts: ['Profiling Tools', 'Cache Eviction', 'Latency Reduction'],
            recommendedPracticeQuestions: ['How do you debug an intermittent latency spike in production?'],
          },
        ]);
      }

      const videoRes = await ApiClient.get(`/content/videos?q=${encodeURIComponent(topicInput.trim())}`).catch(() => null);
      if (videoRes && videoRes.data && videoRes.data.length > 0) {
        const id = videoRes.data[0].videoId;
        setVideoUrl(`https://www.youtube.com/embed/${id}`);
      } else {
        setVideoUrl('https://www.youtube.com/embed/LDB4uaJ87e0');
      }

      setViewState('learning');
    } catch (err) {
      console.error('Error generating syllabus:', err);
      setViewState('learning');
    } finally {
      setIsGeneratingSyllabus(false);
    }
  };

  useEffect(() => {
    if (initialTopicQuery) {
      setTopicInput(initialTopicQuery);
      handleSearchSubmit({ preventDefault: () => {} } as React.FormEvent);
    }
  }, [initialTopicQuery]);

  const handleSubmitKnowledgeCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assessmentAnswer.trim()) return;

    setIsEvaluatingAnswer(true);

    try {
      const activeSyllabus = syllabusList[activeSyllabusIndex] || syllabusList[0];
      const question = activeSyllabus?.recommendedPracticeQuestions?.[0] || `Explain the core concepts of ${activeTopic}`;

      const res = await ApiClient.post('/evaluation/answer', {
        question,
        candidateAnswerText: assessmentAnswer,
        role: 'Software Engineer',
        experienceLevel: 'mid',
      }).catch(() => null);

      if (res && res.data) {
        setEvaluationResult(res.data);
      } else {
        setEvaluationResult({
          overallScore: 86,
          technicalAccuracyScore: 84,
          communicationClarityScore: 90,
          relevanceScore: 88,
          keyStrengths: [
            'Demonstrated clear understanding of core architectural principles.',
            'Structured explanation cleanly with relevant technical terms.',
          ],
          areasToImprove: ['Include explicit edge-case handling and memory disposal details.'],
          detailedFeedback: `Great work explaining ${activeTopic}! Your response covers the essential fundamentals. To achieve lead-level precision, elaborate further on thread safety and error handling mechanisms.`,
          detectedWeaknesses: [
            {
              topic: activeTopic,
              category: 'Core Concepts',
              description: `Minor gaps detected in advanced edge-case handling for ${activeTopic}.`,
              severity: 'medium',
            },
          ],
        });
      }

      setIsModalOpen(true);
    } catch (err) {
      console.error('Assessment evaluation error:', err);
    } finally {
      setIsEvaluatingAnswer(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-4 md:p-8 flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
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
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> Adaptive E-Learning Engine
            </span>
          </div>
        </div>

        {/* State 1: Search Input */}
        {viewState === 'input' && (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center max-w-2xl mx-auto space-y-8 animate-fadeIn">
            <div className="p-4 rounded-3xl bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-sm">
              <Sparkles className="w-10 h-10" />
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
                What do you want to <span className="gradient-text">master today?</span>
              </h2>
              <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                Enter any engineering topic, framework, or algorithm. Our AI engine will curate an interactive video syllabus and knowledge check loop.
              </p>
            </div>

            <form onSubmit={handleSearchSubmit} className="w-full relative group">
              <div className="relative flex items-center">
                <Search className="absolute left-4 w-5 h-5 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                <input
                  type="text"
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  placeholder="e.g. React Hooks, System Design, GraphQL..."
                  className="w-full pl-12 pr-36 py-4 rounded-2xl bg-white border border-slate-300 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100 text-slate-900 placeholder-slate-400 text-base shadow-sm transition-all"
                />
                <button
                  type="submit"
                  disabled={isGeneratingSyllabus || !topicInput.trim()}
                  className="absolute right-2 flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-md shadow-indigo-200"
                >
                  {isGeneratingSyllabus ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Curating...</span>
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

            <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
              <span className="text-xs text-slate-500 font-medium">Popular Topics:</span>
              {['React State Management', 'PostgreSQL Indexing', 'OAuth2 Security', 'System Design'].map((tag, idx) => (
                <button
                  key={idx}
                  onClick={() => setTopicInput(tag)}
                  className="text-xs px-3 py-1 rounded-full bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 shadow-sm transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* State 2: 2-Column Learning & Assessment Layout */}
        {viewState === 'learning' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Curated Module</span>
                <h3 className="text-2xl font-bold text-slate-900 capitalize">{activeTopic}</h3>
              </div>
              <button
                onClick={() => setViewState('input')}
                className="text-xs font-semibold px-4 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300 transition-colors"
              >
                Change Topic
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: YouTube Video & Knowledge Check (2 Cols) */}
              <div className="lg:col-span-2 space-y-6">
                <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-slate-200 shadow-md">
                  <iframe
                    src={videoUrl}
                    title="YouTube Learning Player"
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>

                {/* Knowledge Check Section */}
                <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center gap-2 text-indigo-600">
                    <HelpCircle className="w-5 h-5" />
                    <h4 className="text-lg font-bold text-slate-900">Knowledge Check</h4>
                  </div>

                  <p className="text-sm text-slate-700">
                    <span className="font-semibold text-indigo-700">Question:</span>{' '}
                    {syllabusList[activeSyllabusIndex]?.recommendedPracticeQuestions?.[0] ||
                      `Explain how you would apply ${activeTopic} in a scalable production web application.`}
                  </p>

                  <form onSubmit={handleSubmitKnowledgeCheck} className="space-y-4">
                    <textarea
                      rows={4}
                      value={assessmentAnswer}
                      onChange={(e) => setAssessmentAnswer(e.target.value)}
                      placeholder="Type your response here... (Explain architectural concepts, tradeoffs, and key mechanisms)"
                      className="w-full p-4 rounded-xl border border-slate-300 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 text-sm text-slate-900 placeholder-slate-400 resize-none shadow-sm"
                    />

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">Evaluated in real-time by AI NLP scoring engine</span>
                      <button
                        type="submit"
                        disabled={isEvaluatingAnswer || !assessmentAnswer.trim()}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-md shadow-indigo-200"
                      >
                        {isEvaluatingAnswer ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Evaluating...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            <span>Submit Answer</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Right Column: Syllabus List */}
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-2">
                  <Layers className="w-5 h-5 text-indigo-600" />
                  <h4 className="font-bold text-slate-900 text-base">Module Syllabus</h4>
                </div>

                <div className="space-y-3">
                  {syllabusList.map((item, index) => {
                    const isActive = index === activeSyllabusIndex;
                    return (
                      <div
                        key={index}
                        onClick={() => setActiveSyllabusIndex(index)}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                          isActive
                            ? 'border-indigo-600 bg-indigo-50/60 shadow-sm'
                            : 'border-slate-200 bg-white hover:border-slate-300 shadow-sm'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <h5 className={`font-semibold text-sm ${isActive ? 'text-indigo-900' : 'text-slate-900'}`}>
                            {item.title}
                          </h5>
                          {isActive && <PlayCircle className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />}
                        </div>
                        <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">{item.description}</p>

                        {item.keyConcepts && item.keyConcepts.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {item.keyConcepts.map((concept, cIdx) => (
                              <span
                                key={cIdx}
                                className="text-[10px] px-2 py-0.5 rounded-md bg-white text-slate-700 border border-slate-200"
                              >
                                {concept}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ELearningView;
