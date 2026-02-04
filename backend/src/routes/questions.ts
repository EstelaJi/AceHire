import { Router, Request, Response } from 'express';
import { questionService, CreateQuestionInput } from '../services/questionService';

const router = Router();

// GET /api/questions - Get all questions with optional filters
router.get('/', async (req: Request, res: Response) => {
    try {
        const { level, type, industry } = req.query;
        const filters = {
            level: level as string | undefined,
            type: type as string | undefined,
            industry: industry as string | undefined
        };

        const questions = await questionService.getAllQuestions(filters);
        res.json({
            success: true,
            data: questions
        });
    } catch (error) {
        console.error('Error fetching questions:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch questions'
        });
    }
});

// GET /api/questions/filters - Get available filter options
router.get('/filters', async (_req: Request, res: Response) => {
    try {
        const [levels, types, industries] = await Promise.all([
            questionService.getLevels(),
            questionService.getTypes(),
            questionService.getIndustries()
        ]);

        res.json({
            success: true,
            data: {
                levels,
                types,
                industries
            }
        });
    } catch (error) {
        console.error('Error fetching filter options:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch filter options'
        });
    }
});

// GET /api/questions/:id - Get a single question by ID
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id, 10);

        if (isNaN(id)) {
            res.status(400).json({
                success: false,
                error: 'Invalid question ID'
            });
            return;
        }

        const question = await questionService.getQuestionById(id);

        if (!question) {
            res.status(404).json({
                success: false,
                error: 'Question not found'
            });
            return;
        }

        res.json({
            success: true,
            data: question
        });
    } catch (error) {
        console.error('Error fetching question:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch question'
        });
    }
});

// POST /api/questions - Create a new question
router.post('/', async (req: Request, res: Response) => {
    try {
        const { question, level, type, industry, explanation, examples } = req.body;

        // Validation
        const errors: string[] = [];

        if (!question || typeof question !== 'string' || question.trim().length === 0) {
            errors.push('Question is required and must be a non-empty string');
        }

        if (!level || !['easy', 'medium', 'hard'].includes(level)) {
            errors.push('Level must be one of: easy, medium, hard');
        }

        if (!type || !['behavior', 'technical', 'product', 'system design'].includes(type)) {
            errors.push('Type must be one of: behavior, technical, product, system design');
        }

        if (!explanation || typeof explanation !== 'string' || explanation.trim().length === 0) {
            errors.push('Explanation is required and must be a non-empty string');
        }

        if (!examples || !Array.isArray(examples) || examples.length === 0) {
            errors.push('Examples must be a non-empty array of strings');
        } else if (!examples.every(ex => typeof ex === 'string' && ex.trim().length > 0)) {
            errors.push('All examples must be non-empty strings');
        }

        if (errors.length > 0) {
            res.status(400).json({
                success: false,
                error: 'Validation failed',
                details: errors
            });
            return;
        }

        const input: CreateQuestionInput = {
            question: question.trim(),
            level,
            type,
            industry: industry?.trim() || undefined,
            explanation: explanation.trim(),
            examples: examples.map((ex: string) => ex.trim())
        };

        const newQuestion = await questionService.createQuestion(input);

        res.status(201).json({
            success: true,
            data: newQuestion
        });
    } catch (error) {
        console.error('Error creating question:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create question'
        });
    }
});

// PUT /api/questions/:id - Update a question
router.put('/:id', async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id, 10);

        if (isNaN(id)) {
            res.status(400).json({
                success: false,
                error: 'Invalid question ID'
            });
            return;
        }

        const { question, level, type, industry, explanation, examples } = req.body;

        // Validation
        const errors: string[] = [];

        if (level !== undefined && !['easy', 'medium', 'hard'].includes(level)) {
            errors.push('Level must be one of: easy, medium, hard');
        }

        if (type !== undefined && !['behavior', 'technical', 'product', 'system design'].includes(type)) {
            errors.push('Type must be one of: behavior, technical, product, system design');
        }

        if (question !== undefined && (typeof question !== 'string' || question.trim().length === 0)) {
            errors.push('Question must be a non-empty string');
        }

        if (explanation !== undefined && (typeof explanation !== 'string' || explanation.trim().length === 0)) {
            errors.push('Explanation must be a non-empty string');
        }

        if (examples !== undefined) {
            if (!Array.isArray(examples) || examples.length === 0) {
                errors.push('Examples must be a non-empty array');
            } else if (!examples.every(ex => typeof ex === 'string' && ex.trim().length > 0)) {
                errors.push('All examples must be non-empty strings');
            }
        }

        if (errors.length > 0) {
            res.status(400).json({
                success: false,
                error: 'Validation failed',
                details: errors
            });
            return;
        }

        const input = {
            ...(question !== undefined && { question: question.trim() }),
            ...(level !== undefined && { level }),
            ...(type !== undefined && { type }),
            ...(industry !== undefined && { industry: industry.trim() || undefined }),
            ...(explanation !== undefined && { explanation: explanation.trim() }),
            ...(examples !== undefined && { examples: examples.map((ex: string) => ex.trim()) })
        };

        const updatedQuestion = await questionService.updateQuestion(id, input);

        if (!updatedQuestion) {
            res.status(404).json({
                success: false,
                error: 'Question not found'
            });
            return;
        }

        res.json({
            success: true,
            data: updatedQuestion
        });
    } catch (error) {
        console.error('Error updating question:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update question'
        });
    }
});

// DELETE /api/questions/:id - Delete a question
router.delete('/:id', async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id, 10);

        if (isNaN(id)) {
            res.status(400).json({
                success: false,
                error: 'Invalid question ID'
            });
            return;
        }

        const deleted = await questionService.deleteQuestion(id);

        if (!deleted) {
            res.status(404).json({
                success: false,
                error: 'Question not found'
            });
            return;
        }

        res.json({
            success: true,
            message: 'Question deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting question:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete question'
        });
    }
});

export default router;
