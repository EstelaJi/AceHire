import { Router, Request, Response } from 'express';
import { questionRepository } from '../repositories/questionRepository';
import {
  CreateQuestionRequest,
  UpdateQuestionRequest,
  QuestionQueryParams,
  QuestionLevel,
  QuestionType,
} from '../models/question';

const router = Router();

// 获取所有问题（支持筛选和分页）
router.get('/', async (req: Request, res: Response) => {
  try {
    const params: QuestionQueryParams = {
      level: req.query.level as QuestionLevel,
      type: req.query.type as QuestionType,
      industry: req.query.industry as string,
      page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
    };

    const result = await questionRepository.findAll(params);

    res.json({
      success: true,
      data: result.questions,
      pagination: {
        total: result.total,
        page: params.page,
        limit: params.limit,
        totalPages: Math.ceil(result.total / (params.limit || 20)),
      },
    });
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch questions',
    });
  }
});

// 获取所有行业列表
router.get('/industries', async (_req: Request, res: Response) => {
  try {
    const industries = await questionRepository.getIndustries();
    res.json({
      success: true,
      data: industries,
    });
  } catch (error) {
    console.error('Error fetching industries:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch industries',
    });
  }
});

// 获取单个问题
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: 'Invalid question ID',
      });
      return;
    }

    const question = await questionRepository.findById(id);

    if (!question) {
      res.status(404).json({
        success: false,
        error: 'Question not found',
      });
      return;
    }

    res.json({
      success: true,
      data: question,
    });
  } catch (error) {
    console.error('Error fetching question:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch question',
    });
  }
});

// 创建新问题
router.post('/', async (req: Request, res: Response) => {
  try {
    const data: CreateQuestionRequest = req.body;

    // 验证必填字段
    if (!data.question || !data.level || !data.type || !data.explanation) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields: question, level, type, explanation',
      });
      return;
    }

    // 验证level和type的有效性
    const validLevels = ['easy', 'medium', 'hard'];
    const validTypes = ['behavior', 'technical', 'product', 'system design'];

    if (!validLevels.includes(data.level)) {
      res.status(400).json({
        success: false,
        error: `Invalid level. Must be one of: ${validLevels.join(', ')}`,
      });
      return;
    }

    if (!validTypes.includes(data.type)) {
      res.status(400).json({
        success: false,
        error: `Invalid type. Must be one of: ${validTypes.join(', ')}`,
      });
      return;
    }

    // 验证examples是数组
    if (!Array.isArray(data.examples)) {
      res.status(400).json({
        success: false,
        error: 'examples must be an array',
      });
      return;
    }

    const question = await questionRepository.create(data);

    res.status(201).json({
      success: true,
      data: question,
    });
  } catch (error) {
    console.error('Error creating question:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create question',
    });
  }
});

// 更新问题
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: 'Invalid question ID',
      });
      return;
    }

    const data: UpdateQuestionRequest = req.body;

    // 验证level和type的有效性（如果提供了）
    const validLevels = ['easy', 'medium', 'hard'];
    const validTypes = ['behavior', 'technical', 'product', 'system design'];

    if (data.level && !validLevels.includes(data.level)) {
      res.status(400).json({
        success: false,
        error: `Invalid level. Must be one of: ${validLevels.join(', ')}`,
      });
      return;
    }

    if (data.type && !validTypes.includes(data.type)) {
      res.status(400).json({
        success: false,
        error: `Invalid type. Must be one of: ${validTypes.join(', ')}`,
      });
      return;
    }

    // 验证examples是数组（如果提供了）
    if (data.examples !== undefined && !Array.isArray(data.examples)) {
      res.status(400).json({
        success: false,
        error: 'examples must be an array',
      });
      return;
    }

    const question = await questionRepository.update(id, data);

    if (!question) {
      res.status(404).json({
        success: false,
        error: 'Question not found',
      });
      return;
    }

    res.json({
      success: true,
      data: question,
    });
  } catch (error) {
    console.error('Error updating question:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update question',
    });
  }
});

// 删除问题
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: 'Invalid question ID',
      });
      return;
    }

    const deleted = await questionRepository.delete(id);

    if (!deleted) {
      res.status(404).json({
        success: false,
        error: 'Question not found',
      });
      return;
    }

    res.json({
      success: true,
      message: 'Question deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting question:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete question',
    });
  }
});

export default router;
