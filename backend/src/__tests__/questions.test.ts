import { QuestionService } from '../services/questionService';
import { Pool } from 'pg';
import { Question, CreateQuestionDTO } from '../models/question';

interface MockQueryResult {
  rows?: unknown[];
  rowCount?: number | null;
}

jest.mock('pg', () => {
  const mPool = {
    query: jest.fn<Promise<MockQueryResult>, [string, unknown[]]>(),
    connect: jest.fn(),
    end: jest.fn(),
    on: jest.fn(),
  };
  return { Pool: jest.fn(() => mPool) };
});

describe('QuestionService', () => {
  let questionService: QuestionService;
  let mockPool: { query: jest.Mock<Promise<MockQueryResult>, [string, unknown[]]> };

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
    mockPool = new Pool() as unknown as { query: jest.Mock<Promise<MockQueryResult>, [string, unknown[]]> };
    questionService = new QuestionService(mockPool as unknown as Pool);
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('should return all questions without filter', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [mockQuestion] });

      const result = await questionService.getAll();

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT * FROM questions'),
        []
      );
      expect(result).toHaveLength(1);
      expect(result[0].question).toBe('Test question');
    });

    it('should filter questions by level', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      await questionService.getAll({ level: 'easy' });

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('level = $1'),
        ['easy']
      );
    });

    it('should filter questions by type', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      await questionService.getAll({ type: 'technical' });

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('type = $1'),
        ['technical']
      );
    });

    it('should filter questions by industry', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      await questionService.getAll({ industry: 'software' });

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('industry = $1'),
        ['software']
      );
    });

    it('should apply multiple filters', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      await questionService.getAll({ level: 'easy', type: 'behavior' });

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('level = $1'),
        expect.arrayContaining(['easy', 'behavior'])
      );
    });
  });

  describe('getById', () => {
    it('should return question when found', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [mockQuestion] });

      const result = await questionService.getById(1);

      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM questions WHERE id = $1',
        [1]
      );
      expect(result).not.toBeNull();
      expect(result?.id).toBe(1);
      expect(result?.question).toBe('Test question');
    });

    it('should return null when not found', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      const result = await questionService.getById(999);

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create a new question', async () => {
      const dto: CreateQuestionDTO = {
        question: 'New question',
        level: 'medium',
        type: 'technical',
        industry: 'software',
        explanation: 'New explanation',
        examples: ['example1', 'example2'],
      };
      
      mockPool.query.mockResolvedValueOnce({ 
        rows: [{ ...mockQuestion, ...dto, id: 1 }] 
      });

      const result = await questionService.create(dto);

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO questions'),
        expect.arrayContaining([dto.question, dto.level, dto.type])
      );
      expect(result.question).toBe(dto.question);
      expect(result.level).toBe(dto.level);
    });

    it('should handle null industry', async () => {
      const dto: CreateQuestionDTO = {
        question: 'New question',
        level: 'easy',
        type: 'behavior',
        explanation: 'Explanation',
        examples: ['example'],
      };
      
      mockPool.query.mockResolvedValueOnce({ 
        rows: [{ ...mockQuestion, industry: null }] 
      });

      const result = await questionService.create(dto);

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining([null])
      );
      expect(result.industry).toBeNull();
    });
  });

  describe('update', () => {
    it('should update an existing question', async () => {
      const updatedQuestion = { ...mockQuestion, question: 'Updated question' };
      mockPool.query.mockResolvedValueOnce({ rows: [updatedQuestion] });

      const result = await questionService.update(1, { question: 'Updated question' });

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE questions'),
        expect.arrayContaining(['Updated question'])
      );
      expect(result?.question).toBe('Updated question');
    });

    it('should update multiple fields', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [mockQuestion] });

      await questionService.update(1, { 
        question: 'Updated', 
        level: 'hard',
        type: 'system design'
      });

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE questions'),
        expect.arrayContaining(['Updated', 'hard', 'system design'])
      );
    });

    it('should return null when question not found', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      const result = await questionService.update(999, { question: 'Updated' });

      expect(result).toBeNull();
    });

    it('should return existing question when no fields to update', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [mockQuestion] });

      const result = await questionService.update(1, {});

      expect(result?.id).toBe(1);
    });
  });

  describe('delete', () => {
    it('should delete a question and return true', async () => {
      mockPool.query.mockResolvedValueOnce({ rowCount: 1 });

      const result = await questionService.delete(1);

      expect(mockPool.query).toHaveBeenCalledWith(
        'DELETE FROM questions WHERE id = $1',
        [1]
      );
      expect(result).toBe(true);
    });

    it('should return false when question not found', async () => {
      mockPool.query.mockResolvedValueOnce({ rowCount: 0 });

      const result = await questionService.delete(999);

      expect(result).toBe(false);
    });

    it('should handle null rowCount', async () => {
      mockPool.query.mockResolvedValueOnce({ rowCount: null });

      const result = await questionService.delete(1);

      expect(result).toBe(false);
    });
  });
});
