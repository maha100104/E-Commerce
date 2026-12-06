import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import * as path from 'path';
import bcrypt from 'bcrypt';

async function runMigrations() {
  if (!process.env.DATABASE_URL || !process.env.DATABASE_URL.includes('postgres')) {
    console.log('Skipping migrations (not using PostgreSQL)');
    return;
  }

  console.log('Running database migrations...');
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });

  const db = drizzle(pool);

  try {
    const migrationsPath = path.join(__dirname, '../../drizzle-pg');
    console.log('Migrations folder:', migrationsPath);
    await migrate(db, { migrationsFolder: migrationsPath });
    console.log('Migrations completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

async function seedAdminUser() {
  if (!process.env.DATABASE_URL || !process.env.DATABASE_URL.includes('postgres')) {
    console.log('Skipping admin seed (not using PostgreSQL)');
    return;
  }

  console.log('Checking for admin user...');
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });

  try {
    // Check if admin exists
    const checkResult = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      ['maha044440@gmail.com']
    );

    if (checkResult.rows.length > 0) {
      console.log('Admin user already exists!');
      return;
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash('Admin@1510', 10);
    await pool.query(
      `INSERT INTO users (name, email, password, role, created_at) 
       VALUES ($1, $2, $3, $4, NOW())`,
      ['Maha', 'maha044440@gmail.com', hashedPassword, 'admin']
    );

    console.log('✅ Admin user created successfully!');
    console.log('Email: maha044440@gmail.com');
    console.log('Password: Admin@1510');
  } catch (error) {
    console.error('Failed to seed admin user:', error);
  } finally {
    await pool.end();
  }
}

async function bootstrap() {
  // Run migrations first
  await runMigrations();
  
  // Seed admin user
  await seedAdminUser();

  const app = await NestFactory.create(AppModule);
  
  // Disable caching for all responses
  app.use((req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    next();
  });
  
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });
  await app.listen(process.env.PORT ?? 3000);
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
