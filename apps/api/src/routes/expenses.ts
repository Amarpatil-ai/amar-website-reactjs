import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { sendSuccess, sendError } from '../utils/responses';
import { authMiddleware } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();
router.use(authMiddleware);

// amount / balance fields come from the frontend as strings when Prisma Decimal
// values are serialized to JSON — z.coerce.number() handles both string and number inputs.
const createSchema = z.object({
  date: z.string(),
  description: z.string().min(1),
  category: z.string().optional().nullable(),
  type: z.enum(['credit', 'debit']),
  expenseType: z.enum(['office', 'personal']).default('office'),
  amount: z.coerce.number().positive(),
  balance: z.coerce.number().optional().nullable(),
  officeBalance: z.coerce.number().optional().nullable(),
  personalBalance: z.coerce.number().optional().nullable(),
  notes: z.string().optional().nullable(),
});

const updateSchema = createSchema.partial();

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 100;

// GET /api/admin/expenses - Get expenses with optional filters and pagination
router.get('/', async (req: Request, res: Response) => {
  try {
    const { startDate, endDate, type, category, expenseType, page: pageStr, limit: limitStr } = req.query;
    const userRole = (req as Request & { userRole?: string }).userRole;

    const where: any = {};
    
    // Auto-filter by role if user is office_expense or personal_expense
    if (userRole === 'office_expense') {
      where.expenseType = 'office';
    } else if (userRole === 'personal_expense') {
      where.expenseType = 'personal';
    } else if (expenseType) {
      // Admin can filter manually
      where.expenseType = expenseType;
    }
    
    if (startDate || endDate) {
      where.date = {};
      if (startDate) {
        where.date.gte = new Date(startDate as string);
      }
      if (endDate) {
        where.date.lte = new Date(endDate as string);
      }
    }

    if (type) {
      where.type = type;
    }

    if (category) {
      where.category = category;
    }

    const usePagination = pageStr !== undefined || limitStr !== undefined;
    const page = Math.max(1, parseInt(String(pageStr), 10) || 1);
    const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, parseInt(String(limitStr), 10) || DEFAULT_PAGE_SIZE));
    const skip = (page - 1) * limit;

    const [totalCount, items] = await Promise.all([
      prisma.expense.count({ where }),
      prisma.expense.findMany({
        where,
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        ...(usePagination ? { skip, take: limit } : {}),
      }),
    ]);

    const totalPages = usePagination ? Math.ceil(totalCount / limit) || 1 : 1;

    // Calculate current balance (sum of all credits - sum of all debits)
    const credits = await prisma.expense.aggregate({
      where: { ...where, type: "credit" },
      _sum: { amount: true },
    });

    const debits = await prisma.expense.aggregate({
      where: { ...where, type: "debit" },
      _sum: { amount: true },
    });

    // Calculate office and personal balances separately
    const officeCredits = await prisma.expense.aggregate({
      where: { ...where, type: "credit", expenseType: "office" },
      _sum: { amount: true },
    });

    const officeDebits = await prisma.expense.aggregate({
      where: { ...where, type: "debit", expenseType: "office" },
      _sum: { amount: true },
    });

    const personalCredits = await prisma.expense.aggregate({
      where: { ...where, type: "credit", expenseType: "personal" },
      _sum: { amount: true },
    });

    const personalDebits = await prisma.expense.aggregate({
      where: { ...where, type: "debit", expenseType: "personal" },
      _sum: { amount: true },
    });

    // Prefer latest running balance on the ledger (matches table Balance column)
    const [latestOffice, latestPersonal] = await Promise.all([
      prisma.expense.findFirst({
        where: { expenseType: "office" },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        select: { officeBalance: true, balance: true },
      }),
      prisma.expense.findFirst({
        where: { expenseType: "personal" },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        select: { personalBalance: true, balance: true },
      }),
    ]);

    const officeBalanceFromLedger =
      latestOffice?.officeBalance != null
        ? Number(latestOffice.officeBalance)
        : latestOffice?.balance != null
          ? Number(latestOffice.balance)
          : null;
    const personalBalanceFromLedger =
      latestPersonal?.personalBalance != null
        ? Number(latestPersonal.personalBalance)
        : latestPersonal?.balance != null
          ? Number(latestPersonal.balance)
          : null;

    // Fallback to aggregate only if no ledger balance exists yet
    const officeBalance =
      officeBalanceFromLedger ??
      Number(officeCredits._sum.amount || 0) -
        Number(officeDebits._sum.amount || 0);
    const personalBalance =
      personalBalanceFromLedger ??
      Number(personalCredits._sum.amount || 0) -
        Number(personalDebits._sum.amount || 0);

    const pagination = usePagination
      ? {
          page,
          limit,
          totalCount,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        }
      : undefined;

    // For office/personal users, only show their own summary
    if (userRole === 'office_expense') {
      sendSuccess(res, {
        expenses: items,
        summary: {
          totalCredits: Number(officeCredits._sum.amount || 0),
          totalDebits: Number(officeDebits._sum.amount || 0),
          currentBalance: officeBalance,
          officeBalance,
          personalBalance: 0, // Not shown but kept for consistency
          count: totalCount,
        },
        pagination,
      });
    } else if (userRole === 'personal_expense') {
      sendSuccess(res, {
        expenses: items,
        summary: {
          totalCredits: Number(personalCredits._sum.amount || 0),
          totalDebits: Number(personalDebits._sum.amount || 0),
          currentBalance: personalBalance,
          officeBalance: 0, // Not shown but kept for consistency
          personalBalance,
          count: totalCount,
        },
        pagination,
      });
    } else {
      // Admin (though they shouldn't access this, but just in case)
      const totalCredits = credits._sum.amount || 0;
      const totalDebits = debits._sum.amount || 0;
      sendSuccess(res, {
        expenses: items,
        summary: {
          totalCredits: Number(totalCredits),
          totalDebits: Number(totalDebits),
          currentBalance: Number(totalCredits) - Number(totalDebits),
          officeBalance,
          personalBalance,
          count: totalCount,
        },
        pagination,
      });
    }
  } catch (error) {
    console.error('Error fetching expenses:', error);
    sendError(res, 'SERVER_ERROR', 'Failed to fetch expenses', 500);
  }
});

// POST /api/admin/expenses - Create new expense
router.post('/', async (req: Request, res: Response) => {
  try {
    const userRole = (req as Request & { userRole?: string }).userRole;
    
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, parsed.error.errors);
      return;
    }

    // Auto-set expenseType based on user role
    if (userRole === 'office_expense') {
      parsed.data.expenseType = 'office';
    } else if (userRole === 'personal_expense') {
      parsed.data.expenseType = 'personal';
    }

    const { date, amount, type, expenseType } = parsed.data;

    // Calculate balance ONLY for the specific expense type (office or personal)
    // No mixing between office and personal expenses
    const lastOfficeExpense = await prisma.expense.findFirst({
      where: { expenseType: "office" },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });

    let officeBalance: number;
    if (expenseType === 'office') {
      if (lastOfficeExpense?.officeBalance !== null && lastOfficeExpense?.officeBalance !== undefined) {
        const lastBalance = Number(lastOfficeExpense.officeBalance);
        officeBalance = type === 'credit' 
          ? lastBalance + amount 
          : lastBalance - amount;
      } else {
        const officeCredits = await prisma.expense.aggregate({
          where: { type: 'credit', expenseType: 'office' },
          _sum: { amount: true },
        });
        const officeDebits = await prisma.expense.aggregate({
          where: { type: 'debit', expenseType: 'office' },
          _sum: { amount: true },
        });
        const currentBalance = Number(officeCredits._sum.amount || 0) - Number(officeDebits._sum.amount || 0);
        officeBalance = type === 'credit' 
          ? currentBalance + amount 
          : currentBalance - amount;
      }
    } else {
      // Keep the last office balance
      officeBalance = lastOfficeExpense?.officeBalance !== null && lastOfficeExpense?.officeBalance !== undefined
        ? Number(lastOfficeExpense.officeBalance)
        : null;
    }

    // Calculate personal balance
    const lastPersonalExpense = await prisma.expense.findFirst({
      where: { expenseType: "personal" },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });

    let personalBalance: number;
    if (expenseType === 'personal') {
      if (lastPersonalExpense?.personalBalance !== null && lastPersonalExpense?.personalBalance !== undefined) {
        const lastBalance = Number(lastPersonalExpense.personalBalance);
        personalBalance = type === 'credit' 
          ? lastBalance + amount 
          : lastBalance - amount;
      } else {
        const personalCredits = await prisma.expense.aggregate({
          where: { type: 'credit', expenseType: 'personal' },
          _sum: { amount: true },
        });
        const personalDebits = await prisma.expense.aggregate({
          where: { type: 'debit', expenseType: 'personal' },
          _sum: { amount: true },
        });
        const currentBalance = Number(personalCredits._sum.amount || 0) - Number(personalDebits._sum.amount || 0);
        personalBalance = type === 'credit' 
          ? currentBalance + amount 
          : currentBalance - amount;
      }
    } else {
      // Keep the last personal balance
      personalBalance = lastPersonalExpense?.personalBalance !== null && lastPersonalExpense?.personalBalance !== undefined
        ? Number(lastPersonalExpense.personalBalance)
        : null;
    }

    // Parse date string (handles both YYYY-MM-DD and ISO format)
    const expenseDate = new Date(date);
    if (isNaN(expenseDate.getTime())) {
      sendError(res, 'VALIDATION_ERROR', 'Invalid date format', 400);
      return;
    }

    // Legacy balance field: use the balance for the expense type being created
    const balance = expenseType === 'office'
      ? (officeBalance !== null && officeBalance !== undefined ? officeBalance : undefined)
      : expenseType === 'personal'
        ? (personalBalance !== null && personalBalance !== undefined ? personalBalance : undefined)
        : undefined;

    const item = await prisma.expense.create({
      data: {
        ...parsed.data,
        date: expenseDate,
        balance: balance,
        officeBalance: officeBalance !== null && officeBalance !== undefined ? officeBalance : undefined,
        personalBalance: personalBalance !== null && personalBalance !== undefined ? personalBalance : undefined,
      },
    });

    sendSuccess(res, item, 201);
  } catch (error) {
    console.error('Error creating expense:', error);
    sendError(res, 'SERVER_ERROR', 'Failed to create expense', 500);
  }
});

// PUT /api/admin/expenses/:id - Update expense
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const userRole = (req as Request & { userRole?: string }).userRole;
    
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, parsed.error.errors);
      return;
    }

    const existing = await prisma.expense.findUnique({
      where: { id: req.params.id },
    });

    if (!existing) {
      sendError(res, 'NOT_FOUND', 'Expense not found', 404);
      return;
    }

    // Prevent users from changing expenseType if they're role-restricted
    if (userRole === 'office_expense' && existing.expenseType !== 'office') {
      sendError(res, 'FORBIDDEN', 'You can only modify office expenses', 403);
      return;
    }
    if (userRole === 'personal_expense' && existing.expenseType !== 'personal') {
      sendError(res, 'FORBIDDEN', 'You can only modify personal expenses', 403);
      return;
    }

    // Auto-set expenseType based on user role
    if (userRole === 'office_expense') {
      parsed.data.expenseType = 'office';
    } else if (userRole === 'personal_expense') {
      parsed.data.expenseType = 'personal';
    }

    // If amount or type changed, recalculate balances for this and all subsequent expenses
    const needsRecalculation = parsed.data.amount !== undefined || parsed.data.type !== undefined;

    let data: any = { ...parsed.data };
    if (parsed.data.date) {
      data.date = parsed.data.date instanceof Date ? parsed.data.date : new Date(parsed.data.date);
    }

    if (needsRecalculation) {
      const expenseTypeToRecalc = parsed.data.expenseType || existing.expenseType;
      
      // Recalculate balance ONLY for the specific expense type (office or personal)
      const expensesBefore = await prisma.expense.findMany({
        where: {
          expenseType: expenseTypeToRecalc,
          date: { lte: existing.date },
          id: { not: req.params.id },
        },
        orderBy: { date: 'asc' },
      });

      // Calculate balance up to this point (only for this expense type)
      let runningBalance = 0;
      for (const exp of expensesBefore) {
        if (exp.type === 'credit') {
          runningBalance += Number(exp.amount);
        } else {
          runningBalance -= Number(exp.amount);
        }
      }

      // Add this transaction
      const newAmount = parsed.data.amount !== undefined ? parsed.data.amount : Number(existing.amount);
      const newType = parsed.data.type !== undefined ? parsed.data.type : existing.type;
      runningBalance = newType === 'credit' 
        ? runningBalance + newAmount 
        : runningBalance - newAmount;

      // Set the appropriate balance field
      if (expenseTypeToRecalc === 'office') {
        data.officeBalance = runningBalance;
        data.balance = runningBalance;
      } else {
        data.personalBalance = runningBalance;
        data.balance = runningBalance;
      }

      // Update all subsequent expenses of the same type
      const subsequentExpenses = await prisma.expense.findMany({
        where: {
          expenseType: expenseTypeToRecalc,
          date: { gte: existing.date },
          id: { not: req.params.id },
        },
        orderBy: { date: 'asc' },
      });

      for (const exp of subsequentExpenses) {
        if (exp.type === 'credit') {
          runningBalance += Number(exp.amount);
        } else {
          runningBalance -= Number(exp.amount);
        }
        const updateData: any = {};
        if (expenseTypeToRecalc === 'office') {
          updateData.officeBalance = runningBalance;
        } else {
          updateData.personalBalance = runningBalance;
        }
        updateData.balance = runningBalance;
        await prisma.expense.update({
          where: { id: exp.id },
          data: updateData,
        });
      }
    }

    const item = await prisma.expense.update({
      where: { id: req.params.id },
      data,
    });

    sendSuccess(res, item);
  } catch (error) {
    console.error('Error updating expense:', error);
    sendError(res, 'SERVER_ERROR', 'Failed to update expense', 500);
  }
});

// DELETE /api/admin/expenses/:id - Delete expense
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const userRole = (req as Request & { userRole?: string }).userRole;
    
    const existing = await prisma.expense.findUnique({
      where: { id: req.params.id },
    });

    if (!existing) {
      sendError(res, 'NOT_FOUND', 'Expense not found', 404);
      return;
    }

    // Prevent users from deleting expenses they don't have access to
    if (userRole === 'office_expense' && existing.expenseType !== 'office') {
      sendError(res, 'FORBIDDEN', 'You can only delete office expenses', 403);
      return;
    }
    if (userRole === 'personal_expense' && existing.expenseType !== 'personal') {
      sendError(res, 'FORBIDDEN', 'You can only delete personal expenses', 403);
      return;
    }

    await prisma.expense.delete({ where: { id: req.params.id } });

    // Recalculate balances ONLY for the deleted expense's type (office or personal)
    const expenseType = existing.expenseType;
    
    const subsequentExpenses = await prisma.expense.findMany({
      where: {
        expenseType: expenseType,
        date: { gte: existing.date },
      },
      orderBy: { date: 'asc' },
    });

    // Calculate balance up to the deleted expense (only for this expense type)
    const expensesBefore = await prisma.expense.findMany({
      where: {
        expenseType: expenseType,
        date: { lt: existing.date },
      },
      orderBy: { date: 'asc' },
    });

    let runningBalance = 0;
    for (const exp of expensesBefore) {
      if (exp.type === 'credit') {
        runningBalance += Number(exp.amount);
      } else {
        runningBalance -= Number(exp.amount);
      }
    }

    // Update subsequent expenses of the same type only
    for (const exp of subsequentExpenses) {
      if (exp.type === 'credit') {
        runningBalance += Number(exp.amount);
      } else {
        runningBalance -= Number(exp.amount);
      }
      const updateData: any = {};
      if (expenseType === 'office') {
        updateData.officeBalance = runningBalance;
      } else {
        updateData.personalBalance = runningBalance;
      }
      updateData.balance = runningBalance;
      await prisma.expense.update({
        where: { id: exp.id },
        data: updateData,
      });
    }

    sendSuccess(res, { deleted: true });
  } catch (error) {
    console.error('Error deleting expense:', error);
    sendError(res, 'SERVER_ERROR', 'Failed to delete expense', 500);
  }
});

// GET /api/admin/expenses/summary - Get summary statistics
router.get('/summary', async (req: Request, res: Response) => {
  try {
    const userRole = (req as Request & { userRole?: string }).userRole;
    
    // Office expense users - only office data
    if (userRole === 'office_expense') {
      const officeCredits = await prisma.expense.aggregate({
        where: { type: 'credit', expenseType: 'office' },
        _sum: { amount: true },
        _count: true,
      });

      const officeDebits = await prisma.expense.aggregate({
        where: { type: 'debit', expenseType: 'office' },
        _sum: { amount: true },
        _count: true,
      });

      const latestOffice = await prisma.expense.findFirst({
        where: { expenseType: "office" },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        select: { officeBalance: true, balance: true },
      });
      const officeBalance =
        latestOffice?.officeBalance != null
          ? Number(latestOffice.officeBalance)
          : latestOffice?.balance != null
            ? Number(latestOffice.balance)
            : Number(officeCredits._sum.amount || 0) -
              Number(officeDebits._sum.amount || 0);

      const expensesByCategory = await prisma.expense.groupBy({
        by: ['category'],
        where: { type: 'debit', expenseType: 'office' },
        _sum: { amount: true },
      });

      sendSuccess(res, {
        totalCredits: Number(officeCredits._sum.amount || 0),
        totalDebits: Number(officeDebits._sum.amount || 0),
        currentBalance: officeBalance,
        officeBalance,
        personalBalance: 0,
        creditCount: officeCredits._count,
        debitCount: officeDebits._count,
        expensesByCategory: expensesByCategory.map((item) => ({
          category: item.category || 'Uncategorized',
          total: Number(item._sum.amount || 0),
        })),
      });
      return;
    }

    // Personal expense users - only personal data
    if (userRole === 'personal_expense') {
      const personalCredits = await prisma.expense.aggregate({
        where: { type: 'credit', expenseType: 'personal' },
        _sum: { amount: true },
        _count: true,
      });

      const personalDebits = await prisma.expense.aggregate({
        where: { type: 'debit', expenseType: 'personal' },
        _sum: { amount: true },
        _count: true,
      });

      const latestPersonal = await prisma.expense.findFirst({
        where: { expenseType: "personal" },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        select: { personalBalance: true, balance: true },
      });
      const personalBalance =
        latestPersonal?.personalBalance != null
          ? Number(latestPersonal.personalBalance)
          : latestPersonal?.balance != null
            ? Number(latestPersonal.balance)
            : Number(personalCredits._sum.amount || 0) -
              Number(personalDebits._sum.amount || 0);

      const expensesByCategory = await prisma.expense.groupBy({
        by: ['category'],
        where: { type: 'debit', expenseType: 'personal' },
        _sum: { amount: true },
      });

      sendSuccess(res, {
        totalCredits: Number(personalCredits._sum.amount || 0),
        totalDebits: Number(personalDebits._sum.amount || 0),
        currentBalance: personalBalance,
        officeBalance: 0,
        personalBalance,
        creditCount: personalCredits._count,
        debitCount: personalDebits._count,
        expensesByCategory: expensesByCategory.map((item) => ({
          category: item.category || 'Uncategorized',
          total: Number(item._sum.amount || 0),
        })),
      });
      return;
    }

    // Admin (shouldn't access but just in case) - separate data
    const officeCredits = await prisma.expense.aggregate({
      where: { type: 'credit', expenseType: 'office' },
      _sum: { amount: true },
    });

    const officeDebits = await prisma.expense.aggregate({
      where: { type: 'debit', expenseType: 'office' },
      _sum: { amount: true },
    });

    const personalCredits = await prisma.expense.aggregate({
      where: { type: 'credit', expenseType: 'personal' },
      _sum: { amount: true },
    });

    const personalDebits = await prisma.expense.aggregate({
      where: { type: 'debit', expenseType: 'personal' },
      _sum: { amount: true },
    });

    const officeBalance = Number(officeCredits._sum.amount || 0) - Number(officeDebits._sum.amount || 0);
    const personalBalance = Number(personalCredits._sum.amount || 0) - Number(personalDebits._sum.amount || 0);

    sendSuccess(res, {
      totalCredits: Number(officeCredits._sum.amount || 0) + Number(personalCredits._sum.amount || 0),
      totalDebits: Number(officeDebits._sum.amount || 0) + Number(personalDebits._sum.amount || 0),
      currentBalance: officeBalance + personalBalance,
      officeBalance,
      personalBalance,
      creditCount: 0,
      debitCount: 0,
      expensesByCategory: [],
    });
  } catch (error) {
    console.error('Error fetching summary:', error);
    sendError(res, 'SERVER_ERROR', 'Failed to fetch summary', 500);
  }
});

export default router;
