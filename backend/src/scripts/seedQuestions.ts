import { Pool } from 'pg';
import { config } from '../config';

interface QuestionData {
  id: string;
  question: string;
  level: 'easy' | 'medium' | 'hard';
  type: 'behavior' | 'technical' | 'product' | 'system design';
  industry?: string;
  explanation: string;
  examples: string[];
}

async function seedQuestions() {
  const pool = new Pool({ connectionString: config.postgresUrl });

  try {
    console.log('Seeding questions from questionsData.ts...');
    
    const { questions } = require('../../../frontend/src/home/questionsData') as { questions: QuestionData[] };
    
    let inserted = 0;
    let skipped = 0;
    
    for (const q of questions) {
      const existingResult = await pool.query('SELECT id FROM questions WHERE id = $1', [parseInt(q.id)]);
      
      if (existingResult.rows.length > 0) {
        skipped++;
        continue;
      }
      
      await pool.query(
        `INSERT INTO questions (id, question, level, type, industry, explanation, examples)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [parseInt(q.id), q.question, q.level, q.type, q.industry || null, q.explanation, q.examples]
      );
      inserted++;
      console.log(`Inserted question ${q.id}: ${q.question.substring(0, 50)}...`);
    }

    console.log(`\nSeeding completed!`);
    console.log(`  Inserted: ${inserted}`);
    console.log(`  Skipped (already exists): ${skipped}`);
    console.log(`  Total: ${questions.length}`);
    
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seedQuestions();
