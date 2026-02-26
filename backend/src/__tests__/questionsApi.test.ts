import request from 'supertest';
import express, { Express } from 'express';
import { createQuestionsRouter } from '../routes/questions';
import { QuestionService } from '../services/questionService';
import { Pool } from 'pg';
import { Question } from '../models/question';

jest.mock('../services/questionService');

describe('Questions API', () => {
  let app: Express;
  let mockQuestionService: jest.Mocked<QuestionService>;

  const mockQuestion: Question = {
    id: 1,
    question: 'Test question',
    level: 'easy',
    type: 'behavior',
    industry: 'software',
    explanation: 'Test explanation',
    examples: ['example1', 'example2'],
    created_at: new Date('2024-01-01'),
    updated_at: new Date('2024-01-01'),
  };

  beforeEach(() => {
    const mockPool = new Pool();
    mockQuestionService = new QuestionService(mockPool) as jest.Mocked<QuestionService>;
    
    app = express();
    app.use(express.json());
    app.use('/api/questions', createQuestionsRouter(mockQuestionService));
  });

  describe('GET /api/questions', () => {
    it('should return all questions', async () => {
      mockQuestionService.getAll.mockResolvedValueOnce([mockQuestion]);

      const response = await request(app)
        .get('/api/questions')
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].question).toBe('Test question');
    });

    it('should filter by level', async () => {
      mockQuestionService.getAll.mockResolvedValueOnce([mockQuestion]);

      await request(app)
        .get('/api/questions?level=easy')
        .expect(200);

      expect(mockQuestionService.getAll).toHaveBeenCalledWith({ level: 'easy' });
    });

    it('should filter by type', async () => {
      mockQuestionService.getAll.mockResolvedValueOnce([mockQuestion]);

      await request(app)
        .get('/api/questions?type=behavior')
        .expect(200);

      expect(mockQuestionService.getAll).toHaveBeenCalledWith({ type: 'behavior' });
    });

    it('should ignore invalid filter values', async () => {
      mockQuestionService.getAll.mockResolvedValueOnce([]);

      await request(app)
        .get('/api/questions?level=invalid&type=invalid')
        .expect(200);

      expect(mockQuestionService.getAll).toHaveBeenCalledWith({});
    });
  });

  describe('GET /api/questions/:id', () => {
    it('should return a question by id', async () => {
      mockQuestionService.getById.mockResolvedValueOnce(mockQuestion);

      const response = await request(app)
        .get('/api/questions/1')
        .expect(200);

      expect(response.body.id).toBe(1);
      expect(response.body.question).toBe('Test question');
    });

    it('should return 404 when not found', async () => {
      mockQuestionService.getById.mockResolvedValueOnce(null);

      await request(app)
        .get('/api/questions/999')
        .expect(404);
    });

    it('should return 400 for invalid id', async () => {
      await request(app)
        .get('/api/questions/invalid')
        .expect(400);
    });
  });

  describe('POST /api/questions', () => {
    const validDto = {
      question: 'New question',
      level: 'easy' as const,
      type: 'behavior' as const,
      industry: 'software',
      explanation: 'Explanation',
      examples: ['example1', 'example2'],
    };

    it('should create a new question', async () => {
      mockQuestionService.create.mockResolvedValueOnce({ ...mockQuestion, ...validDto } as Question);

      const response = await request(app)
        .post('/api/questions')
        .send(validDto)
        .expect(201);

      expect(response.body.question).toBe(validDto.question);
    });

    it('should return 400 when missing required fields', async () => {
      await request(app)
        .post('/api/questions')
        .send({ question: 'Test' })
        .expect(400);
    });

    it('should return 400 for invalid level', async () => {
      await request(app)
        .post('/api/questions')
        .send({ ...validDto, level: 'invalid' })
        .expect(400);
    });

    it('should return 400 for invalid type', async () => {
      await request(app)
        .post('/api/questions')
        .send({ ...validDto, type: 'invalid' })
        .expect(400);
    });

    it('should return 400 for empty examples', async () => {
      await request(app)
        .post('/api/questions')
        .send({ ...validDto, examples: [] })
        .expect(400);
    });

    it('should return 400 when examples is not an array', async () => {
      await request(app)
        .post('/api/questions')
        .send({ ...validDto, examples: 'not an array' })
        .expect(400);
    });
  });

  describe('PUT /api/questions/:id', () => {
    it('should update a question', async () => {
      mockQuestionService.update.mockResolvedValueOnce({
        ...mockQuestion,
        question: 'Updated question'
      });

      const response = await request(app)
        .put('/api/questions/1')
        .send({ question: 'Updated question' })
        .expect(200);

      expect(response.body.question).toBe('Updated question');
    });

    it('should return 404 when not found', async () => {
      mockQuestionService.update.mockResolvedValueOnce(null);

      await request(app)
        .put('/api/questions/999')
        .send({ question: 'Updated' })
        .expect(404);
    });

    it('should return 400 for invalid id', async () => {
      await request(app)
        .put('/api/questions/invalid')
        .send({ question: 'Updated' })
        .expect(400);
    });

    it('should return 400 for invalid level', async () => {
      await request(app)
        .put('/api/questions/1')
        .send({ level: 'invalid' })
        .expect(400);
    });
  });

  describe('DELETE /api/questions/:id', () => {
    it('should delete a question', async () => {
      mockQuestionService.delete.mockResolvedValueOnce(true);

      await request(app)
        .delete('/api/questions/1')
        .expect(204);
    });

    it('should return 404 when not found', async () => {
      mockQuestionService.delete.mockResolvedValueOnce(false);

      await request(app)
        .delete('/api/questions/999')
        .expect(404);
    });

    it('should return 400 for invalid id', async () => {
      await request(app)
        .delete('/api/questions/invalid')
        .expect(400);
    });
  });
});
