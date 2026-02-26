const API_BASE_URL = '/api';

export interface Question {
  id: string;
  question: string;
  level: 'easy' | 'medium' | 'hard';
  type: 'behavior' | 'technical' | 'product' | 'system design';
  industry?: string;
  explanation: string;
  examples: string[];
  created_at?: string;
  updated_at?: string;
}

export interface CreateQuestionRequest {
  question: string;
  level: 'easy' | 'medium' | 'hard';
  type: 'behavior' | 'technical' | 'product' | 'system design';
  industry?: string;
  explanation: string;
  examples?: string[];
}

export interface QuestionFilters {
  level?: string;
  type?: string;
  industry?: string;
}

export async function getQuestions(filters?: QuestionFilters): Promise<Question[]> {
  const params = new URLSearchParams();
  if (filters?.level && filters.level !== 'all') {
    params.append('level', filters.level);
  }
  if (filters?.type && filters.type !== 'all') {
    params.append('type', filters.type);
  }
  if (filters?.industry) {
    params.append('industry', filters.industry);
  }

  const queryString = params.toString() ? `?${params.toString()}` : '';
  const response = await fetch(`${API_BASE_URL}/questions${queryString}`);
  if (!response.ok) {
    throw new Error('Failed to fetch questions');
  }
  return response.json();
}

export async function getQuestionById(id: string): Promise<Question> {
  const response = await fetch(`${API_BASE_URL}/questions/${id}`);
  if (!response.ok) {
    throw new Error('Failed to fetch question');
  }
  return response.json();
}

export async function createQuestion(data: CreateQuestionRequest): Promise<Question> {
  const response = await fetch(`${API_BASE_URL}/questions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Failed to create question' }));
    throw new Error(error.error || 'Failed to create question');
  }
  return response.json();
}
