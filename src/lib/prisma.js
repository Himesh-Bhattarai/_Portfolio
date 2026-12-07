import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

let client;

export function getPrisma() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured');
  if (!client) {
    client = globalThis.__portfolioPrisma || new PrismaClient({
      adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
    });
    if (process.env.NODE_ENV !== 'production') globalThis.__portfolioPrisma = client;
  }
  return client;
}
