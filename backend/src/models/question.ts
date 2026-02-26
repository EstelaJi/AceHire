export type QuestionLevel = 'easy' | 'medium' | 'hard';
export type QuestionType = 'behavior' | 'technical' | 'product' | 'system design';

export interface Question {
  id: number;
  question: string;
  level: QuestionLevel;
  type: QuestionType;
  industry: string | null;
  explanation: string;
  examples: string[];
  created_at: Date;
  updated_at: Date;
}

export interface CreateQuestionDTO {
  question: string;
  level: QuestionLevel;
  type: QuestionType;
  industry?: string;
  explanation: string;
  examples: string[];
}

export interface QuestionFilter {
  level?: QuestionLevel;
  type?: QuestionType;
  industry?: string;
}
