import { getPrisma } from '@/lib/prisma';

const SITE_URL = 'https://himeshchanchal.com.np';
export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const projects = await getPrisma().project.findMany({ select: { slug: true, updatedAt: true } });

  const staticRoutes = ['', '/now', '/uses'].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: path === '' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : 0.5,
  }));

  const projectRoutes = projects.map((p) => ({
    url: `${SITE_URL}/projects/${p.slug}`,
    lastModified: p.updatedAt || new Date(),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...projectRoutes];
}
