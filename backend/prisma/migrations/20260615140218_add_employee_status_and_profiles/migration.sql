-- AlterTable
ALTER TABLE "СОТРУДНИК" ADD COLUMN     "Статус" TEXT NOT NULL DEFAULT 'ACTIVE';

-- CreateTable
CREATE TABLE "ХАРАКТЕРИСТИКИ_РЕЖИССЕРА" (
    "ID_сотрудника" INTEGER NOT NULL,
    "Количество_постановок" INTEGER NOT NULL DEFAULT 0,
    "Режиссерский_стиль" VARCHAR(255),

    CONSTRAINT "ХАРАКТЕРИСТИКИ_РЕЖИССЕРА_pkey" PRIMARY KEY ("ID_сотрудника")
);

-- CreateTable
CREATE TABLE "ХАРАКТЕРИСТИКИ_СВЕТОВИКА" (
    "ID_сотрудника" INTEGER NOT NULL,
    "Световой_пульт" VARCHAR(100),
    "Стаж_работы_со_светом" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ХАРАКТЕРИСТИКИ_СВЕТОВИКА_pkey" PRIMARY KEY ("ID_сотрудника")
);

-- AddForeignKey
ALTER TABLE "ХАРАКТЕРИСТИКИ_РЕЖИССЕРА" ADD CONSTRAINT "ХАРАКТЕРИСТИКИ_РЕЖИССЕРА_ID_сот_fkey" FOREIGN KEY ("ID_сотрудника") REFERENCES "СОТРУДНИК"("ID_сотрудника") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ХАРАКТЕРИСТИКИ_СВЕТОВИКА" ADD CONSTRAINT "ХАРАКТЕРИСТИКИ_СВЕТОВИКА_ID_сот_fkey" FOREIGN KEY ("ID_сотрудника") REFERENCES "СОТРУДНИК"("ID_сотрудника") ON DELETE CASCADE ON UPDATE CASCADE;
