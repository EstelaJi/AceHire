import { Pool } from 'pg';
import { config } from '../config';
import fs from 'fs';
import path from 'path';

const pool = new Pool({ connectionString: config.postgresUrl });

async function initDatabase() {
  try {
    // Read and execute SQL file
    const sqlPath = path.join(__dirname, 'init.sql');
    const sql = fs.readFileSync(sqlPath, 'utf-8');
    
    await pool.query(sql);
    console.log('Database tables created successfully');
    
    // Check if questions table is empty
    const result = await pool.query('SELECT COUNT(*) FROM questions');
    const count = parseInt(result.rows[0].count);
    
    if (count === 0) {
      console.log('Importing initial questions data...');
      await importInitialData();
    } else {
      console.log(`Questions table already has ${count} records, skipping import`);
    }
    
    console.log('Database initialization completed successfully');
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

async function importInitialData() {
  // Read questions data from frontend file
  const questionsPath = path.join(__dirname, '../../../frontend/src/home/questionsData.ts');
  const questionsContent = fs.readFileSync(questionsPath, 'utf-8');
  
  // Extract the questions array using regex (simple approach)
  const questionsMatch = questionsContent.match(/export const questions: Question\[\] = (\[[\s\S]*\]);/);
  if (!questionsMatch) {
    throw new Error('Could not extract questions array from file');
  }
  
  // Convert TypeScript to valid JSON
  let jsonStr = questionsMatch[1]
    .replace(/(\w+):/g, '"$1":')  // Add quotes to keys
    .replace(/,\s*]/g, ']')      // Remove trailing commas
    .replace(/,\s*}/g, '}')      // Remove trailing commas in objects
    .replace(/'/g, '"')          // Replace single quotes with double quotes
    .replace(/`[\s\S]*?`/g, (match) => {
      // Handle template literals
      return '"' + match.slice(1, -1).replace(/\n/g, '\\n').replace(/"/g, '\\"') + '"';
    });
  
  // Fix any remaining issues (like comments)
  jsonStr = jsonStr.replace(/\/\/.*$/gm, '');
  
  const questions = JSON.parse(jsonStr);
  
  // Insert into database
  for (const q of questions) {
    await pool.query(
      `INSERT INTO questions (id, question, level, type, industry, explanation, examples)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [q.id, q.question, q.level, q.type, q.industry || null, q.explanation, JSON.stringify(q.examples)]
    );
  }
  
  console.log(`Imported ${questions.length} questions`);
}

initDatabase();
