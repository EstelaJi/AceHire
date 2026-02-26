import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import { config } from '../config';

async function resetDatabase() {
  const pool = new Pool({ connectionString: config.postgresUrl });

  try {
    console.log('Resetting database...');
    
    await pool.query('DROP TABLE IF EXISTS questions CASCADE');
    console.log('Dropped existing tables.');
    
    const migrationPath = path.join(__dirname, '../migrations/001_create_questions_table.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    await pool.query(migrationSQL);
    console.log('Database schema recreated successfully!');
    
  } catch (error) {
    console.error('Database reset failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

resetDatabase();
