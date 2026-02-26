import { pool } from './index';
import { seedQuestions } from './seedData';

export async function seedDatabase(): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 检查是否已经有数据
    const countResult = await client.query('SELECT COUNT(*) FROM questions');
    const count = parseInt(countResult.rows[0].count, 10);

    if (count > 0) {
      console.log(`Database already has ${count} questions, skipping seed.`);
      await client.query('COMMIT');
      return;
    }

    console.log(`Seeding ${seedQuestions.length} questions...`);

    for (const q of seedQuestions) {
      // 插入问题
      const questionResult = await client.query(
        `INSERT INTO questions (question, level, type, industry, explanation)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id`,
        [q.question, q.level, q.type, q.industry || null, q.explanation]
      );

      const questionId = questionResult.rows[0].id;

      // 插入示例答案
      if (q.examples && q.examples.length > 0) {
        const exampleValues = q.examples
          .map((_, index) => `($1, $${index + 2}, ${index})`)
          .join(', ');
        const exampleParams = [questionId, ...q.examples];

        await client.query(
          `INSERT INTO question_examples (question_id, content, sort_order)
           VALUES ${exampleValues}`,
          exampleParams
        );
      }
    }

    await client.query('COMMIT');
    console.log(`Successfully seeded ${seedQuestions.length} questions.`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error seeding database:', error);
    throw error;
  } finally {
    client.release();
  }
}
