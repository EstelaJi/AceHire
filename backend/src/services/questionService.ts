import { Pool } from 'pg';
import { Question, CreateQuestionDTO, QuestionFilter, QuestionLevel, QuestionType } from '../models/question';

export class QuestionService {
  constructor(private pool: Pool) {}

  async getAll(filter?: QuestionFilter): Promise<Question[]> {
    let query = 'SELECT * FROM questions WHERE 1=1';
    const params: (string | undefined)[] = [];
    let paramIndex = 1;

    if (filter?.level) {
      query += ` AND level = $${paramIndex++}`;
      params.push(filter.level);
    }
    if (filter?.type) {
      query += ` AND type = $${paramIndex++}`;
      params.push(filter.type);
    }
    if (filter?.industry) {
      query += ` AND industry = $${paramIndex++}`;
      params.push(filter.industry);
    }

    query += ' ORDER BY created_at DESC';

    const result = await this.pool.query(query, params);
    return result.rows.map(row => this.mapRowToQuestion(row));
  }

  async getById(id: number): Promise<Question | null> {
    const result = await this.pool.query('SELECT * FROM questions WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return null;
    }
    return this.mapRowToQuestion(result.rows[0]);
  }

  async create(dto: CreateQuestionDTO): Promise<Question> {
    const query = `
      INSERT INTO questions (question, level, type, industry, explanation, examples)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const result = await this.pool.query(query, [
      dto.question,
      dto.level,
      dto.type,
      dto.industry || null,
      dto.explanation,
      dto.examples
    ]);
    return this.mapRowToQuestion(result.rows[0]);
  }

  async update(id: number, dto: Partial<CreateQuestionDTO>): Promise<Question | null> {
    const fields: string[] = [];
    const params: (string | string[] | undefined | null | QuestionLevel | QuestionType | number)[] = [];
    let paramIndex = 1;

    if (dto.question !== undefined) {
      fields.push(`question = $${paramIndex++}`);
      params.push(dto.question);
    }
    if (dto.level !== undefined) {
      fields.push(`level = $${paramIndex++}`);
      params.push(dto.level);
    }
    if (dto.type !== undefined) {
      fields.push(`type = $${paramIndex++}`);
      params.push(dto.type);
    }
    if (dto.industry !== undefined) {
      fields.push(`industry = $${paramIndex++}`);
      params.push(dto.industry || null);
    }
    if (dto.explanation !== undefined) {
      fields.push(`explanation = $${paramIndex++}`);
      params.push(dto.explanation);
    }
    if (dto.examples !== undefined) {
      fields.push(`examples = $${paramIndex++}`);
      params.push(dto.examples);
    }

    if (fields.length === 0) {
      return this.getById(id);
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(id);

    const query = `
      UPDATE questions 
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await this.pool.query(query, params);
    if (result.rows.length === 0) {
      return null;
    }
    return this.mapRowToQuestion(result.rows[0]);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.pool.query('DELETE FROM questions WHERE id = $1', [id]);
    return result.rowCount !== null && result.rowCount > 0;
  }

  private mapRowToQuestion(row: Record<string, unknown>): Question {
    return {
      id: row.id as number,
      question: row.question as string,
      level: row.level as Question['level'],
      type: row.type as Question['type'],
      industry: row.industry as string | null,
      explanation: row.explanation as string,
      examples: row.examples as string[],
      created_at: row.created_at as Date,
      updated_at: row.updated_at as Date
    };
  }
}
