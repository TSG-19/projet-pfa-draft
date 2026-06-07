// prisma/seed.js
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // Seed categories
  const categories = await Promise.all([
    prisma.category.upsert({ where: { id: 1 }, update: {}, create: { nom: 'Journal' } }),
    prisma.category.upsert({ where: { id: 2 }, update: {}, create: { nom: 'Conférence' } }),
    prisma.category.upsert({ where: { id: 3 }, update: {}, create: { nom: 'Chapitre de livre' } }),
  ]);

  // Seed admin user
  const hashedPassword = await bcrypt.hash('admin123', 12);
  await prisma.user.upsert({
    where: { email: 'admin@ensias.ma' },
    update: {},
    create: {
      nom: 'Administrateur ENSIAS',
      email: 'admin@ensias.ma',
      motDePasse: hashedPassword,
      role: 'ADMIN',
    },
  });

  console.log('✅ Seed terminé avec succès');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
