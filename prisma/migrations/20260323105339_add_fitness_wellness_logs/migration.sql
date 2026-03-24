-- CreateTable
CREATE TABLE "fitness_water_logs" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "logged_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "amount_ml" INTEGER NOT NULL,
    "notes" TEXT,

    CONSTRAINT "fitness_water_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fitness_diet_logs" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "eaten_at" TIMESTAMP(3) NOT NULL,
    "meal_type" TEXT,
    "description" TEXT NOT NULL,
    "calories" INTEGER,
    "notes" TEXT,

    CONSTRAINT "fitness_diet_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fitness_sleep_logs" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "night_date" TIMESTAMP(3) NOT NULL,
    "bed_time" TIMESTAMP(3),
    "wake_time" TIMESTAMP(3),
    "duration_minutes" INTEGER,
    "quality" INTEGER,
    "source" TEXT NOT NULL DEFAULT 'manual',
    "notes" TEXT,

    CONSTRAINT "fitness_sleep_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fitness_workout_routines" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "exercises" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fitness_workout_routines_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "fitness_water_logs_user_id_logged_at_idx" ON "fitness_water_logs"("user_id", "logged_at");

-- CreateIndex
CREATE INDEX "fitness_diet_logs_user_id_eaten_at_idx" ON "fitness_diet_logs"("user_id", "eaten_at");

-- CreateIndex
CREATE INDEX "fitness_sleep_logs_user_id_night_date_idx" ON "fitness_sleep_logs"("user_id", "night_date");

-- CreateIndex
CREATE INDEX "fitness_workout_routines_user_id_idx" ON "fitness_workout_routines"("user_id");

-- AddForeignKey
ALTER TABLE "fitness_water_logs" ADD CONSTRAINT "fitness_water_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fitness_diet_logs" ADD CONSTRAINT "fitness_diet_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fitness_sleep_logs" ADD CONSTRAINT "fitness_sleep_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fitness_workout_routines" ADD CONSTRAINT "fitness_workout_routines_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
