import { defineConfig } from 'drizzle-kit';
import 'dotenv/config';

declare const process: {
  env: Record<string, string | undefined>;
};

export default defineConfig({
  schema: './src/db/schema/*.schema.ts',
  out: './src/db/migrations',
  dialect: 'mysql',
  dbCredentials: {
    url: process.env.DATABASE_URL || 'mysql://root:Jay%402025@127.0.0.1:3306/interview',
  },
});
