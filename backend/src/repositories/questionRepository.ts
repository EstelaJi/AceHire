import { query, withTransaction } from '../db';
import {
  Question,
  CreateQuestionRequest,
  UpdateQuestionRequest,
  QuestionQueryParams,
  QuestionRow,
  QuestionExampleRow,
} from '../models/question';

export class QuestionRepository {
  // 获取所有问题（带筛选和分页）
  async findAll(params: QuestionQueryParams = {}): Promise<{ questions: Question[]; total: number }> {
    const { level, type, industry, page = 1, limit = 20 } = params;
    const offset = (page - 1) * limit;

    // 构建WHERE条件
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (level) {
      conditions.push(`level = $${paramIndex++}`);
      values.push(level);
    }
    if (type) {
      conditions.push(`type = $${paramIndex++}`);
      values.push(type);
    }
    if (industry) {
      conditions.push(`industry = $${paramIndex++}`);
      values.push(industry);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // 查询总数
    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM questions ${whereClause}`,
      values
    );
    const total = parseInt(countResult.rows[0].count, 10);

    // 查询问题列表
    const questionsResult = await query<QuestionRow>(
      `SELECT * FROM questions ${whereClause} ORDER BY created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
      [...values, limit, offset]
    );

    // 获取所有问题的示例答案
    const questions = await this.attachExamples(questionsResult.rows);

    return { questions, total };
  }

  // 根据ID获取单个问题
  async findById(id: number): Promise<Question | null> {
    const result = await query<QuestionRow>(
      'SELECT * FROM questions WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const questions = await this.attachExamples(result.rows);
    return questions[0];
  }

  // 创建新问题
  async create(data: CreateQuestionRequest): Promise<Question> {
    return withTransaction(async (client) => {
      // 插入问题
      const questionResult = await client.query<QuestionRow>(
        `INSERT INTO questions (question, level, type, industry, explanation)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [data.question, data.level, data.type, data.industry || null, data.explanation]
      );

      const question = questionResult.rows[0];

      // 插入示例答案
      if (data.examples && data.examples.length > 0) {
        const exampleValues = data.examples
          .map((_, index) => `($1, $${index + 2}, ${index})`)
          .join(', ');
        const exampleParams = [question.id, ...data.examples];

        await client.query(
          `INSERT INTO question_examples (question_id, content, sort_order)
           VALUES ${exampleValues}`,
          exampleParams
        );
      }

      // 返回完整的问题对象
      const questions = await this.attachExamples([question]);
      return questions[0];
    });
  }

  // 更新问题
  async update(id: number, data: UpdateQuestionRequest): Promise<Question | null> {
    return withTransaction(async (client) => {
      // 检查问题是否存在
      const existingResult = await client.query<QuestionRow>(
        'SELECT * FROM questions WHERE id = $1',
        [id]
      );

      if (existingResult.rows.length === 0) {
        return null;
      }

      // 构建更新字段
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.question !== undefined) {
        updates.push(`question = $${paramIndex++}`);
        values.push(data.question);
      }
      if (data.level !== undefined) {
        updates.push(`level = $${paramIndex++}`);
        values.push(data.level);
      }
      if (data.type !== undefined) {
        updates.push(`type = $${paramIndex++}`);
        values.push(data.type);
      }
      if (data.industry !== undefined) {
        updates.push(`industry = $${paramIndex++}`);
        values.push(data.industry || null);
      }
      if (data.explanation !== undefined) {
        updates.push(`explanation = $${paramIndex++}`);
        values.push(data.explanation);
      }

      if (updates.length > 0) {
        updates.push(`updated_at = CURRENT_TIMESTAMP`);
        values.push(id);

        await client.query(
          `UPDATE questions SET ${updates.join(', ')} WHERE id = $${paramIndex}`,
          values
        );
      }

      // 更新示例答案
      if (data.examples !== undefined) {
        // 删除旧的示例答案
        await client.query(
          'DELETE FROM question_examples WHERE question_id = $1',
          [id]
        );

        // 插入新的示例答案
        if (data.examples.length > 0) {
          const exampleValues = data.examples
            .map((_, index) => `($1, $${index + 2}, ${index})`)
            .join(', ');
          const exampleParams = [id, ...data.examples];

          await client.query(
            `INSERT INTO question_examples (question_id, content, sort_order)
             VALUES ${exampleValues}`,
            exampleParams
          );
        }
      }

      // 返回更新后的问题
      const updatedResult = await client.query<QuestionRow>(
        'SELECT * FROM questions WHERE id = $1',
        [id]
      );

      const questions = await this.attachExamples(updatedResult.rows);
      return questions[0];
    });
  }

  // 删除问题
  async delete(id: number): Promise<boolean> {
    const result = await query(
      'DELETE FROM questions WHERE id = $1 RETURNING id',
      [id]
    );
    return result.rowCount !== null && result.rowCount > 0;
  }

  // 获取所有行业列表（用于筛选）
  async getIndustries(): Promise<string[]> {
    const result = await query<{ industry: string }>(
      'SELECT DISTINCT industry FROM questions WHERE industry IS NOT NULL ORDER BY industry'
    );
    return result.rows.map(row => row.industry);
  }

  // 辅助方法：为问题附加示例答案
  private async attachExamples(questions: QuestionRow[]): Promise<Question[]> {
    if (questions.length === 0) {
      return [];
    }

    const questionIds = questions.map(q => q.id);
    const placeholders = questionIds.map((_, i) => `$${i + 1}`).join(', ');

    const examplesResult = await query<QuestionExampleRow>(
      `SELECT * FROM question_examples 
       WHERE question_id IN (${placeholders})
       ORDER BY question_id, sort_order`,
      questionIds
    );

    // 将示例答案按question_id分组
    const examplesMap = new Map<number, string[]>();
    for (const example of examplesResult.rows) {
      if (!examplesMap.has(example.question_id)) {
        examplesMap.set(example.question_id, []);
      }
      examplesMap.get(example.question_id)!.push(example.content);
    }

    // 组合问题和示例答案
    return questions.map(q => ({
      id: q.id,
      question: q.question,
      level: q.level,
      type: q.type,
      industry: q.industry || undefined,
      explanation: q.explanation,
      examples: examplesMap.get(q.id) || [],
      created_at: q.created_at,
      updated_at: q.updated_at,
    }));
  }
}

// 导出单例实例
export const questionRepository = new QuestionRepository();
