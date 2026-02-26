import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import { config } from '../config';

async function initDatabase() {
  const pool = new Pool({ connectionString: config.postgresUrl });

  try {
    console.log('Initializing database...');
    
    const migrationPath = path.join(__dirname, '../migrations/001_create_questions_table.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    await pool.query(migrationSQL);
    console.log('Database schema created successfully!');
    
    const result = await pool.query('SELECT COUNT(*) FROM questions');
    const count = parseInt(result.rows[0].count, 10);
    
    if (count === 0) {
      console.log('No questions found. Please run the seed script to import questions.');
    } else {
      console.log(`Database already has ${count} questions.`);
    }
    
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

initDatabase();
