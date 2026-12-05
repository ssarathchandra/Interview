export interface QuestionDTO {
  id: string;
  question: string;
  category: string;
  questionType?: 'verbal' | 'coding';
  expectedKeyPoints: string[];
  userAnswerTranscript?: string;
}

export interface CreateInterviewDTO {
  title: string;
  role: string;
  experienceLevel: string;
  numberOfQuestions?: number;
  description?: string;
  resumeText?: string;
}
