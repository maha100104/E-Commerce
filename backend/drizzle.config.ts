import { defineConfig } from "drizzle-kit";

// Use PostgreSQL for production (Render), MySQL for local development
const isProduction = process.env.NODE_ENV === 'production' || process.env.DATABASE_URL;

export default defineConfig(
  isProduction
    ? {
        dialect: "postgresql",
        schema: "./src/schema/user.schema.ts",
        out: "./drizzle-pg",
        dbCredentials: {
          url: process.env.DATABASE_URL!,
        },
      }
    : {
        dialect: "mysql",
        schema: "./src/schema/user.schema.ts",
        out: "./drizzle",
        dbCredentials: {
          host: process.env.DB_HOST || "localhost",
          port: Number(process.env.DB_PORT) || 3306,
          user: process.env.DB_USER || "jwt_user",
          password: process.env.DB_PASSWORD || "Maha@123",
          database: process.env.DB_NAME || "jwt_auth",
        },
      }
);
