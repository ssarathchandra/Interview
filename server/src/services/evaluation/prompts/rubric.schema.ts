import { SchemaType, type ResponseSchema } from '@google/generative-ai';

export const EVALUATION_RESPONSE_SCHEMA: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    technicalAccuracyScore: {
      type: SchemaType.NUMBER,
      description: 'Score from 0 to 100 for factual technical accuracy (50% weight)',
    },
    completenessScore: {
      type: SchemaType.NUMBER,
      description: 'Score from 0 to 100 for coverage of expected technical concepts (30% weight)',
    },
    communicationClarityScore: {
      type: SchemaType.NUMBER,
      description: 'Score from 0 to 100 for clarity, conciseness, and structure (20% weight)',
    },
    keyStrengths: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: '2-3 specific technical strengths observed in the response',
    },
    areasToImprove: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: '2-3 actionable areas where the answer can be deepened',
    },
    detailedFeedback: {
      type: SchemaType.STRING,
      description: 'Concise narrative evaluation summary',
    },
    detectedWeaknesses: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          topic: { type: SchemaType.STRING },
          category: { type: SchemaType.STRING },
          description: { type: SchemaType.STRING },
          severity: {
            type: SchemaType.STRING,
            format: 'enum',
            enum: ['low', 'medium', 'high'],
          },
        },
        required: ['topic', 'category', 'description', 'severity'],
      },
      description: 'Atomic technical concepts where the candidate showed gaps',
    },
  },
  required: [
    'technicalAccuracyScore',
    'completenessScore',
    'communicationClarityScore',
    'keyStrengths',
    'areasToImprove',
    'detailedFeedback',
    'detectedWeaknesses',
  ],
};

export const SYLLABUS_RESPONSE_SCHEMA: ResponseSchema = {
  type: SchemaType.ARRAY,
  items: {
    type: SchemaType.OBJECT,
    properties: {
      title: { type: SchemaType.STRING },
      category: { type: SchemaType.STRING },
      description: { type: SchemaType.STRING },
      keyConcepts: {
        type: SchemaType.ARRAY,
        items: { type: SchemaType.STRING },
      },
      recommendedPracticeQuestions: {
        type: SchemaType.ARRAY,
        items: { type: SchemaType.STRING },
      },
    },
    required: ['title', 'category', 'description', 'keyConcepts', 'recommendedPracticeQuestions'],
  },
};

export const QUIZ_RESPONSE_SCHEMA: ResponseSchema = {
  type: SchemaType.ARRAY,
  items: {
    type: SchemaType.OBJECT,
    properties: {
      id: { type: SchemaType.STRING },
      question: { type: SchemaType.STRING },
      options: {
        type: SchemaType.ARRAY,
        items: { type: SchemaType.STRING },
      },
      correctOptionIndex: { type: SchemaType.NUMBER },
      explanation: { type: SchemaType.STRING },
      concept: { type: SchemaType.STRING },
    },
    required: ['id', 'question', 'options', 'correctOptionIndex', 'explanation', 'concept'],
  },
};

export const FOLLOWUP_QUESTION_SCHEMA: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    id: { type: SchemaType.STRING },
    question: { type: SchemaType.STRING },
    category: { type: SchemaType.STRING },
    questionType: {
      type: SchemaType.STRING,
      format: 'enum',
      enum: ['verbal', 'coding'],
    },
    expectedKeyPoints: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
  },
  required: ['id', 'question', 'category', 'expectedKeyPoints'],
};

export const INTERVIEW_QUESTIONS_SCHEMA: ResponseSchema = {
  type: SchemaType.ARRAY,
  items: FOLLOWUP_QUESTION_SCHEMA,
};

export const SESSION_EVALUATION_SCHEMA: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    perQuestionScores: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          questionId: { type: SchemaType.STRING },
          technicalAccuracyScore: { type: SchemaType.NUMBER },
          completenessScore: { type: SchemaType.NUMBER },
          communicationClarityScore: { type: SchemaType.NUMBER },
          note: { type: SchemaType.STRING },
        },
        required: [
          'questionId',
          'technicalAccuracyScore',
          'completenessScore',
          'communicationClarityScore',
          'note',
        ],
      },
    },
    keyStrengths: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
    areasToImprove: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
    detailedFeedback: { type: SchemaType.STRING },
    detectedWeaknesses: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          topic: { type: SchemaType.STRING },
          category: { type: SchemaType.STRING },
          description: { type: SchemaType.STRING },
          severity: {
            type: SchemaType.STRING,
            format: 'enum',
            enum: ['low', 'medium', 'high'],
          },
        },
        required: ['topic', 'category', 'description', 'severity'],
      },
    },
  },
  required: [
    'perQuestionScores',
    'keyStrengths',
    'areasToImprove',
    'detailedFeedback',
    'detectedWeaknesses',
  ],
};
