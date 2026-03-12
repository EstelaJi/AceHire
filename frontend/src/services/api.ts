export interface Question {
  id: string;
  question: string;
  level: 'easy' | 'medium' | 'hard';
  type: 'behavior' | 'technical' | 'product' | 'system design';
  industry?: string;
  explanation: string;
  examples: string[];
  created_at: string;
  updated_at: string;
}

export interface CreateQuestionRequest {
  question: string;
  level: 'easy' | 'medium' | 'hard';
  type: 'behavior' | 'technical' | 'product' | 'system design';
  industry?: string;
  explanation: string;
  examples: string[];
}

const API_BASE_URL = 'http://localhost:4000/api';

class QuestionService {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  async getQuestions(filters?: { level?: string; type?: string }): Promise<Question[]> {
    const params = new URLSearchParams();
    if (filters?.level && filters.level !== 'all') {
      params.append('level', filters.level);
    }
    if (filters?.type && filters.type !== 'all') {
      params.append('type', filters.type);
    }

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await fetch(`${this.baseUrl}/questions${queryString}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch questions: ${response.statusText}`);
    }
    
    return response.json();
  }

  async getQuestionById(id: string): Promise<Question> {
    const response = await fetch(`${this.baseUrl}/questions/${id}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Question not found');
      }
      throw new Error(`Failed to fetch question: ${response.statusText}`);
    }
    
    return response.json();
  }

  async createQuestion(questionData: CreateQuestionRequest): Promise<Question> {
    const response = await fetch(`${this.baseUrl}/questions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(questionData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create question');
    }
    
    return response.json();
  }

  async updateQuestion(id: string, questionData: Partial<CreateQuestionRequest>): Promise<Question> {
    const response = await fetch(`${this.baseUrl}/questions/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(questionData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update question');
    }
    
    return response.json();
  }

  async deleteQuestion(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/questions/${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete question');
    }
  }
}

export const questionService = new QuestionService();
