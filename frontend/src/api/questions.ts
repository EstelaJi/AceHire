const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export interface Question {
  id: number;
  question: string;
  level: 'easy' | 'medium' | 'hard';
  type: 'behavior' | 'technical' | 'product' | 'system design';
  industry: string | null;
  explanation: string;
  examples: string[];
  created_at: string;
  updated_at: string;
}

export interface QuestionFilter {
  level?: string;
  type?: string;
  industry?: string;
}

export async function getQuestions(filter?: QuestionFilter): Promise<Question[]> {
  const params = new URLSearchParams();
  if (filter?.level) params.append('level', filter.level);
  if (filter?.type) params.append('type', filter.type);
  if (filter?.industry) params.append('industry', filter.industry);

  const response = await fetch(`${API_BASE_URL}/api/questions?${params.toString()}`);
  if (!response.ok) {
    throw new Error('Failed to fetch questions');
  }
  return response.json();
}

export async function getQuestionById(id: number): Promise<Question> {
  const response = await fetch(`${API_BASE_URL}/api/questions/${id}`);
  if (!response.ok) {
    throw new Error('Failed to fetch question');
  }
  return response.json();
}

export interface CreateQuestionDTO {
  question: string;
  level: 'easy' | 'medium' | 'hard';
  type: 'behavior' | 'technical' | 'product' | 'system design';
  industry?: string;
  explanation: string;
  examples: string[];
}

export async function createQuestion(dto: CreateQuestionDTO): Promise<Question> {
  const response = await fetch(`${API_BASE_URL}/api/questions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dto),
  });
  if (!response.ok) {
    throw new Error('Failed to create question');
  }
  return response.json();
}

export async function updateQuestion(id: number, dto: Partial<CreateQuestionDTO>): Promise<Question> {
  const response = await fetch(`${API_BASE_URL}/api/questions/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dto),
  });
  if (!response.ok) {
    throw new Error('Failed to update question');
  }
  return response.json();
}

export async function deleteQuestion(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/questions/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete question');
  }
}
