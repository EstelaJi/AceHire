import express from 'express';
import { Pool } from 'pg';
import { QuestionModel } from '../models/question';

export function createQuestionRouter(pool: Pool) {
  const router = express.Router();
  const questionModel = new QuestionModel(pool);

  // Get all questions with optional filters
  router.get('/', async (req, res) => {
    try {
      const { level, type } = req.query;
      const questions = await questionModel.findAll({
        level: level as string | undefined,
        type: type as string | undefined
      });
      res.json(questions);
    } catch (error) {
      console.error('Error fetching questions:', error);
      res.status(500).json({ error: 'Failed to fetch questions' });
    }
  });

  // Get a single question by ID
  router.get('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const question = await questionModel.findById(id);
      
      if (!question) {
        return res.status(404).json({ error: 'Question not found' });
      }
      
      res.json(question);
    } catch (error) {
      console.error('Error fetching question:', error);
      res.status(500).json({ error: 'Failed to fetch question' });
    }
  });

  // Create a new question
  router.post('/', async (req, res) => {
    try {
      const { question, level, type, industry, explanation, examples } = req.body;
      
      // Validate required fields
      if (!question || !level || !type || !explanation || !examples) {
        return res.status(400).json({ 
          error: 'Missing required fields: question, level, type, explanation, examples' 
        });
      }

      // Validate level
      if (!['easy', 'medium', 'hard'].includes(level)) {
        return res.status(400).json({ 
          error: 'Invalid level. Must be: easy, medium, hard' 
        });
      }

      // Validate type
      if (!['behavior', 'technical', 'product', 'system design'].includes(type)) {
        return res.status(400).json({ 
          error: 'Invalid type. Must be: behavior, technical, product, system design' 
        });
      }

      // Validate examples is an array
      if (!Array.isArray(examples)) {
        return res.status(400).json({ 
          error: 'examples must be an array of strings' 
        });
      }

      const newQuestion = await questionModel.create({
        question,
        level,
        type,
        industry,
        explanation,
        examples
      });

      res.status(201).json(newQuestion);
    } catch (error) {
      console.error('Error creating question:', error);
      res.status(500).json({ error: 'Failed to create question' });
    }
  });

  // Update a question
  router.put('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { question, level, type, industry, explanation, examples } = req.body;

      // Validate level if provided
      if (level && !['easy', 'medium', 'hard'].includes(level)) {
        return res.status(400).json({ 
          error: 'Invalid level. Must be: easy, medium, hard' 
        });
      }

      // Validate type if provided
      if (type && !['behavior', 'technical', 'product', 'system design'].includes(type)) {
        return res.status(400).json({ 
          error: 'Invalid type. Must be: behavior, technical, product, system design' 
        });
      }

      // Validate examples is an array if provided
      if (examples !== undefined && !Array.isArray(examples)) {
        return res.status(400).json({ 
          error: 'examples must be an array of strings' 
        });
      }

      const updatedQuestion = await questionModel.update(id, {
        question,
        level,
        type,
        industry,
        explanation,
        examples
      });

      if (!updatedQuestion) {
        return res.status(404).json({ error: 'Question not found' });
      }

      res.json(updatedQuestion);
    } catch (error) {
      console.error('Error updating question:', error);
      res.status(500).json({ error: 'Failed to update question' });
    }
  });

  // Delete a question
  router.delete('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await questionModel.delete(id);
      
      if (!deleted) {
        return res.status(404).json({ error: 'Question not found' });
      }
      
      res.json({ message: 'Question deleted successfully' });
    } catch (error) {
      console.error('Error deleting question:', error);
      res.status(500).json({ error: 'Failed to delete question' });
    }
  });

  return router;
}
