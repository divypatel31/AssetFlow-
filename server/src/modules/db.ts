// 1. Force dotenv to load immediately during the import phase
import 'dotenv/config'; 

import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

// 2. Grab the URL from the environment
const connectionString = process.env.DATABASE_URL;

// 3. Throw a clear error if it's missing
if (!connectionString) {
  throw new Error("DATABASE_URL is missing. Check your .env file!");
}

// 4. Initialize the pool
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

export const prisma = new PrismaClient({ adapter });