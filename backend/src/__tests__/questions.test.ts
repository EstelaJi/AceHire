import request from 'supertest';
import express from 'express';
import cors from 'cors';
import questionsRouter from '../routes/questions';
import { initTestDatabase, clearTestDatabase, closeTestDatabase } from './testDb';
import { QuestionService } from '../services/questionService';

// Mock the pool to use test database
jest.mock('../db/init', () => {
  const { testPool } = require('./testDb');
  return {
    pool: testPool,
    initDatabase: jest.fn(),
    seedQuestions: jest.fn()
  };
});

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/questions', questionsRouter);

describe('Questions API', () => {
  beforeAll(async () => {
    await initTestDatabase();
  });

  afterAll(async () => {
    await closeTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  describe('POST /api/questions', () => {
    it('should create a new question successfully', async () => {
      const newQuestion = {
        question: 'What is your greatest strength?',
        level: 'easy',
        type: 'behavior',
        industry: 'software',
        explanation: 'This question assesses self-awareness and ability to articulate personal strengths.',
        examples: [
          'My greatest strength is my ability to learn quickly. In my previous role, I had to pick up a new programming language within two weeks to meet a project deadline.',
          'I believe my greatest strength is my attention to detail. I always double-check my work to ensure accuracy.'
        ]
      };

      const response = await request(app)
        .post('/api/questions')
        .send(newQuestion)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        question: newQuestion.question,
        level: newQuestion.level,
        type: newQuestion.type,
        industry: newQuestion.industry,
        explanation: newQuestion.explanation,
        examples: newQuestion.examples
      });
      expect(response.body.data.id).toBeDefined();
      expect(response.body.data.created_at).toBeDefined();
      expect(response.body.data.updated_at).toBeDefined();
    });

    it('should create a question without optional industry field', async () => {
      const newQuestion = {
        question: 'Explain the concept of closures in JavaScript.',
        level: 'medium',
        type: 'technical',
        explanation: 'This tests understanding of JavaScript scope and closures.',
        examples: [
          'A closure is the combination of a function bundled together with references to its surrounding state.',
          'Closures give you access to an outer function\'s scope from an inner function.'
        ]
      };

      const response = await request(app)
        .post('/api/questions')
        .send(newQuestion)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.industry).toBeNull();
    });

    it('should return 400 if question is missing', async () => {
      const invalidQuestion = {
        level: 'easy',
        type: 'behavior',
        explanation: 'Some explanation',
        examples: ['Example 1']
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidQuestion)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
      expect(response.body.details).toContain('Question is required and must be a non-empty string');
    });

    it('should return 400 if question is empty string', async () => {
      const invalidQuestion = {
        question: '   ',
        level: 'easy',
        type: 'behavior',
        explanation: 'Some explanation',
        examples: ['Example 1']
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidQuestion)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.details).toContain('Question is required and must be a non-empty string');
    });

    it('should return 400 if level is invalid', async () => {
      const invalidQuestion = {
        question: 'Valid question?',
        level: 'invalid-level',
        type: 'behavior',
        explanation: 'Some explanation',
        examples: ['Example 1']
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidQuestion)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.details).toContain('Level must be one of: easy, medium, hard');
    });

    it('should return 400 if type is invalid', async () => {
      const invalidQuestion = {
        question: 'Valid question?',
        level: 'easy',
        type: 'invalid-type',
        explanation: 'Some explanation',
        examples: ['Example 1']
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidQuestion)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.details).toContain('Type must be one of: behavior, technical, product, system design');
    });

    it('should return 400 if explanation is missing', async () => {
      const invalidQuestion = {
        question: 'Valid question?',
        level: 'easy',
        type: 'behavior',
        examples: ['Example 1']
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidQuestion)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.details).toContain('Explanation is required and must be a non-empty string');
    });

    it('should return 400 if examples is empty array', async () => {
      const invalidQuestion = {
        question: 'Valid question?',
        level: 'easy',
        type: 'behavior',
        explanation: 'Some explanation',
        examples: []
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidQuestion)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.details).toContain('Examples must be a non-empty array of strings');
    });

    it('should return 400 if examples contains empty strings', async () => {
      const invalidQuestion = {
        question: 'Valid question?',
        level: 'easy',
        type: 'behavior',
        explanation: 'Some explanation',
        examples: ['Valid example', '   ', 'Another valid']
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidQuestion)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.details).toContain('All examples must be non-empty strings');
    });

    it('should trim whitespace from question, explanation, and examples', async () => {
      const newQuestion = {
        question: '  What is your greatest strength?  ',
        level: 'easy',
        type: 'behavior',
        explanation: '  This question assesses self-awareness.  ',
        examples: ['  Example with whitespace  ', '  Another example  ']
      };

      const response = await request(app)
        .post('/api/questions')
        .send(newQuestion)
        .expect(201);

      expect(response.body.data.question).toBe('What is your greatest strength?');
      expect(response.body.data.explanation).toBe('This question assesses self-awareness.');
      expect(response.body.data.examples).toEqual(['Example with whitespace', 'Another example']);
    });
  });

  describe('GET /api/questions', () => {
    beforeEach(async () => {
      // Seed some test data
      const service = new QuestionService();
      await service.createQuestion({
        question: 'Easy behavior question?',
        level: 'easy',
        type: 'behavior',
        explanation: 'Easy behavior explanation',
        examples: ['Example 1']
      });
      await service.createQuestion({
        question: 'Hard technical question?',
        level: 'hard',
        type: 'technical',
        explanation: 'Hard technical explanation',
        examples: ['Example 1', 'Example 2']
      });
      await service.createQuestion({
        question: 'Medium product question?',
        level: 'medium',
        type: 'product',
        industry: 'software',
        explanation: 'Medium product explanation',
        examples: ['Example 1']
      });
    });

    it('should return all questions', async () => {
      const response = await request(app)
        .get('/api/questions')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(3);
    });

    it('should filter questions by level', async () => {
      const response = await request(app)
        .get('/api/questions?level=easy')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].level).toBe('easy');
    });

    it('should filter questions by type', async () => {
      const response = await request(app)
        .get('/api/questions?type=technical')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].type).toBe('technical');
    });

    it('should filter questions by multiple criteria', async () => {
      // Add another easy behavior question
      const service = new QuestionService();
      await service.createQuestion({
        question: 'Another easy behavior question?',
        level: 'easy',
        type: 'behavior',
        explanation: 'Another explanation',
        examples: ['Example 1']
      });

      const response = await request(app)
        .get('/api/questions?level=easy&type=behavior')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.data.every((q: { level: string; type: string }) => q.level === 'easy' && q.type === 'behavior')).toBe(true);
    });

    it('should return empty array when no questions match filters', async () => {
      const response = await request(app)
        .get('/api/questions?level=hard&type=behavior')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(0);
    });
  });

  describe('GET /api/questions/:id', () => {
    it('should return a question by id', async () => {
      const service = new QuestionService();
      const created = await service.createQuestion({
        question: 'Test question?',
        level: 'easy',
        type: 'behavior',
        explanation: 'Test explanation',
        examples: ['Example 1']
      });

      const response = await request(app)
        .get(`/api/questions/${created.id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(created.id);
      expect(response.body.data.question).toBe('Test question?');
    });

    it('should return 404 for non-existent question', async () => {
      const response = await request(app)
        .get('/api/questions/99999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Question not found');
    });

    it('should return 400 for invalid id', async () => {
      const response = await request(app)
        .get('/api/questions/invalid')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid question ID');
    });
  });

  describe('GET /api/questions/filters', () => {
    beforeEach(async () => {
      const service = new QuestionService();
      await service.createQuestion({
        question: 'Question 1?',
        level: 'easy',
        type: 'behavior',
        industry: 'software',
        explanation: 'Explanation 1',
        examples: ['Example 1']
      });
      await service.createQuestion({
        question: 'Question 2?',
        level: 'hard',
        type: 'technical',
        industry: 'product',
        explanation: 'Explanation 2',
        examples: ['Example 1']
      });
    });

    it('should return available filter options', async () => {
      const response = await request(app)
        .get('/api/questions/filters')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.levels).toContain('easy');
      expect(response.body.data.levels).toContain('hard');
      expect(response.body.data.types).toContain('behavior');
      expect(response.body.data.types).toContain('technical');
      expect(response.body.data.industries).toContain('software');
      expect(response.body.data.industries).toContain('product');
    });
  });

  describe('PUT /api/questions/:id', () => {
    it('should update a question successfully', async () => {
      const service = new QuestionService();
      const created = await service.createQuestion({
        question: 'Original question?',
        level: 'easy',
        type: 'behavior',
        explanation: 'Original explanation',
        examples: ['Original example']
      });

      const updateData = {
        question: 'Updated question?',
        level: 'hard',
        explanation: 'Updated explanation'
      };

      const response = await request(app)
        .put(`/api/questions/${created.id}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.question).toBe('Updated question?');
      expect(response.body.data.level).toBe('hard');
      expect(response.body.data.explanation).toBe('Updated explanation');
      // Fields not updated should remain the same
      expect(response.body.data.type).toBe('behavior');
      expect(response.body.data.examples).toEqual(['Original example']);
    });

    it('should return 404 for non-existent question', async () => {
      const response = await request(app)
        .put('/api/questions/99999')
        .send({ question: 'Updated?' })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Question not found');
    });

    it('should return 400 for invalid level', async () => {
      const service = new QuestionService();
      const created = await service.createQuestion({
        question: 'Test question?',
        level: 'easy',
        type: 'behavior',
        explanation: 'Test explanation',
        examples: ['Example 1']
      });

      const response = await request(app)
        .put(`/api/questions/${created.id}`)
        .send({ level: 'invalid' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.details).toContain('Level must be one of: easy, medium, hard');
    });
  });

  describe('DELETE /api/questions/:id', () => {
    it('should delete a question successfully', async () => {
      const service = new QuestionService();
      const created = await service.createQuestion({
        question: 'Question to delete?',
        level: 'easy',
        type: 'behavior',
        explanation: 'Explanation',
        examples: ['Example 1']
      });

      const deleteResponse = await request(app)
        .delete(`/api/questions/${created.id}`)
        .expect(200);

      expect(deleteResponse.body.success).toBe(true);
      expect(deleteResponse.body.message).toBe('Question deleted successfully');

      // Verify question is deleted
      const getResponse = await request(app)
        .get(`/api/questions/${created.id}`)
        .expect(404);

      expect(getResponse.body.success).toBe(false);
    });

    it('should return 404 for non-existent question', async () => {
      const response = await request(app)
        .delete('/api/questions/99999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Question not found');
    });
  });
});
