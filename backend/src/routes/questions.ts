import { Router, Request, Response } from 'express';
import { QuestionService } from '../services/questionService';
import { CreateQuestionDTO, QuestionFilter, QuestionLevel, QuestionType } from '../models/question';

const VALID_LEVELS: QuestionLevel[] = ['easy', 'medium', 'hard'];
const VALID_TYPES: QuestionType[] = ['behavior', 'technical', 'product', 'system design'];

export function createQuestionsRouter(questionService: QuestionService): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response) => {
    try {
      const filter: QuestionFilter = {};
      
      if (req.query.level && VALID_LEVELS.includes(req.query.level as QuestionLevel)) {
        filter.level = req.query.level as QuestionLevel;
      }
      if (req.query.type && VALID_TYPES.includes(req.query.type as QuestionType)) {
        filter.type = req.query.type as QuestionType;
      }
      if (req.query.industry) {
        filter.industry = req.query.industry as string;
      }

      const questions = await questionService.getAll(filter);
      res.json(questions);
    } catch (error) {
      console.error('Error fetching questions:', error);
      res.status(500).json({ error: 'Failed to fetch questions' });
    }
  });

  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid question ID' });
      }

      const question = await questionService.getById(id);
      if (!question) {
        return res.status(404).json({ error: 'Question not found' });
      }
      res.json(question);
    } catch (error) {
      console.error('Error fetching question:', error);
      res.status(500).json({ error: 'Failed to fetch question' });
    }
  });

  router.post('/', async (req: Request, res: Response) => {
    try {
      const { question, level, type, industry, explanation, examples } = req.body;

      if (!question || !level || !type || !explanation || !examples) {
        return res.status(400).json({ 
          error: 'Missing required fields: question, level, type, explanation, examples' 
        });
      }

      if (!VALID_LEVELS.includes(level)) {
        return res.status(400).json({ error: 'Invalid level. Must be easy, medium, or hard' });
      }

      if (!VALID_TYPES.includes(type)) {
        return res.status(400).json({ error: 'Invalid type' });
      }

      if (!Array.isArray(examples) || examples.length === 0) {
        return res.status(400).json({ error: 'examples must be a non-empty array' });
      }

      const dto: CreateQuestionDTO = {
        question,
        level,
        type,
        industry,
        explanation,
        examples
      };

      const created = await questionService.create(dto);
      res.status(201).json(created);
    } catch (error) {
      console.error('Error creating question:', error);
      res.status(500).json({ error: 'Failed to create question' });
    }
  });

  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid question ID' });
      }

      const { level, type, examples } = req.body;

      if (level && !VALID_LEVELS.includes(level)) {
        return res.status(400).json({ error: 'Invalid level' });
      }

      if (type && !VALID_TYPES.includes(type)) {
        return res.status(400).json({ error: 'Invalid type' });
      }

      if (examples !== undefined && (!Array.isArray(examples) || examples.length === 0)) {
        return res.status(400).json({ error: 'examples must be a non-empty array' });
      }

      const updated = await questionService.update(id, req.body);
      if (!updated) {
        return res.status(404).json({ error: 'Question not found' });
      }
      res.json(updated);
    } catch (error) {
      console.error('Error updating question:', error);
      res.status(500).json({ error: 'Failed to update question' });
    }
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid question ID' });
      }

      const deleted = await questionService.delete(id);
      if (!deleted) {
        return res.status(404).json({ error: 'Question not found' });
      }
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting question:', error);
      res.status(500).json({ error: 'Failed to delete question' });
    }
  });

  return router;
}
