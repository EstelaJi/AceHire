import { Pool } from 'pg';
import { config } from '../config';
import * as fs from 'fs';
import * as path from 'path';

const pool = new Pool({ connectionString: config.postgresUrl });

export async function initDatabase(): Promise<void> {
    const client = await pool.connect();
    try {
        // Read and execute schema
        const schemaPath = path.join(__dirname, 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf-8');
        await client.query(schema);
        console.log('Database schema initialized successfully');
    } catch (error) {
        console.error('Failed to initialize database schema:', error);
        throw error;
    } finally {
        client.release();
    }
}

export async function seedQuestions(questions: Array<{
    question: string;
    level: string;
    type: string;
    industry?: string;
    explanation: string;
    examples: string[];
}>): Promise<void> {
    const client = await pool.connect();
    try {
        // Check if questions already exist
        const { rows } = await client.query('SELECT COUNT(*) FROM questions');
        const count = parseInt(rows[0].count, 10);

        if (count > 0) {
            console.log(`Database already has ${count} questions, skipping seed`);
            return;
        }

        // Insert questions
        const insertQuery = `
            INSERT INTO questions (question, level, type, industry, explanation, examples)
            VALUES ($1, $2, $3, $4, $5, $6)
        `;

        for (const q of questions) {
            await client.query(insertQuery, [
                q.question,
                q.level,
                q.type,
                q.industry || null,
                q.explanation,
                q.examples
            ]);
        }

        console.log(`Seeded ${questions.length} questions into database`);
    } catch (error) {
        console.error('Failed to seed questions:', error);
        throw error;
    } finally {
        client.release();
    }
}

export { pool };
