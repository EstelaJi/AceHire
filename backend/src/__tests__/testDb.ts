import { Pool } from 'pg';

const testPool = new Pool({
  connectionString: process.env.POSTGRES_URL || 'postgres://postgres:postgres@localhost:5432/interview_app_test'
});

export async function initTestDatabase(): Promise<void> {
  const client = await testPool.connect();
  try {
    // Drop existing tables
    await client.query('DROP TABLE IF EXISTS questions CASCADE');

    // Create questions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS questions (
        id SERIAL PRIMARY KEY,
        question TEXT NOT NULL,
        level VARCHAR(20) NOT NULL CHECK (level IN ('easy', 'medium', 'hard')),
        type VARCHAR(50) NOT NULL CHECK (type IN ('behavior', 'technical', 'product', 'system design')),
        industry VARCHAR(50),
        explanation TEXT NOT NULL,
        examples TEXT[] NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create indexes
    await client.query('CREATE INDEX IF NOT EXISTS idx_questions_level ON questions(level)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_questions_type ON questions(type)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_questions_industry ON questions(industry)');

    // Create updated_at trigger
    await client.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql'
    `);

    await client.query(`
      DROP TRIGGER IF EXISTS update_questions_updated_at ON questions;
      CREATE TRIGGER update_questions_updated_at
        BEFORE UPDATE ON questions
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column()
    `);

    console.log('Test database initialized');
  } finally {
    client.release();
  }
}

export async function clearTestDatabase(): Promise<void> {
  const client = await testPool.connect();
  try {
    await client.query('TRUNCATE TABLE questions RESTART IDENTITY CASCADE');
  } finally {
    client.release();
  }
}

export async function closeTestDatabase(): Promise<void> {
  await testPool.end();
}

export { testPool };
