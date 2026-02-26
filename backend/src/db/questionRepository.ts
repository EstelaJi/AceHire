import { Pool } from 'pg';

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

export interface CreateQuestionRequest {
  question: string;
  level: QuestionLevel;
  type: QuestionType;
  industry?: string;
  explanation: string;
  examples: string[];
}

export interface QuestionFilters {
  level?: QuestionLevel;
  type?: QuestionType;
  industry?: string;
}

export class QuestionRepository {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async findAll(filters: QuestionFilters = {}): Promise<Question[]> {
    let query = `
      SELECT id, question, level, type, industry, explanation, examples, created_at, updated_at
      FROM questions
    `;
    const params: any[] = [];
    const conditions: string[] = [];

    if (filters.level) {
      params.push(filters.level);
      conditions.push(`level = $${params.length}`);
    }
    if (filters.type) {
      params.push(filters.type);
      conditions.push(`type = $${params.length}`);
    }
    if (filters.industry) {
      params.push(filters.industry);
      conditions.push(`industry = $${params.length}`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY created_at DESC';

    const result = await this.pool.query(query, params);
    return result.rows.map(row => ({
      ...row,
      examples: Array.isArray(row.examples) ? row.examples : []
    }));
  }

  async findById(id: string): Promise<Question | null> {
    const result = await this.pool.query(
      `SELECT id, question, level, type, industry, explanation, examples, created_at, updated_at
       FROM questions WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      ...row,
      examples: Array.isArray(row.examples) ? row.examples : []
    };
  }

  async create(req: CreateQuestionRequest): Promise<Question> {
    const result = await this.pool.query(
      `INSERT INTO questions (question, level, type, industry, explanation, examples)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, question, level, type, industry, explanation, examples, created_at, updated_at`,
      [req.question, req.level, req.type, req.industry || null, req.explanation, JSON.stringify(req.examples)]
    );

    const row = result.rows[0];
    return {
      ...row,
      examples: Array.isArray(row.examples) ? row.examples : []
    };
  }

  async update(id: string, req: Partial<CreateQuestionRequest>): Promise<Question | null> {
    const existing = await this.findById(id);
    if (!existing) {
      return null;
    }

    const result = await this.pool.query(
      `UPDATE questions
       SET question = COALESCE($2, question),
           level = COALESCE($3, level),
           type = COALESCE($4, type),
           industry = COALESCE($5, industry),
           explanation = COALESCE($6, explanation),
           examples = COALESCE($7, examples),
           updated_at = NOW()
       WHERE id = $1
       RETURNING id, question, level, type, industry, explanation, examples, created_at, updated_at`,
      [
        id,
        req.question,
        req.level,
        req.type,
        req.industry,
        req.explanation,
        req.examples ? JSON.stringify(req.examples) : null
      ]
    );

    const row = result.rows[0];
    return {
      ...row,
      examples: Array.isArray(row.examples) ? row.examples : []
    };
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.pool.query('DELETE FROM questions WHERE id = $1', [id]);
    return (result.rowCount ?? 0) > 0;
  }

  async count(): Promise<number> {
    const result = await this.pool.query('SELECT COUNT(*) FROM questions');
    return parseInt(result.rows[0].count, 10);
  }
}
