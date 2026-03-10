import request from 'supertest';
import express from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import { config } from './config';

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({ connectionString: config.postgresUrl });

app.get('/api/questions', async (_req, res) => {
  try {
    const result = await pool.query('SELECT * FROM questions ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ status: 'error', detail: (err as Error).message });
  }
});

app.get('/api/questions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM questions WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ status: 'error', detail: 'Question not found' });
    } else {
      res.json(result.rows[0]);
    }
  } catch (err) {
    res.status(500).json({ status: 'error', detail: (err as Error).message });
  }
});

app.post('/api/questions', async (req, res) => {
  try {
    const { question, level, type, industry, explanation, examples } = req.body;
    
    if (!question || !level || !type || !explanation || !examples) {
      return res.status(400).json({ 
        status: 'error', 
        detail: 'Missing required fields: question, level, type, explanation, examples' 
      });
    }

    const validLevels = ['easy', 'medium', 'hard'];
    const validTypes = ['behavior', 'technical', 'product', 'system design'];
    
    if (!validLevels.includes(level)) {
      return res.status(400).json({ 
        status: 'error', 
        detail: 'Invalid level. Must be: easy, medium, hard' 
      });
    }
    
    if (!validTypes.includes(type)) {
      return res.status(400).json({ 
        status: 'error', 
        detail: 'Invalid type. Must be: behavior, technical, product, system design' 
      });
    }

    const id = Math.random().toString(36).substring(7);
    const result = await pool.query(
      'INSERT INTO questions (id, question, level, type, industry, explanation, examples) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [id, question, level, type, industry || null, explanation, JSON.stringify(examples)]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ status: 'error', detail: (err as Error).message });
  }
});

describe('Question API', () => {
  let testQuestionId: string;

  afterAll(async () => {
    await pool.end();
  });

  describe('GET /api/questions', () => {
    it('should return all questions', async () => {
      const response = await request(app).get('/api/questions');
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/questions/:id', () => {
    it('should return a single question by id', async () => {
      const response = await request(app).get('/api/questions/1');
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id', '1');
      expect(response.body).toHaveProperty('question');
    });

    it('should return 404 for non-existent question', async () => {
      const response = await request(app).get('/api/questions/non-existent-id');
      expect(response.status).toBe(404);
    });
  });

  describe('POST /api/questions', () => {
    it('should create a new question', async () => {
      const newQuestion = {
        question: 'Test question?',
        level: 'medium',
        type: 'technical',
        industry: 'software',
        explanation: 'This is a test explanation.',
        examples: ['Example 1', 'Example 2']
      };

      const response = await request(app)
        .post('/api/questions')
        .send(newQuestion);
      
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.question).toBe(newQuestion.question);
      testQuestionId = response.body.id;
    });

    it('should return 400 for missing required fields', async () => {
      const invalidQuestion = {
        question: 'Test question?'
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidQuestion);
      
      expect(response.status).toBe(400);
    });

    it('should return 400 for invalid level', async () => {
      const invalidQuestion = {
        question: 'Test question?',
        level: 'invalid',
        type: 'technical',
        explanation: 'Test explanation',
        examples: ['Example 1']
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidQuestion);
      
      expect(response.status).toBe(400);
    });
  });
});
