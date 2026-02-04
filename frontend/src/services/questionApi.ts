import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export interface Question {
  id: number;
  question: string;
  level: 'easy' | 'medium' | 'hard';
  type: 'behavior' | 'technical' | 'product' | 'system design';
  industry?: string;
  explanation: string;
  examples: string[];
  created_at: string;
  updated_at: string;
}

export interface CreateQuestionInput {
  question: string;
  level: 'easy' | 'medium' | 'hard';
  type: 'behavior' | 'technical' | 'product' | 'system design';
  industry?: string;
  explanation: string;
  examples: string[];
}

export interface FilterOptions {
  levels: string[];
  types: string[];
  industries: string[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  details?: string[];
}

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const questionApi = {
  // Get all questions with optional filters
  async getQuestions(filters?: { level?: string; type?: string; industry?: string }): Promise<Question[]> {
    const params = new URLSearchParams();
    if (filters?.level && filters.level !== 'all') params.append('level', filters.level);
    if (filters?.type && filters.type !== 'all') params.append('type', filters.type);
    if (filters?.industry && filters.industry !== 'all') params.append('industry', filters.industry);

    const response = await api.get<ApiResponse<Question[]>>(`/questions?${params.toString()}`);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to fetch questions');
    }
    return response.data.data || [];
  },

  // Get a single question by ID
  async getQuestionById(id: number): Promise<Question> {
    const response = await api.get<ApiResponse<Question>>(`/questions/${id}`);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to fetch question');
    }
    if (!response.data.data) {
      throw new Error('Question not found');
    }
    return response.data.data;
  },

  // Create a new question
  async createQuestion(input: CreateQuestionInput): Promise<Question> {
    const response = await api.post<ApiResponse<Question>>('/questions', input);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to create question');
    }
    if (!response.data.data) {
      throw new Error('Failed to create question');
    }
    return response.data.data;
  },

  // Update a question
  async updateQuestion(id: number, input: Partial<CreateQuestionInput>): Promise<Question> {
    const response = await api.put<ApiResponse<Question>>(`/questions/${id}`, input);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to update question');
    }
    if (!response.data.data) {
      throw new Error('Question not found');
    }
    return response.data.data;
  },

  // Delete a question
  async deleteQuestion(id: number): Promise<void> {
    const response = await api.delete<ApiResponse<void>>(`/questions/${id}`);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to delete question');
    }
  },

  // Get filter options
  async getFilterOptions(): Promise<FilterOptions> {
    const response = await api.get<ApiResponse<FilterOptions>>('/questions/filters');
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to fetch filter options');
    }
    return response.data.data || { levels: [], types: [], industries: [] };
  },
};
