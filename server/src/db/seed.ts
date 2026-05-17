import bcrypt from 'bcrypt';
import { eq } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from './index.js';
import { leadsTable, usersTable } from './schema.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function seed() {
  migrate(db, { migrationsFolder: path.resolve(__dirname, '../../drizzle') });

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, 'admin@smartleads.com'));
  if (existing.length > 0) {
    console.log('Seed data already exists. Skipping.');
    return;
  }

  const passwordHash = await bcrypt.hash('password123', 10);

  const [admin] = await db
    .insert(usersTable)
    .values({
      name: 'Admin User',
      email: 'admin@smartleads.com',
      passwordHash,
      role: 'admin',
    })
    .returning();

  const [user] = await db
    .insert(usersTable)
    .values({
      name: 'Sales Rep',
      email: 'sales@smartleads.com',
      passwordHash,
      role: 'user',
    })
    .returning();

  const sampleLeads = [
    { name: 'Alice Johnson', email: 'alice@acme.com', company: 'Acme Corp', source: 'Website', status: 'New' as const, phone: '555-0101' },
    { name: 'Bob Smith', email: 'bob@tech.io', company: 'Tech.io', source: 'Referral', status: 'Contacted' as const, phone: '555-0102' },
    { name: 'Carol Davis', email: 'carol@startup.co', company: 'Startup Co', source: 'LinkedIn', status: 'Qualified' as const, phone: '555-0103' },
    { name: 'Dan Wilson', email: 'dan@oldco.com', company: 'OldCo', source: 'Cold Call', status: 'Lost' as const, phone: '555-0104' },
    { name: 'Eve Martinez', email: 'eve@growth.com', company: 'Growth Labs', source: 'Website', status: 'New' as const },
    { name: 'Frank Lee', email: 'frank@enterprise.net', company: 'Enterprise Net', source: 'Trade Show', status: 'Contacted' as const },
  ];

  for (const lead of sampleLeads) {
    await db.insert(leadsTable).values({
      ...lead,
      createdBy: admin.id,
      assignedTo: user.id,
      notes: `Sample lead for ${lead.name}`,
    });
  }

  console.log('Seed complete.');
  console.log('  admin@smartleads.com / password123 (admin)');
  console.log('  sales@smartleads.com / password123 (user)');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
