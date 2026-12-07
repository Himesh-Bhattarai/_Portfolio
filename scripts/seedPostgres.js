import { config } from 'dotenv';
import { getPrisma } from '../src/lib/prisma.js';
import { contentData } from './seedContent.js';
import { updates } from './updateFromRewrite.js';

config({ path: '.env.local', quiet: true });
config({ quiet: true });

const prisma = getPrisma();
try {
  const site = await prisma.content.createMany({ data: [{ id: 'site', data: contentData }], skipDuplicates: true });
  const projects = contentData.projects.map((card) => ({
    slug: card.slug,
    data: { slug: card.slug, banner: card.image, ...updates[card.slug] },
  }));
  const inserted = await prisma.project.createMany({ data: projects, skipDuplicates: true });
  console.log(`Created ${site.count} site content record and ${inserted.count} projects; existing records were left unchanged.`);
} finally {
  await prisma.$disconnect();
}
