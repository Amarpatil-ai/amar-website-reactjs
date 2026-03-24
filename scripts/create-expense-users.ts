import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const prisma = new PrismaClient();

async function upsertUser(email: string, password: string, role: string) {
  const passwordHash = await bcrypt.hash(password, 12);
  return prisma.user.upsert({
    where: { email },
    update: { passwordHash, role },
    create: { email, passwordHash, role },
    select: { email: true, role: true },
  });
}

async function main() {
  const officeEmail = 'office@expense.com';
  const personalEmail = 'personal@expense.com';
  const officePassword = 'Office@123';
  const personalPassword = 'Personal@123';

  const office = await upsertUser(officeEmail, officePassword, 'office_expense');
  const personal = await upsertUser(personalEmail, personalPassword, 'personal_expense');

  // Print credentials for local/dev convenience
  console.log('Created/updated expense users:');
  console.log(`- ${office.email} (${office.role}) password: ${officePassword}`);
  console.log(`- ${personal.email} (${personal.role}) password: ${personalPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

