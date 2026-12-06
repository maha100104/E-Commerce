import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as fs from "fs";
import * as path from "path";

// Manually parse .env variables to avoid NestJS ConfigModule import race conditions
function loadEnv() {
  const possiblePaths = [
    path.resolve(__dirname, "../../.env"),
    path.resolve(__dirname, "../.env"),
    path.resolve(process.cwd(), ".env"),
    path.resolve(process.cwd(), "src/.env")
  ];
  for (const envPath of possiblePaths) {
    if (fs.existsSync(envPath)) {
      try {
        const envConfig = fs.readFileSync(envPath, "utf8");
        envConfig.split("\n").forEach((line) => {
          const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
          if (match) {
            const key = match[1];
            let val = match[2] || "";
            if (val.length > 0 && val.startsWith('"') && val.endsWith('"')) {
              val = val.substring(1, val.length - 1);
            }
            if (!process.env[key]) {
              process.env[key] = val;
            }
          }
        });
        break; // Stop after loading the first valid env file found
      } catch (err) {
        console.error(`Error reading env file at ${envPath}:`, err);
      }
    }
  }
}

loadEnv();

// Support both PostgreSQL (Render) and MySQL (Local)
const isPostgres = process.env.DATABASE_URL?.includes('postgres') || process.env.DB_TYPE === 'postgres';

let db: any;

if (isPostgres) {
  // PostgreSQL connection (for Render deployment)
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });
  db = drizzle(pool);
} else {
  // MySQL connection (for local development)
  const mysql = require('mysql2/promise');
  const { drizzle: drizzleMysql } = require('drizzle-orm/mysql2');
  
  const connection = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });
  db = drizzleMysql(connection);
}

export { db };