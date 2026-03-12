import request from 'supertest';
import { Pool } from 'pg';
import { createApp } from '../app';
import { v4 as uuid } from 'uuid';

describe('Question API', () => {
  let pool: Pool;
  let app: any;
  let testQuestionId: string;

  beforeAll(async () => {
    // Use test database
    pool = new Pool({
      connectionString: process.env.TEST_DATABASE_URL || 'postgres://postgres:postgres@localhost:5431/acehire_test'
    });

    // Create test table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS questions (
        id VARCHAR(36) PRIMARY KEY,
        question TEXT NOT NULL,
        level VARCHAR(20) NOT NULL CHECK (level IN ('easy', 'medium', 'hard')),
        type VARCHAR(50) NOT NULL CHECK (type IN ('behavior', 'technical', 'product', 'system design')),
        industry VARCHAR(100),
        explanation TEXT NOT NULL,
        examples JSONB NOT NULL DEFAULT '[]'::jsonb,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    app = createApp(pool);
  });

  beforeEach(async () => {
    // Clear test data before each test
    await pool.query('DELETE FROM questions');
  });

  afterAll(async () => {
    await pool.query('DROP TABLE IF EXISTS questions');
    await pool.end();
  });

  describe('GET /api/questions', () => {
    it('should return all questions', async () => {
      // Insert test data
      await pool.query(
        `INSERT INTO questions (id, question, level, type, explanation, examples)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [uuid(), 'Test question?', 'easy', 'behavior', 'Test explanation', JSON.stringify(['example1', 'example2'])]
      );

      const response = await request(app).get('/api/questions');
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(1);
    });

    it('should filter questions by level', async () => {
      // Insert test data
      await pool.query(
        `INSERT INTO questions (id, question, level, type, explanation, examples)
         VALUES ($1, $2, $3, $4, $5, $6), ($7, $8, $9, $10, $11, $12)`,
        [
          uuid(), 'Easy question?', 'easy', 'behavior', 'Easy explanation', JSON.stringify(['example1']),
          uuid(), 'Hard question?', 'hard', 'technical', 'Hard explanation', JSON.stringify(['example2'])
        ]
      );

      const response = await request(app).get('/api/questions?level=easy');
      expect(response.status).toBe(200);
      expect(response.body.length).toBe(1);
      expect(response.body[0].level).toBe('easy');
    });

    it('should filter questions by type', async () => {
      // Insert test data
      await pool.query(
        `INSERT INTO questions (id, question, level, type, explanation, examples)
         VALUES ($1, $2, $3, $4, $5, $6), ($7, $8, $9, $10, $11, $12)`,
        [
          uuid(), 'Behavior question?', 'easy', 'behavior', 'Explanation', JSON.stringify(['example1']),
          uuid(), 'Technical question?', 'medium', 'technical', 'Explanation', JSON.stringify(['example2'])
        ]
      );

      const response = await request(app).get('/api/questions?type=technical');
      expect(response.status).toBe(200);
      expect(response.body.length).toBe(1);
      expect(response.body[0].type).toBe('technical');
    });
  });

  describe('GET /api/questions/:id', () => {
    it('should return a single question by id', async () => {
      const id = uuid();
      await pool.query(
        `INSERT INTO questions (id, question, level, type, explanation, examples)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [id, 'Test question?', 'easy', 'behavior', 'Test explanation', JSON.stringify(['example1'])]
      );

      const response = await request(app).get(`/api/questions/${id}`);
      expect(response.status).toBe(200);
      expect(response.body.id).toBe(id);
      expect(response.body.question).toBe('Test question?');
    });

    it('should return 404 for non-existent question', async () => {
      const response = await request(app).get(`/api/questions/${uuid()}`);
      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Question not found');
    });
  });

  describe('POST /api/questions', () => {
    it('should create a new question with valid data', async () => {
      const newQuestion = {
        question: 'New test question?',
        level: 'medium',
        type: 'product',
        industry: 'tech',
        explanation: 'This is a test explanation',
        examples: ['example answer 1', 'example answer 2']
      };

      const response = await request(app)
        .post('/api/questions')
        .send(newQuestion);

      expect(response.status).toBe(201);
      expect(response.body.question).toBe(newQuestion.question);
      expect(response.body.level).toBe(newQuestion.level);
      expect(response.body.type).toBe(newQuestion.type);
      expect(Array.isArray(response.body.examples)).toBe(true);

      // Verify in database
      const dbResult = await pool.query('SELECT * FROM questions WHERE id = $1', [response.body.id]);
      expect(dbResult.rows.length).toBe(1);
    });

    it('should return 400 for missing required fields', async () => {
      const invalidQuestion = {
        level: 'medium',
        type: 'product'
        // Missing question, explanation, examples
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidQuestion);

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Missing required fields');
    });

    it('should return 400 for invalid level', async () => {
      const invalidQuestion = {
        question: 'Test?',
        level: 'invalid',
        type: 'product',
        explanation: 'Test',
        examples: ['test']
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidQuestion);

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Invalid level');
    });

    it('should return 400 for invalid type', async () => {
      const invalidQuestion = {
        question: 'Test?',
        level: 'easy',
        type: 'invalid',
        explanation: 'Test',
        examples: ['test']
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidQuestion);

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Invalid type');
    });

    it('should return 400 if examples is not an array', async () => {
      const invalidQuestion = {
        question: 'Test?',
        level: 'easy',
        type: 'behavior',
        explanation: 'Test',
        examples: 'not an array'
      };

      const response = await request(app)
        .post('/api/questions')
        .send(invalidQuestion);

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('examples must be an array');
    });
  });

  describe('PUT /api/questions/:id', () => {
    it('should update an existing question', async () => {
      const id = uuid();
      await pool.query(
        `INSERT INTO questions (id, question, level, type, explanation, examples)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [id, 'Original question?', 'easy', 'behavior', 'Original explanation', JSON.stringify(['original'])]
      );

      const updateData = {
        question: 'Updated question?',
        level: 'medium'
      };

      const response = await request(app)
        .put(`/api/questions/${id}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.question).toBe(updateData.question);
      expect(response.body.level).toBe(updateData.level);
    });

    it('should return 404 for updating non-existent question', async () => {
      const response = await request(app)
        .put(`/api/questions/${uuid()}`)
        .send({ question: 'Updated?' });

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/questions/:id', () => {
    it('should delete an existing question', async () => {
      const id = uuid();
      await pool.query(
        `INSERT INTO questions (id, question, level, type, explanation, examples)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [id, 'To be deleted?', 'easy', 'behavior', 'Explanation', JSON.stringify(['example'])]
      );

      const response = await request(app).delete(`/api/questions/${id}`);
      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Question deleted successfully');

      // Verify deleted
      const dbResult = await pool.query('SELECT * FROM questions WHERE id = $1', [id]);
      expect(dbResult.rows.length).toBe(0);
    });

    it('should return 404 for deleting non-existent question', async () => {
      const response = await request(app).delete(`/api/questions/${uuid()}`);
      expect(response.status).toBe(404);
    });
  });
});
