/**
 * Recover expenses from PostgreSQL 18 (port 5433) into the active PG 16 database (port 5432).
 * Also keeps Feb + early-March + today's entries that only exist on PG 16.
 *
 * PG18 is started automatically if not running. Stop it after with:
 *   /opt/homebrew/opt/postgresql@18/bin/pg_ctl -D /opt/homebrew/var/postgresql@18 stop
 */
import { execSync } from 'child_process';
import { PrismaClient } from '@prisma/client';

const PG18_URL =
  process.env.PG18_DATABASE_URL ||
  'postgresql://amarpatil:asdfg%40123@localhost:5433/pm_portfolio';

const PG18_CTL = '/opt/homebrew/opt/postgresql@18/bin/pg_ctl';
const PG18_DATA = '/opt/homebrew/var/postgresql@18';

type ExpenseRow = {
  id: string;
  date: Date;
  description: string;
  category: string | null;
  type: string;
  expenseType: string;
  amount: { toString(): string };
  balance: { toString(): string } | null;
  officeBalance: { toString(): string } | null;
  personalBalance: { toString(): string } | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
};

let startedPg18 = false;

function ensurePg18Running(): void {
  try {
    execSync(`${PG18_CTL} -D ${PG18_DATA} status`, { stdio: 'pipe' });
    console.log('PostgreSQL 18 already running on port 5433.');
    return;
  } catch {
    // not running — start it
  }

  console.log('Starting PostgreSQL 18 on port 5433...');
  try {
    execSync(`${PG18_CTL} -D ${PG18_DATA} -o "-p 5433" start`, { stdio: 'inherit' });
    startedPg18 = true;
    // brief wait for accept connections
    execSync('sleep 2');
    console.log('PostgreSQL 18 started.');
  } catch (e) {
    throw new Error(
      `Could not start PostgreSQL 18. Install with: brew install postgresql@18\n` +
        `Or set PG18_DATABASE_URL if your backup is elsewhere.\n` +
        String(e)
    );
  }
}

function key(e: { date: Date; description: string; amount: { toString(): string }; type: string }) {
  return `${e.date.toISOString().slice(0, 10)}|${e.type}|${e.amount.toString()}|${e.description.trim().toLowerCase()}`;
}

function recalcBalances(rows: ExpenseRow[]): ExpenseRow[] {
  let officeBalance = 0;
  return rows.map((row) => {
    const amount = Number(row.amount);
    if (row.expenseType === 'office') {
      officeBalance = row.type === 'credit' ? officeBalance + amount : officeBalance - amount;
      return {
        ...row,
        balance: officeBalance as unknown as ExpenseRow['balance'],
        officeBalance: officeBalance as unknown as ExpenseRow['officeBalance'],
        personalBalance: row.personalBalance,
      };
    }
    return row;
  });
}

async function main() {
  const pg16 = new PrismaClient();
  const currentCount = await pg16.expense.count();

  if (currentCount >= 100) {
    console.log(`PG16 already has ${currentCount} expenses — recovery looks complete.`);
    console.log('To force re-run anyway: FORCE_RECOVER=1 npm run recover:expenses');
    if (process.env.FORCE_RECOVER !== '1') {
      await pg16.$disconnect();
      return;
    }
    console.log('FORCE_RECOVER=1 — continuing...\n');
  }

  ensurePg18Running();

  const pg18 = new PrismaClient({ datasources: { db: { url: PG18_URL } } });

  try {
    console.log('Reading expenses from PostgreSQL 18 (port 5433)...');
    const fromPg18 = await pg18.expense.findMany({ orderBy: [{ date: 'asc' }, { createdAt: 'asc' }] });
    console.log(`  PG18: ${fromPg18.length} records`);

    if (fromPg18.length === 0) {
      console.error('No expenses found in PG18 backup. Nothing to recover.');
      return;
    }

    console.log('Reading expenses from PostgreSQL 16 (port 5432)...');
    const fromPg16 = await pg16.expense.findMany({ orderBy: [{ date: 'asc' }, { createdAt: 'asc' }] });
    console.log(`  PG16: ${fromPg16.length} records`);

    const pg18Keys = new Set(fromPg18.map(key));
    const pg16Only = fromPg16.filter((e) => !pg18Keys.has(key(e)));
    console.log(`  PG16-only (not in PG18): ${pg16Only.length} records`);

    const merged = [...fromPg18, ...pg16Only].sort((a, b) => {
      const d = a.date.getTime() - b.date.getTime();
      if (d !== 0) return d;
      return a.createdAt.getTime() - b.createdAt.getTime();
    });

    const withBalances = recalcBalances(merged as ExpenseRow[]);
    console.log(`\nMerged total: ${withBalances.length} records`);

    const byMonth: Record<string, number> = {};
    for (const e of withBalances) {
      const m = e.date.toISOString().slice(0, 7);
      byMonth[m] = (byMonth[m] || 0) + 1;
    }
    console.log('By month:', byMonth);

    console.log('\nReplacing expenses in PG16...');
    await pg16.$transaction(async (tx) => {
      await tx.expense.deleteMany({});
      for (const row of withBalances) {
        await tx.expense.create({
          data: {
            id: row.id,
            date: row.date,
            description: row.description,
            category: row.category,
            type: row.type,
            expenseType: row.expenseType,
            amount: row.amount,
            balance: row.balance,
            officeBalance: row.officeBalance,
            personalBalance: row.personalBalance,
            notes: row.notes,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
          },
        });
      }
    });

    const finalCount = await pg16.expense.count();
    console.log(`\nDone! PG16 now has ${finalCount} expense records.`);
    console.log('Refresh the app and log in as office@expense.com to view them.');
  } finally {
    await pg16.$disconnect();
    await pg18.$disconnect();
    if (startedPg18) {
      console.log('\n(Left PostgreSQL 18 running on port 5433 for future recoveries.)');
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
