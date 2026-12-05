/**
 * GENOME-X Database Abstraction Layer (SQLite via sql.js + disk persistence)
 * Supports relational queries for sequence analyses, mutations, and reference benchmarks.
 */

import initSqlJs from 'sql.js';
import type { Database } from 'sql.js';
import fs from 'node:fs';
import path from 'node:path';

const DB_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'genome_x.sqlite');

let dbInstance: Database | null = null;

export async function getDatabase(): Promise<Database> {
  if (dbInstance) {
    return dbInstance;
  }

  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const SQL = await initSqlJs();

  if (fs.existsSync(DB_FILE)) {
    try {
      const fileBuffer = fs.readFileSync(DB_FILE);
      dbInstance = new SQL.Database(fileBuffer);
    } catch {
      dbInstance = new SQL.Database();
    }
  } else {
    dbInstance = new SQL.Database();
  }

  initSchema(dbInstance);
  saveDatabase(dbInstance);
  return dbInstance;
}

export function saveDatabase(db: Database) {
  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_FILE, buffer);
  } catch (err) {
    console.error('Failed to persist SQLite database to disk:', err);
  }
}

function initSchema(db: Database) {
  db.run(`
    CREATE TABLE IF NOT EXISTS simplified_analyses (
      id TEXT PRIMARY KEY,
      sequence_name TEXT NOT NULL,
      virus TEXT NOT NULL,
      reference_id TEXT NOT NULL,
      reference_name TEXT NOT NULL,
      target_gene TEXT NOT NULL,
      sequence_length INTEGER NOT NULL,
      gc_content REAL NOT NULL,
      identity_percent REAL NOT NULL,
      coverage_percent REAL NOT NULL,
      mutation_count INTEGER NOT NULL,
      confirmed_count INTEGER NOT NULL,
      raw_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      is_demonstration INTEGER NOT NULL
    );
  `);
}
