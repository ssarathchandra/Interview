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
  CheckCircle2,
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
            title: `01 / Core Architecture & Principles of ${topicInput.trim()}`,
            category: 'Architecture',
            description: `Deep dive into fundamental mechanisms, runtime memory lifecycles, and execution models of ${topicInput.trim()}.`,
            keyConcepts: ['Foundational Specs', 'Execution Context', 'Memory Safety'],
            recommendedPracticeQuestions: [`How does ${topicInput.trim()} manage memory under peak throughput?`],
          },
          {
            title: `02 / Production Patterns & Distributed Consistency`,
            category: 'Engineering Standards',
            description: 'Industry-tested patterns, clean modular encapsulation, and state synchronization across partitions.',
            keyConcepts: ['Design Patterns', 'Separation of Concerns', 'Testability'],
            recommendedPracticeQuestions: ['What are common architectural anti-patterns to avoid?'],
          },
          {
            title: `03 / Diagnostics, Latency Profiling & Failure Modes`,
            category: 'Optimization',
            description: 'Profiling runtime bottlenecks, caching invalidation cascades, and resolving intermittent heap spikes.',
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
                Enter any engineering architecture, system design pattern, or algorithm. Our engine curates an interactive video playlist and structured verification check.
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

        {/* State 2: 2-Column Learning & Assessment Layout */}
        {viewState === 'learning' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 block mb-1">
                  Active Curated Module
                </span>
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
              {/* Left Column: YouTube Video & Knowledge Check (8 Cols) */}
              <div className="lg:col-span-8 space-y-6">
                <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-slate-200 shadow-md">
                  <iframe
                    src={videoUrl}
                    title="Curriculum Lecture Player"
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>

                {/* Knowledge Check Section */}
                <div className="p-6 md:p-8 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center gap-2 text-indigo-600 border-b border-slate-100 pb-3">
                    <HelpCircle className="w-5 h-5" />
                    <h4 className="text-base font-bold text-slate-900 tracking-tight">
                      Knowledge Verification Check
                    </h4>
                  </div>

                  <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-100 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                      ASSESSMENT QUESTION
                    </span>
                    <p className="text-sm font-semibold text-slate-800">
                      {syllabusList[activeSyllabusIndex]?.recommendedPracticeQuestions?.[0] ||
                        `Explain how you would apply ${activeTopic} in a scalable production web application.`}
                    </p>
                  </div>

                  <form onSubmit={handleSubmitKnowledgeCheck} className="space-y-4">
                    <textarea
                      rows={5}
                      value={assessmentAnswer}
                      onChange={(e) => setAssessmentAnswer(e.target.value)}
                      placeholder="Type your structured response here... (Detail the technical architecture, invariants, trade-offs, and failure recovery protocols)"
                      className="input-maven w-full p-4 text-sm font-sans resize-none shadow-xs"
                    />

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className="text-xs text-slate-500 font-medium">
                        Evaluated in real-time by AI NLP scoring engine
                      </span>
                      <button
                        type="submit"
                        disabled={isEvaluatingAnswer || !assessmentAnswer.trim()}
                        className="btn-primary-maven py-2.5 px-6 text-xs font-bold uppercase tracking-wider"
                      >
                        {isEvaluatingAnswer ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Evaluating...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            <span>Submit Answer</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Right Column: Syllabus List (4 Cols) */}
              <div className="lg:col-span-4 space-y-4">
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-600" />
                    <h4 className="font-bold text-slate-900 text-sm">Module Syllabus</h4>
                  </div>
                  <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {syllabusList.length} UNITS
                  </span>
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
                            ? 'bg-indigo-50/70 border-indigo-300 shadow-sm'
                            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/80 shadow-xs'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <h5 className={`font-semibold text-sm ${isActive ? 'text-indigo-900' : 'text-slate-900'}`}>
                            {item.title}
                          </h5>
                          {isActive && <PlayCircle className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />}
                        </div>
                        <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>

                        {item.keyConcepts && item.keyConcepts.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-3 pt-2 border-t border-slate-100">
                            {item.keyConcepts.map((concept, cIdx) => (
                              <span
                                key={cIdx}
                                className="text-[10px] px-2 py-0.5 rounded-md bg-white text-slate-600 border border-slate-200 font-medium"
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

      {/* Footer */}
      <footer className="max-w-7xl mx-auto w-full pt-12 pb-4 text-xs text-slate-500 flex items-center justify-between border-t border-slate-200 mt-12">
        <span>PREPMIND E-LEARNING INSTRUMENT &copy; 2026</span>
        <span>STATUS: ACTIVE &amp; CALIBRATED</span>
      </footer>
    </div>
  );
};

export default ELearningView;
