import { Router, Request, Response } from 'express';
import { Pool } from 'pg';
import { QuestionRepository, QuestionFilters, CreateQuestionRequest } from '../db/questionRepository';

export function createQuestionRouter(pool: Pool) {
  const router = Router();
  const repo = new QuestionRepository(pool);

  router.get('/', async (req: Request, res: Response) => {
    try {
      const filters: QuestionFilters = {};
      if (req.query.level && typeof req.query.level === 'string') {
        const level = req.query.level;
        if (['easy', 'medium', 'hard'].includes(level)) {
          filters.level = level as 'easy' | 'medium' | 'hard';
        }
      }
      if (req.query.type && typeof req.query.type === 'string') {
        const type = req.query.type;
        if (['behavior', 'technical', 'product', 'system design'].includes(type)) {
          filters.type = type as 'behavior' | 'technical' | 'product' | 'system design';
        }
      }
      if (req.query.industry && typeof req.query.industry === 'string') {
        filters.industry = req.query.industry;
      }

      const questions = await repo.findAll(filters);
      res.json(questions);
    } catch (err) {
      console.error('Failed to fetch questions:', err);
      res.status(500).json({ error: 'Failed to fetch questions', detail: (err as Error).message });
    }
  });

  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const question = await repo.findById(id);
      if (!question) {
        res.status(404).json({ error: 'Question not found' });
        return;
      }
      res.json(question);
    } catch (err) {
      console.error('Failed to fetch question:', err);
      res.status(500).json({ error: 'Failed to fetch question', detail: (err as Error).message });
    }
  });

  router.post('/', async (req: Request, res: Response) => {
    try {
      const { question, level, type, industry, explanation, examples } = req.body;

      if (!question || typeof question !== 'string') {
        res.status(400).json({ error: 'Question text is required' });
        return;
      }

      if (!level || !['easy', 'medium', 'hard'].includes(level)) {
        res.status(400).json({ error: 'Valid level (easy, medium, hard) is required' });
        return;
      }

      if (!type || !['behavior', 'technical', 'product', 'system design'].includes(type)) {
        res.status(400).json({ error: 'Valid type (behavior, technical, product, system design) is required' });
        return;
      }

      if (!explanation || typeof explanation !== 'string') {
        res.status(400).json({ error: 'Explanation is required' });
        return;
      }

      if (!Array.isArray(examples)) {
        res.status(400).json({ error: 'Examples must be an array' });
        return;
      }

      const createRequest: CreateQuestionRequest = {
        question,
        level,
        type,
        industry: industry || undefined,
        explanation,
        examples
      };

      const newQuestion = await repo.create(createRequest);
      res.status(201).json(newQuestion);
    } catch (err) {
      console.error('Failed to create question:', err);
      res.status(500).json({ error: 'Failed to create question', detail: (err as Error).message });
    }
  });

  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { question, level, type, industry, explanation, examples } = req.body;

      const existing = await repo.findById(id);
      if (!existing) {
        res.status(404).json({ error: 'Question not found' });
        return;
      }

      if (level && !['easy', 'medium', 'hard'].includes(level)) {
        res.status(400).json({ error: 'Invalid level' });
        return;
      }

      if (type && !['behavior', 'technical', 'product', 'system design'].includes(type)) {
        res.status(400).json({ error: 'Invalid type' });
        return;
      }

      const updated = await repo.update(id, {
        question: question || undefined,
        level: level || undefined,
        type: type || undefined,
        industry: industry || undefined,
        explanation: explanation || undefined,
        examples: examples || undefined
      });

      res.json(updated);
    } catch (err) {
      console.error('Failed to update question:', err);
      res.status(500).json({ error: 'Failed to update question', detail: (err as Error).message });
    }
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const deleted = await repo.delete(id);
      if (!deleted) {
        res.status(404).json({ error: 'Question not found' });
        return;
      }
      res.status(204).send();
    } catch (err) {
      console.error('Failed to delete question:', err);
      res.status(500).json({ error: 'Failed to delete question', detail: (err as Error).message });
    }
  });

  return router;
}
