import { Pool } from "pg";
import bcrypt from "bcrypt";

async function seedAdmin() {
  console.log("Starting admin user creation...");
  
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not set!");
    process.exit(1);
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });

  try {
    // Check if admin user already exists
    const checkResult = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      ['maha044440@gmail.com']
    );

    if (checkResult.rows.length > 0) {
      console.log('Admin user already exists!');
      await pool.end();
      return;
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash('Admin@1510', 10);

    // Insert admin user
    const result = await pool.query(
      `INSERT INTO users (name, email, password, role, created_at) 
       VALUES ($1, $2, $3, $4, NOW()) 
       RETURNING id, name, email, role`,
      ['Maha', 'maha044440@gmail.com', hashedPassword, 'admin']
    );

    console.log('Admin user created successfully!');
    console.log('User details:', result.rows[0]);
    console.log('\nYou can now login with:');
    console.log('Email: maha044440@gmail.com');
    console.log('Password: Admin@1510');
    
  } catch (error) {
    console.error('Failed to create admin user:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seedAdmin();
