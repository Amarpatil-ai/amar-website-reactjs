-- AlterTable
ALTER TABLE "expenses" ADD COLUMN     "expense_type" TEXT NOT NULL DEFAULT 'office',
ADD COLUMN     "office_balance" DECIMAL(10,2),
ADD COLUMN     "personal_balance" DECIMAL(10,2);

-- CreateIndex
CREATE INDEX "expenses_expense_type_idx" ON "expenses"("expense_type");
