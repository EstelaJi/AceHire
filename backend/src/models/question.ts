import { Pool } from 'pg';
import { v4 as uuid } from 'uuid';

export type QuestionLevel = 'easy' | 'medium' | 'hard';
export type QuestionType = 'behavior' | 'technical' | 'product' | 'system design';

export interface Question {
  id: string;
  question: string;
  level: QuestionLevel;
  type: QuestionType;
  industry?: string;
  explanation: string;
  examples: string[];
  created_at?: Date;
  updated_at?: Date;
}

export class QuestionModel {
  constructor(private pool: Pool) {}

  async findAll(filters?: { level?: string; type?: string }): Promise<Question[]> {
    let query = 'SELECT * FROM questions WHERE 1=1';
    const values: any[] = [];
    let paramCount = 1;

    if (filters?.level && filters.level !== 'all') {
      query += ` AND level = $${paramCount}`;
      values.push(filters.level);
      paramCount++;
    }

    if (filters?.type && filters.type !== 'all') {
      query += ` AND type = $${paramCount}`;
      values.push(filters.type);
      paramCount++;
    }

    query += ' ORDER BY created_at DESC';

    const result = await this.pool.query(query, values);
    return result.rows.map(row => ({
      ...row,
      examples: row.examples
    }));
  }

  async findById(id: string): Promise<Question | null> {
    const result = await this.pool.query(
      'SELECT * FROM questions WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) return null;
    
    const row = result.rows[0];
    return {
      ...row,
      examples: row.examples
    };
  }

  async create(questionData: Omit<Question, 'id' | 'created_at' | 'updated_at'>): Promise<Question> {
    const id = uuid();
    const now = new Date();
    
    const result = await this.pool.query(
      `INSERT INTO questions (id, question, level, type, industry, explanation, examples, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        id,
        questionData.question,
        questionData.level,
        questionData.type,
        questionData.industry || null,
        questionData.explanation,
        JSON.stringify(questionData.examples),
        now,
        now
      ]
    );

    const row = result.rows[0];
    return {
      ...row,
      examples: row.examples
    };
  }

  async update(id: string, questionData: Partial<Omit<Question, 'id' | 'created_at' | 'updated_at'>>): Promise<Question | null> {
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (questionData.question !== undefined) {
      updates.push(`question = $${paramCount}`);
      values.push(questionData.question);
      paramCount++;
    }
    if (questionData.level !== undefined) {
      updates.push(`level = $${paramCount}`);
      values.push(questionData.level);
      paramCount++;
    }
    if (questionData.type !== undefined) {
      updates.push(`type = $${paramCount}`);
      values.push(questionData.type);
      paramCount++;
    }
    if (questionData.industry !== undefined) {
      updates.push(`industry = $${paramCount}`);
      values.push(questionData.industry);
      paramCount++;
    }
    if (questionData.explanation !== undefined) {
      updates.push(`explanation = $${paramCount}`);
      values.push(questionData.explanation);
      paramCount++;
    }
    if (questionData.examples !== undefined) {
      updates.push(`examples = $${paramCount}`);
      values.push(JSON.stringify(questionData.examples));
      paramCount++;
    }

    if (updates.length === 0) {
      return this.findById(id);
    }

    updates.push(`updated_at = $${paramCount}`);
    values.push(new Date());
    paramCount++;

    values.push(id);

    const result = await this.pool.query(
      `UPDATE questions SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );

    if (result.rows.length === 0) return null;

    const row = result.rows[0];
    return {
      ...row,
      examples: row.examples
    };
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.pool.query(
      'DELETE FROM questions WHERE id = $1',
      [id]
    );
    return result.rowCount !== null && result.rowCount > 0;
  }
}
