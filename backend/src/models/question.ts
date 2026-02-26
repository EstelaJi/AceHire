// 问题类型定义
export type QuestionLevel = 'easy' | 'medium' | 'hard';
export type QuestionType = 'behavior' | 'technical' | 'product' | 'system design';

// 问题接口
export interface Question {
  id: number;
  question: string;
  level: QuestionLevel;
  type: QuestionType;
  industry?: string;
  explanation: string;
  examples: string[];
  created_at?: Date;
  updated_at?: Date;
}

// 创建问题请求接口
export interface CreateQuestionRequest {
  question: string;
  level: QuestionLevel;
  type: QuestionType;
  industry?: string;
  explanation: string;
  examples: string[];
}

// 更新问题请求接口
export interface UpdateQuestionRequest {
  question?: string;
  level?: QuestionLevel;
  type?: QuestionType;
  industry?: string;
  explanation?: string;
  examples?: string[];
}

// 查询参数接口
export interface QuestionQueryParams {
  level?: QuestionLevel;
  type?: QuestionType;
  industry?: string;
  page?: number;
  limit?: number;
}

// 数据库原始行类型
export interface QuestionRow {
  id: number;
  question: string;
  level: QuestionLevel;
  type: QuestionType;
  industry: string | null;
  explanation: string;
  created_at: Date;
  updated_at: Date;
}

export interface QuestionExampleRow {
  id: number;
  question_id: number;
  content: string;
  sort_order: number;
}
