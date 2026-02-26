import request from 'supertest';
import express from 'express';

// Mock the repository before importing the router
const mockFindAll = jest.fn();
const mockFindById = jest.fn();
const mockCreate = jest.fn();
const mockUpdate = jest.fn();
const mockDelete = jest.fn();
const mockGetIndustries = jest.fn();

jest.mock('../repositories/questionRepository', () => ({
  questionRepository: {
    findAll: mockFindAll,
    findById: mockFindById,
    create: mockCreate,
    update: mockUpdate,
    delete: mockDelete,
    getIndustries: mockGetIndustries,
  },
  QuestionRepository: jest.fn().mockImplementation(() => ({
    findAll: mockFindAll,
    findById: mockFindById,
    create: mockCreate,
    update: mockUpdate,
    delete: mockDelete,
    getIndustries: mockGetIndustries,
  })),
}));

// Import after mocking
import questionsRouter from '../routes/questions';
import { CreateQuestionRequest, Question } from '../models/question';

describe('Questions API', () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/api/questions', questionsRouter);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/questions', () => {
    it('should return all questions with pagination', async () => {
      const mockQuestions: Question[] = [
        {
          id: 1,
          question: 'Test question 1',
          level: 'easy',
          type: 'behavior',
          industry: 'software',
          explanation: 'Test explanation 1',
          examples: ['Example 1'],
        },
        {
          id: 2,
          question: 'Test question 2',
          level: 'medium',
          type: 'technical',
          explanation: 'Test explanation 2',
          examples: ['Example 2', 'Example 3'],
        },
      ];

      mockFindAll.mockResolvedValue({
        questions: mockQuestions,
        total: 2,
      });

      const response = await request(app).get('/api/questions');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination.total).toBe(2);
    });

    it('should filter questions by level', async () => {
      const mockQuestions: Question[] = [
        {
          id: 1,
          question: 'Easy question',
          level: 'easy',
          type: 'behavior',
          explanation: 'Test explanation',
          examples: ['Example'],
        },
      ];

      mockFindAll.mockResolvedValue({
        questions: mockQuestions,
        total: 1,
      });

      const response = await request(app).get('/api/questions?level=easy');

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].level).toBe('easy');
    });

    it('should filter questions by type', async () => {
      const mockQuestions: Question[] = [
        {
          id: 1,
          question: 'Technical question',
          level: 'medium',
          type: 'technical',
          explanation: 'Test explanation',
          examples: ['Example'],
        },
      ];

      mockFindAll.mockResolvedValue({
        questions: mockQuestions,
        total: 1,
      });

      const response = await request(app).get('/api/questions?type=technical');

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].type).toBe('technical');
    });

    it('should handle errors gracefully', async () => {
      mockFindAll.mockRejectedValue(new Error('Database error'));

      const response = await request(app).get('/api/questions');

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Failed to fetch questions');
    });
  });

  describe('GET /api/questions/industries', () => {
    it('should return all industries', async () => {
      const mockIndustries = ['software', 'product', 'general'];

      mockGetIndustries.mockResolvedValue(mockIndustries);

      const response = await request(app).get('/api/questions/industries');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockIndustries);
    });
  });

  describe('GET /api/questions/:id', () => {
    it('should return a single question by id', async () => {
      const mockQuestion: Question = {
        id: 1,
        question: 'Test question',
        level: 'easy',
        type: 'behavior',
        industry: 'software',
        explanation: 'Test explanation',
        examples: ['Example 1', 'Example 2'],
      };

      mockFindById.mockResolvedValue(mockQuestion);

      const response = await request(app).get('/api/questions/1');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(1);
      expect(response.body.data.question).toBe('Test question');
    });

    it('should return 404 for non-existent question', async () => {
      mockFindById.mockResolvedValue(null);

      const response = await request(app).get('/api/questions/999');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Question not found');
    });

    it('should return 400 for invalid id', async () => {
      const response = await request(app).get('/api/questions/invalid');

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid question ID');
    });
  });

  describe('POST /api/questions', () => {
    const validQuestionData: CreateQuestionRequest = {
      question: 'What is REST?',
      level: 'medium',
      type: 'technical',
      industry: 'software',
      explanation: 'REST is an architectural style',
      examples: [
        'REST uses HTTP methods like GET, POST, PUT, DELETE',
        'RESTful APIs are stateless and cacheable',
      ],
    };

    it('should create a new question successfully', async () => {
      const createdQuestion: Question = {
        id: 1,
        ...validQuestionData,
      };

      mockCreate.mockResolvedValue(createdQuestion);

      const response = await request(app)
        .post('/api/questions')
        .send(validQuestionData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(1);
      expect(response.body.data.question).toBe(validQuestionData.question);
    });

    it('should return 400 when required fields are missing', async () => {
      const invalidData = {
        level: 'medium',
        type: 'technical',
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Missing required fields');
    });

    it('should return 400 for invalid level', async () => {
      const invalidData = {
        ...validQuestionData,
        level: 'invalid-level',
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid level');
    });

    it('should return 400 for invalid type', async () => {
      const invalidData = {
        ...validQuestionData,
        type: 'invalid-type',
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid type');
    });

    it('should return 400 when examples is not an array', async () => {
      const invalidData = {
        ...validQuestionData,
        examples: 'not an array',
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('examples must be an array');
    });
  });

  describe('PUT /api/questions/:id', () => {
    const updateData = {
      question: 'Updated question',
      level: 'hard',
    };

    it('should update a question successfully', async () => {
      const updatedQuestion: Question = {
        id: 1,
        question: 'Updated question',
        level: 'hard',
        type: 'technical',
        explanation: 'Original explanation',
        examples: ['Example'],
      };

      mockUpdate.mockResolvedValue(updatedQuestion);

      const response = await request(app)
        .put('/api/questions/1')
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.question).toBe('Updated question');
      expect(response.body.data.level).toBe('hard');
    });

    it('should return 404 for non-existent question', async () => {
      mockUpdate.mockResolvedValue(null);

      const response = await request(app)
        .put('/api/questions/999')
        .send(updateData);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Question not found');
    });

    it('should return 400 for invalid id', async () => {
      const response = await request(app)
        .put('/api/questions/invalid')
        .send(updateData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid question ID');
    });

    it('should return 400 for invalid level in update', async () => {
      const response = await request(app)
        .put('/api/questions/1')
        .send({ level: 'invalid' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid level');
    });

    it('should return 400 for invalid type in update', async () => {
      const response = await request(app)
        .put('/api/questions/1')
        .send({ type: 'invalid' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid type');
    });
  });

  describe('DELETE /api/questions/:id', () => {
    it('should delete a question successfully', async () => {
      mockDelete.mockResolvedValue(true);

      const response = await request(app).delete('/api/questions/1');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Question deleted successfully');
    });

    it('should return 404 for non-existent question', async () => {
      mockDelete.mockResolvedValue(false);

      const response = await request(app).delete('/api/questions/999');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Question not found');
    });

    it('should return 400 for invalid id', async () => {
      const response = await request(app).delete('/api/questions/invalid');

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid question ID');
    });
  });
});
