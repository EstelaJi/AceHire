// API service for backend communication
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export interface Question {
  id: number;
  question: string;
  level: 'easy' | 'medium' | 'hard';
  type: 'behavior' | 'technical' | 'product' | 'system design';
  industry?: string;
  explanation: string;
  examples: string[];
  created_at?: string;
  updated_at?: string;
}

export interface QuestionsResponse {
  success: boolean;
  data: Question[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface QuestionResponse {
  success: boolean;
  data: Question;
}

export interface IndustriesResponse {
  success: boolean;
  data: string[];
}

class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async fetch<T>(url: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${url}`, {
      headers: {
        'Content-Type': 'application/json',
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // Get all questions with optional filters
  async getQuestions(params?: {
    level?: string;
    type?: string;
    industry?: string;
    page?: number;
    limit?: number;
  }): Promise<QuestionsResponse> {
    const queryParams = new URLSearchParams();
    if (params?.level && params.level !== 'all') queryParams.append('level', params.level);
    if (params?.type && params.type !== 'all') queryParams.append('type', params.type);
    if (params?.industry) queryParams.append('industry', params.industry);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const queryString = queryParams.toString();
    return this.fetch<QuestionsResponse>(`/api/questions${queryString ? `?${queryString}` : ''}`);
  }

  // Get a single question by ID
  async getQuestion(id: number): Promise<QuestionResponse> {
    return this.fetch<QuestionResponse>(`/api/questions/${id}`);
  }

  // Get all industries
  async getIndustries(): Promise<IndustriesResponse> {
    return this.fetch<IndustriesResponse>('/api/questions/industries');
  }

  // Create a new question
  async createQuestion(question: Omit<Question, 'id' | 'created_at' | 'updated_at'>): Promise<QuestionResponse> {
    return this.fetch<QuestionResponse>('/api/questions', {
      method: 'POST',
      body: JSON.stringify(question),
    });
  }

  // Update a question
  async updateQuestion(id: number, question: Partial<Question>): Promise<QuestionResponse> {
    return this.fetch<QuestionResponse>(`/api/questions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(question),
    });
  }

  // Delete a question
  async deleteQuestion(id: number): Promise<{ success: boolean; message: string }> {
    return this.fetch<{ success: boolean; message: string }>(`/api/questions/${id}`, {
      method: 'DELETE',
    });
  }
}

export const apiService = new ApiService();
