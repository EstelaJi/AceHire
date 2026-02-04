import { pool } from '../db/init';

export interface Question {
    id: number;
    question: string;
    level: 'easy' | 'medium' | 'hard';
    type: 'behavior' | 'technical' | 'product' | 'system design';
    industry?: string;
    explanation: string;
    examples: string[];
    created_at: Date;
    updated_at: Date;
}

export interface CreateQuestionInput {
    question: string;
    level: 'easy' | 'medium' | 'hard';
    type: 'behavior' | 'technical' | 'product' | 'system design';
    industry?: string;
    explanation: string;
    examples: string[];
}

export interface UpdateQuestionInput {
    question?: string;
    level?: 'easy' | 'medium' | 'hard';
    type?: 'behavior' | 'technical' | 'product' | 'system design';
    industry?: string;
    explanation?: string;
    examples?: string[];
}

export interface QuestionFilters {
    level?: string;
    type?: string;
    industry?: string;
}

export class QuestionService {
    async getAllQuestions(filters?: QuestionFilters): Promise<Question[]> {
        let query = 'SELECT * FROM questions WHERE 1=1';
        const params: (string | undefined)[] = [];
        let paramIndex = 1;

        if (filters?.level) {
            query += ` AND level = $${paramIndex}`;
            params.push(filters.level);
            paramIndex++;
        }

        if (filters?.type) {
            query += ` AND type = $${paramIndex}`;
            params.push(filters.type);
            paramIndex++;
        }

        if (filters?.industry) {
            query += ` AND industry = $${paramIndex}`;
            params.push(filters.industry);
            paramIndex++;
        }

        query += ' ORDER BY created_at DESC';

        const { rows } = await pool.query(query, params);
        return rows.map(this.mapRowToQuestion);
    }

    async getQuestionById(id: number): Promise<Question | null> {
        const { rows } = await pool.query(
            'SELECT * FROM questions WHERE id = $1',
            [id]
        );

        if (rows.length === 0) {
            return null;
        }

        return this.mapRowToQuestion(rows[0]);
    }

    async createQuestion(input: CreateQuestionInput): Promise<Question> {
        const { question, level, type, industry, explanation, examples } = input;

        const { rows } = await pool.query(
            `INSERT INTO questions (question, level, type, industry, explanation, examples)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [question, level, type, industry || null, explanation, examples]
        );

        return this.mapRowToQuestion(rows[0]);
    }

    async updateQuestion(id: number, input: UpdateQuestionInput): Promise<Question | null> {
        const updates: string[] = [];
        const values: (string | string[] | null | number)[] = [];
        let paramIndex = 1;

        if (input.question !== undefined) {
            updates.push(`question = $${paramIndex}`);
            values.push(input.question);
            paramIndex++;
        }

        if (input.level !== undefined) {
            updates.push(`level = $${paramIndex}`);
            values.push(input.level);
            paramIndex++;
        }

        if (input.type !== undefined) {
            updates.push(`type = $${paramIndex}`);
            values.push(input.type);
            paramIndex++;
        }

        if (input.industry !== undefined) {
            updates.push(`industry = $${paramIndex}`);
            values.push(input.industry);
            paramIndex++;
        }

        if (input.explanation !== undefined) {
            updates.push(`explanation = $${paramIndex}`);
            values.push(input.explanation);
            paramIndex++;
        }

        if (input.examples !== undefined) {
            updates.push(`examples = $${paramIndex}`);
            values.push(input.examples);
            paramIndex++;
        }

        if (updates.length === 0) {
            return this.getQuestionById(id);
        }

        values.push(id);
        const query = `UPDATE questions SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`;

        const { rows } = await pool.query(query, values);

        if (rows.length === 0) {
            return null;
        }

        return this.mapRowToQuestion(rows[0]);
    }

    async deleteQuestion(id: number): Promise<boolean> {
        const { rowCount } = await pool.query(
            'DELETE FROM questions WHERE id = $1',
            [id]
        );
        return rowCount !== null && rowCount > 0;
    }

    async getIndustries(): Promise<string[]> {
        const { rows } = await pool.query(
            'SELECT DISTINCT industry FROM questions WHERE industry IS NOT NULL ORDER BY industry'
        );
        return rows.map(row => row.industry);
    }

    async getTypes(): Promise<string[]> {
        const { rows } = await pool.query(
            'SELECT DISTINCT type FROM questions ORDER BY type'
        );
        return rows.map(row => row.type);
    }

    async getLevels(): Promise<string[]> {
        const { rows } = await pool.query(
            'SELECT DISTINCT level FROM questions ORDER BY level'
        );
        return rows.map(row => row.level);
    }

    private mapRowToQuestion(row: Record<string, unknown>): Question {
        return {
            id: row.id as number,
            question: row.question as string,
            level: row.level as 'easy' | 'medium' | 'hard',
            type: row.type as 'behavior' | 'technical' | 'product' | 'system design',
            industry: row.industry as string | undefined,
            explanation: row.explanation as string,
            examples: row.examples as string[],
            created_at: new Date(row.created_at as string),
            updated_at: new Date(row.updated_at as string)
        };
    }
}

export const questionService = new QuestionService();
