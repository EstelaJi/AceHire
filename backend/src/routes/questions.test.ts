import request from 'supertest';
import express, { Application } from 'express';
import { Pool } from 'pg';
import { createQuestionRouter } from '../routes/questions';
import { Question, QuestionLevel, QuestionType, QuestionRepository } from '../db/questionRepository';

jest.mock('../db/questionRepository');

function createMockQuestion(overrides: Partial<Question> = {}): Question {
  return {
    id: '123e4567-e89b-12d3-a456-426614174000',
    question: 'Test question?',
    level: 'easy' as QuestionLevel,
    type: 'behavior' as QuestionType,
    explanation: 'Test explanation.',
    examples: [],
    created_at: new Date(),
    updated_at: new Date(),
    ...overrides
  };
}

describe('POST /api/questions', () => {
  let app: Application;
  let mockPool: jest.Mocked<Pool>;
  let mockRepo: jest.Mocked<QuestionRepository>;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    mockPool = {} as jest.Mocked<Pool>;
    
    mockRepo = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    } as unknown as jest.Mocked<QuestionRepository>;
    
    (QuestionRepository as jest.Mock).mockImplementation(() => mockRepo);
    
    const questionRouter = createQuestionRouter(mockPool);
    app.use('/api/questions', questionRouter);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Success cases', () => {
    it('should create a new question with valid data', async () => {
      const newQuestion = createMockQuestion({
        question: 'What is your greatest strength?',
        level: 'easy',
        type: 'behavior',
        industry: 'tech',
        explanation: 'This question assesses self-awareness.',
        examples: ['Example answer 1', 'Example answer 2']
      });

      mockRepo.create.mockResolvedValue(newQuestion);

      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 'What is your greatest strength?',
          level: 'easy',
          type: 'behavior',
          industry: 'tech',
          explanation: 'This question assesses self-awareness.',
          examples: ['Example answer 1', 'Example answer 2']
        });

      expect(response.status).toBe(201);
      expect(mockRepo.create).toHaveBeenCalled();
    });

    it('should create a question without optional industry field', async () => {
      const newQuestion = createMockQuestion({
        question: 'Tell me about yourself?',
        level: 'medium',
        type: 'behavior',
        industry: undefined,
        explanation: 'Classic opening question.',
        examples: ['Example answer']
      });

      mockRepo.create.mockResolvedValue(newQuestion);

      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 'Tell me about yourself?',
          level: 'medium',
          type: 'behavior',
          explanation: 'Classic opening question.',
          examples: ['Example answer']
        });

      expect(response.status).toBe(201);
      expect(mockRepo.create).toHaveBeenCalled();
    });

    it('should create a technical type question', async () => {
      const newQuestion = createMockQuestion({
        question: 'Explain REST API?',
        level: 'medium',
        type: 'technical',
        industry: 'software',
        explanation: 'Tests understanding of web services.',
        examples: ['REST stands for Representational State Transfer']
      });

      mockRepo.create.mockResolvedValue(newQuestion);

      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 'Explain REST API?',
          level: 'medium',
          type: 'technical',
          industry: 'software',
          explanation: 'Tests understanding of web services.',
          examples: ['REST stands for Representational State Transfer']
        });

      expect(response.status).toBe(201);
    });

    it('should create a product type question', async () => {
      const newQuestion = createMockQuestion({
        question: 'How would you improve our product?',
        level: 'hard',
        type: 'product',
        industry: 'tech',
        explanation: 'Tests product thinking.',
        examples: ['Consider user pain points']
      });

      mockRepo.create.mockResolvedValue(newQuestion);

      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 'How would you improve our product?',
          level: 'hard',
          type: 'product',
          industry: 'tech',
          explanation: 'Tests product thinking.',
          examples: ['Consider user pain points']
        });

      expect(response.status).toBe(201);
    });

    it('should create a system design type question', async () => {
      const newQuestion = createMockQuestion({
        question: 'Design Twitter?',
        level: 'hard',
        type: 'system design',
        industry: 'tech',
        explanation: 'Tests system design skills.',
        examples: ['Consider scalability']
      });

      mockRepo.create.mockResolvedValue(newQuestion);

      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 'Design Twitter?',
          level: 'hard',
          type: 'system design',
          industry: 'tech',
          explanation: 'Tests system design skills.',
          examples: ['Consider scalability']
        });

      expect(response.status).toBe(201);
    });

    it('should create a question with empty examples array', async () => {
      const newQuestion = createMockQuestion({
        question: 'Test question?',
        level: 'easy',
        type: 'behavior',
        explanation: 'Test explanation.',
        examples: []
      });

      mockRepo.create.mockResolvedValue(newQuestion);

      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 'Test question?',
          level: 'easy',
          type: 'behavior',
          explanation: 'Test explanation.',
          examples: []
        });

      expect(response.status).toBe(201);
    });
  });

  describe('Validation errors - required fields', () => {
    it('should return 400 when question text is missing', async () => {
      const response = await request(app)
        .post('/api/questions')
        .send({
          level: 'easy',
          type: 'behavior',
          explanation: 'Some explanation.',
          examples: []
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Question text is required');
      expect(mockRepo.create).not.toHaveBeenCalled();
    });

    it('should return 400 when question text is not a string', async () => {
      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 12345,
          level: 'easy',
          type: 'behavior',
          explanation: 'Some explanation.',
          examples: []
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Question text is required');
      expect(mockRepo.create).not.toHaveBeenCalled();
    });

    it('should return 400 when question text is empty string', async () => {
      const response = await request(app)
        .post('/api/questions')
        .send({
          question: '',
          level: 'easy',
          type: 'behavior',
          explanation: 'Some explanation.',
          examples: []
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Question text is required');
      expect(mockRepo.create).not.toHaveBeenCalled();
    });

    it('should return 400 when level is missing', async () => {
      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 'Test question?',
          type: 'behavior',
          explanation: 'Some explanation.',
          examples: []
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Valid level (easy, medium, hard) is required');
      expect(mockRepo.create).not.toHaveBeenCalled();
    });

    it('should return 400 when type is missing', async () => {
      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 'Test question?',
          level: 'easy',
          explanation: 'Some explanation.',
          examples: []
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Valid type (behavior, technical, product, system design) is required');
      expect(mockRepo.create).not.toHaveBeenCalled();
    });

    it('should return 400 when explanation is missing', async () => {
      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 'Test question?',
          level: 'easy',
          type: 'behavior',
          examples: []
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Explanation is required');
      expect(mockRepo.create).not.toHaveBeenCalled();
    });

    it('should return 400 when explanation is not a string', async () => {
      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 'Test question?',
          level: 'easy',
          type: 'behavior',
          explanation: 123,
          examples: []
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Explanation is required');
      expect(mockRepo.create).not.toHaveBeenCalled();
    });
  });

  describe('Validation errors - invalid enum values', () => {
    it('should return 400 when level is invalid', async () => {
      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 'Test question?',
          level: 'expert',
          type: 'behavior',
          explanation: 'Some explanation.',
          examples: []
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Valid level (easy, medium, hard) is required');
      expect(mockRepo.create).not.toHaveBeenCalled();
    });

    it('should return 400 when type is invalid', async () => {
      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 'Test question?',
          level: 'easy',
          type: 'coding',
          explanation: 'Some explanation.',
          examples: []
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Valid type (behavior, technical, product, system design) is required');
      expect(mockRepo.create).not.toHaveBeenCalled();
    });
  });

  describe('Validation errors - examples field', () => {
    it('should return 400 when examples is not an array', async () => {
      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 'Test question?',
          level: 'easy',
          type: 'behavior',
          explanation: 'Some explanation.',
          examples: 'not an array'
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Examples must be an array');
      expect(mockRepo.create).not.toHaveBeenCalled();
    });

    it('should return 400 when examples is an object', async () => {
      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 'Test question?',
          level: 'easy',
          type: 'behavior',
          explanation: 'Some explanation.',
          examples: { key: 'value' }
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Examples must be an array');
      expect(mockRepo.create).not.toHaveBeenCalled();
    });
  });

  describe('Database errors', () => {
    it('should return 500 when database create fails', async () => {
      mockRepo.create.mockRejectedValue(new Error('Database connection error'));

      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 'Test question?',
          level: 'easy',
          type: 'behavior',
          explanation: 'Some explanation.',
          examples: []
        });

      expect(response.status).toBe(500);
      expect(response.body.error).toBe('Failed to create question');
      expect(response.body.detail).toBe('Database connection error');
    });
  });

  describe('Edge cases', () => {
    it('should handle very long question text', async () => {
      const longQuestion = 'A? '.repeat(1000);
      const newQuestion = createMockQuestion({
        question: longQuestion,
        level: 'easy',
        type: 'behavior',
        explanation: 'Test explanation.',
        examples: []
      });

      mockRepo.create.mockResolvedValue(newQuestion);

      const response = await request(app)
        .post('/api/questions')
        .send({
          question: longQuestion,
          level: 'easy',
          type: 'behavior',
          explanation: 'Test explanation.',
          examples: []
        });

      expect(response.status).toBe(201);
    });

    it('should handle special characters in question', async () => {
      const newQuestion = createMockQuestion({
        question: 'What is O(n²) & O(1)? Special chars: @#$%^&*()',
        level: 'medium',
        type: 'technical',
        explanation: 'Complexity question.',
        examples: ['O(n) = linear']
      });

      mockRepo.create.mockResolvedValue(newQuestion);

      const response = await request(app)
        .post('/api/questions')
        .send({
          question: 'What is O(n²) & O(1)? Special chars: @#$%^&*()',
          level: 'medium',
          type: 'technical',
          explanation: 'Complexity question.',
          examples: ['O(n) = linear']
        });

      expect(response.status).toBe(201);
    });

    it('should handle unicode in question', async () => {
      const newQuestion = createMockQuestion({
        question: '描述一下你自己？(Describe yourself?)',
        level: 'easy',
        type: 'behavior',
        explanation: 'Multilingual support.',
        examples: ['例子 (Example)']
      });

      mockRepo.create.mockResolvedValue(newQuestion);

      const response = await request(app)
        .post('/api/questions')
        .send({
          question: '描述一下你自己？(Describe yourself?)',
          level: 'easy',
          type: 'behavior',
          explanation: 'Multilingual support.',
          examples: ['例子 (Example)']
        });

      expect(response.status).toBe(201);
    });
  });
});
