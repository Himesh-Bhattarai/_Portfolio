import { getPrisma } from '@/lib/prisma';
import Dashboard from '@/components/Dashboard';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const record = await getPrisma().content.findUnique({ where: { id: 'site' } });
  if (!record) throw new Error('Portfolio content is missing. Seed the database before starting the site.');
  const content = record.data;

  return <Dashboard content={content} />;
}
