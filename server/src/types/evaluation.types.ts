export interface DetectedWeaknessDTO {
  topic: string;
  category: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
}

export interface EvaluationResultDTO {
  overallScore: number;
  technicalAccuracyScore: number;
  completenessScore: number;
  communicationClarityScore: number;
  relevanceScore: number;
  keyStrengths: string[];
  areasToImprove: string[];
  detailedFeedback: string;
  detectedWeaknesses: DetectedWeaknessDTO[];
  masteryAchieved: boolean;
}

export interface SyllabusTopicDTO {
  title: string;
  category: string;
  description: string;
  keyConcepts: string[];
  recommendedPracticeQuestions: string[];
}

export interface QuizQuestionDTO {
  id: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  concept: string;
}
