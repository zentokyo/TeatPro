-- CreateTable
CREATE TABLE "ПРАВО" (
    "ID_права" SERIAL NOT NULL,
    "Название" VARCHAR(100) NOT NULL,
    "Код_права" VARCHAR(50) NOT NULL,
    "Описание" VARCHAR(255) NOT NULL,

    CONSTRAINT "ПРАВО_pkey" PRIMARY KEY ("ID_права")
);

-- CreateTable
CREATE TABLE "РОЛЬ_ПОЛЬЗОВАТЕЛЯ" (
    "ID_роли" SERIAL NOT NULL,
    "Название" VARCHAR(100) NOT NULL,
    "Описание" VARCHAR(255) NOT NULL,

    CONSTRAINT "РОЛЬ_ПОЛЬЗОВАТЕЛЯ_pkey" PRIMARY KEY ("ID_роли")
);

-- CreateTable
CREATE TABLE "РОЛЬ_ПОЛЬЗОВАТЕЛЯ_Х_ПРАВО" (
    "ID_роли" INTEGER NOT NULL,
    "ID_права" INTEGER NOT NULL,

    CONSTRAINT "РОЛЬ_ПОЛЬЗОВАТЕЛЯ_Х_ПРАВО_pkey" PRIMARY KEY ("ID_роли","ID_права")
);

-- CreateTable
CREATE TABLE "ПОЛЬЗОВАТЕЛЬ_СИСТЕМЫ" (
    "ID_сотрудника" INTEGER NOT NULL,
    "Логин" VARCHAR(50) NOT NULL,
    "Пароль_хэш" VARCHAR(255) NOT NULL,
    "Email" VARCHAR(100) NOT NULL,
    "Дата_создания" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ПОЛЬЗОВАТЕЛЬ_СИСТЕМЫ_pkey" PRIMARY KEY ("ID_сотрудника")
);

-- CreateTable
CREATE TABLE "ПОЛЬЗОВАТЕЛЬ_Х_РОЛЬ_ПОЛЬЗОВАТЕЛЯ" (
    "ID_пользователя" INTEGER NOT NULL,
    "ID_роли" INTEGER NOT NULL,

    CONSTRAINT "ПОЛЬЗОВАТЕЛЬ_Х_РОЛЬ_ПОЛЬЗОВАТЕ_pkey" PRIMARY KEY ("ID_пользователя","ID_роли")
);

-- CreateTable
CREATE TABLE "СОТРУДНИК" (
    "ID_сотрудника" SERIAL NOT NULL,
    "Фамилия" VARCHAR(50) NOT NULL,
    "Имя" VARCHAR(50) NOT NULL,
    "Отчество" VARCHAR(50),
    "Пол" VARCHAR(1) NOT NULL,
    "Дата_рождения" TIMESTAMP(3) NOT NULL,
    "Телефон" VARCHAR(20) NOT NULL,
    "Дата_найма" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "СОТРУДНИК_pkey" PRIMARY KEY ("ID_сотрудника")
);

-- CreateTable
CREATE TABLE "ХАРАКТЕРИСТИКИ_АКТЕРА" (
    "ID_сотрудника" INTEGER NOT NULL,
    "ID_Тип_голоса" INTEGER NOT NULL,
    "Рост" INTEGER NOT NULL,
    "Особые_приметы" VARCHAR(255),

    CONSTRAINT "ХАРАКТЕРИСТИКИ_АКТЕРА_pkey" PRIMARY KEY ("ID_сотрудника")
);

-- CreateTable
CREATE TABLE "Тип_голоса" (
    "ID_Тип_голоса" SERIAL NOT NULL,
    "Описание" VARCHAR(100) NOT NULL,

    CONSTRAINT "Тип_голоса_pkey" PRIMARY KEY ("ID_Тип_голоса")
);

-- CreateTable
CREATE TABLE "ЗВАНИЕ" (
    "ID_звания" SERIAL NOT NULL,
    "Название" VARCHAR(100) NOT NULL,
    "Описание" VARCHAR(255),

    CONSTRAINT "ЗВАНИЕ_pkey" PRIMARY KEY ("ID_звания")
);

-- CreateTable
CREATE TABLE "СОТРУДНИК_Х_ЗВАНИЕ" (
    "ID_сотрудника" INTEGER NOT NULL,
    "ID_звания" INTEGER NOT NULL,
    "Дата_получения" TIMESTAMP(3) NOT NULL,
    "Номер_удостоверения" VARCHAR(50) NOT NULL,

    CONSTRAINT "СОТРУДНИК_Х_ЗВАНИЕ_pkey" PRIMARY KEY ("ID_сотрудника","ID_звания")
);

-- CreateTable
CREATE TABLE "УЧЕБНОЕ_ЗАВЕДЕНИЕ" (
    "ID_учебного_заведения" SERIAL NOT NULL,
    "Название" VARCHAR(150) NOT NULL,
    "Город" VARCHAR(50) NOT NULL,
    "Страна" VARCHAR(50) NOT NULL,

    CONSTRAINT "УЧЕБНОЕ_ЗАВЕДЕНИЕ_pkey" PRIMARY KEY ("ID_учебного_заведения")
);

-- CreateTable
CREATE TABLE "СОТРУДНИК_Х_УЧЕБНОЕ_ЗАВЕДЕНИЕ" (
    "ID_сотрудника" INTEGER NOT NULL,
    "ID_учебного_заведения" INTEGER NOT NULL,
    "Год_окончания_обучения" INTEGER NOT NULL,
    "Номер_диплома" VARCHAR(50) NOT NULL,

    CONSTRAINT "СОТРУДНИК_Х_УЧЕБНОЕ_ЗАВЕДЕНИЕ_pkey" PRIMARY KEY ("ID_сотрудника","ID_учебного_заведения")
);

-- CreateTable
CREATE TABLE "КАТЕГОРИЯ" (
    "ID_категории" SERIAL NOT NULL,
    "Название" VARCHAR(100) NOT NULL,
    "Описание" VARCHAR(255),

    CONSTRAINT "КАТЕГОРИЯ_pkey" PRIMARY KEY ("ID_категории")
);

-- CreateTable
CREATE TABLE "СПЕЦИАЛЬНОСТЬ" (
    "ID_специальности" SERIAL NOT NULL,
    "ID_категории" INTEGER NOT NULL,
    "Название" VARCHAR(100) NOT NULL,
    "Описание" VARCHAR(255),

    CONSTRAINT "СПЕЦИАЛЬНОСТЬ_pkey" PRIMARY KEY ("ID_специальности")
);

-- CreateTable
CREATE TABLE "СОТРУДНИК_Х_СПЕЦИАЛЬНОСТЬ" (
    "ID_сотрудника" INTEGER NOT NULL,
    "ID_специальности" INTEGER NOT NULL,
    "Дата_начала" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "СОТРУДНИК_Х_СПЕЦИАЛЬНОСТЬ_pkey" PRIMARY KEY ("ID_сотрудника","ID_специальности")
);

-- CreateTable
CREATE TABLE "СПЕКТАКЛЬ" (
    "ID_спектакля" SERIAL NOT NULL,
    "ID_аудитории" INTEGER NOT NULL,
    "ID_жанра" INTEGER NOT NULL,
    "Название" VARCHAR(150) NOT NULL,
    "Описание" VARCHAR(500),
    "Длительность" INTEGER NOT NULL,
    "Базовая_цена" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "СПЕКТАКЛЬ_pkey" PRIMARY KEY ("ID_спектакля")
);

-- CreateTable
CREATE TABLE "ЖАНР" (
    "ID_жанра" SERIAL NOT NULL,
    "Название" VARCHAR(100) NOT NULL,
    "Описание" VARCHAR(255),

    CONSTRAINT "ЖАНР_pkey" PRIMARY KEY ("ID_жанра")
);

-- CreateTable
CREATE TABLE "ЦЕЛЕВАЯ_АУДИТОРИЯ" (
    "ID_аудитории" SERIAL NOT NULL,
    "Название" VARCHAR(50) NOT NULL,
    "Описание" VARCHAR(255),
    "Коэффициент_цены" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "ЦЕЛЕВАЯ_АУДИТОРИЯ_pkey" PRIMARY KEY ("ID_аудитории")
);

-- CreateTable
CREATE TABLE "РОЛЬ_В_СПЕКТАКЛЕ" (
    "ID_роли" SERIAL NOT NULL,
    "ID_спектакля" INTEGER NOT NULL,
    "Название_роли" VARCHAR(100) NOT NULL,
    "Тип_персонажа" VARCHAR(100) NOT NULL,

    CONSTRAINT "РОЛЬ_В_СПЕКТАКЛЕ_pkey" PRIMARY KEY ("ID_роли")
);

-- CreateTable
CREATE TABLE "УТВЕРЖДЕНИЕ_НА_РОЛЬ" (
    "ID_сотрудника" INTEGER NOT NULL,
    "ID_роли" INTEGER NOT NULL,
    "Дата_утверждения" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "УТВЕРЖДЕНИЕ_НА_РОЛЬ_pkey" PRIMARY KEY ("ID_сотрудника","ID_роли")
);

-- CreateTable
CREATE TABLE "УТВЕРЖДЕНИЕ_ПОСТАНОВОЧНОЙ_ГРУППЫ" (
    "ID_сотрудника" INTEGER NOT NULL,
    "ID_специальности" INTEGER NOT NULL,
    "ID_спектакля" INTEGER NOT NULL,
    "Дата_утверждения" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "УТВЕРЖДЕНИЕ_ПОСТАНОВОЧНОЙ_ГРУП_pkey" PRIMARY KEY ("ID_сотрудника","ID_специальности","ID_спектакля")
);

-- CreateTable
CREATE TABLE "СТАТУС_СПЕКТАКЛЯ" (
    "ID_статуса_спектакля" SERIAL NOT NULL,
    "Название" VARCHAR(50) NOT NULL,
    "Описание" VARCHAR(255),
    "Коэффициент_цены" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "СТАТУС_СПЕКТАКЛЯ_pkey" PRIMARY KEY ("ID_статуса_спектакля")
);

-- CreateTable
CREATE TABLE "Показы" (
    "ID_показа" SERIAL NOT NULL,
    "ID_спектакля" INTEGER NOT NULL,
    "ID_статуса_спектакля" INTEGER NOT NULL,
    "ID_зала" INTEGER NOT NULL,
    "День_проведения_спектакля" TIMESTAMP(3) NOT NULL,
    "Точное_время_начала" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Показы_pkey" PRIMARY KEY ("ID_показа")
);

-- CreateTable
CREATE TABLE "ЗАЛ" (
    "ID_зала" SERIAL NOT NULL,
    "Название" VARCHAR(100) NOT NULL,
    "Описание" VARCHAR(255),

    CONSTRAINT "ЗАЛ_pkey" PRIMARY KEY ("ID_зала")
);

-- CreateTable
CREATE TABLE "Ряд" (
    "ID_ряда" SERIAL NOT NULL,

    CONSTRAINT "Ряд_pkey" PRIMARY KEY ("ID_ряда")
);

-- CreateTable
CREATE TABLE "РЯД_Х_ЗАЛ" (
    "ID_ряда" INTEGER NOT NULL,
    "ID_зала" INTEGER NOT NULL,

    CONSTRAINT "РЯД_Х_ЗАЛ_pkey" PRIMARY KEY ("ID_ряда","ID_зала")
);

-- CreateTable
CREATE TABLE "МЕСТО" (
    "номер_места" INTEGER NOT NULL,

    CONSTRAINT "МЕСТО_pkey" PRIMARY KEY ("номер_места")
);

-- CreateTable
CREATE TABLE "ТИП_МЕСТА" (
    "ID_типа_места" SERIAL NOT NULL,
    "Название" VARCHAR(100) NOT NULL,
    "Описание" VARCHAR(255),
    "Коэффициент_цены" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "ТИП_МЕСТА_pkey" PRIMARY KEY ("ID_типа_места")
);

-- CreateTable
CREATE TABLE "МЕСТО_В_ЗАЛЕ" (
    "ID_ряда" INTEGER NOT NULL,
    "ID_зала" INTEGER NOT NULL,
    "номер_места" INTEGER NOT NULL,
    "ID_типа_места" INTEGER NOT NULL,

    CONSTRAINT "МЕСТО_В_ЗАЛЕ_pkey" PRIMARY KEY ("ID_ряда","ID_зала","номер_места")
);

-- CreateTable
CREATE TABLE "БИЛЕТ" (
    "ID_показа" INTEGER NOT NULL,
    "ID_ряда" INTEGER NOT NULL,
    "ID_зала" INTEGER NOT NULL,
    "номер_места" INTEGER NOT NULL,
    "Уникальный_идентификатор" VARCHAR(100) NOT NULL,
    "Дата_покупки" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "Цена_продажи" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "БИЛЕТ_pkey" PRIMARY KEY ("ID_показа","ID_ряда","ID_зала","номер_места")
);

-- CreateIndex
CREATE UNIQUE INDEX "ПОЛЬЗОВАТЕЛЬ_СИСТЕМЫ_Логин_key" ON "ПОЛЬЗОВАТЕЛЬ_СИСТЕМЫ"("Логин");

-- CreateIndex
CREATE UNIQUE INDEX "Показы_ID_показа_ID_зала_key" ON "Показы"("ID_показа", "ID_зала");

-- CreateIndex
CREATE UNIQUE INDEX "БИЛЕТ_Уникальный_идентификатор_key" ON "БИЛЕТ"("Уникальный_идентификатор");

-- AddForeignKey
ALTER TABLE "РОЛЬ_ПОЛЬЗОВАТЕЛЯ_Х_ПРАВО" ADD CONSTRAINT "РОЛЬ_ПОЛЬЗОВАТЕЛЯ_Х_ПРАВО_ID_рол_fkey" FOREIGN KEY ("ID_роли") REFERENCES "РОЛЬ_ПОЛЬЗОВАТЕЛЯ"("ID_роли") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "РОЛЬ_ПОЛЬЗОВАТЕЛЯ_Х_ПРАВО" ADD CONSTRAINT "РОЛЬ_ПОЛЬЗОВАТЕЛЯ_Х_ПРАВО_ID_пра_fkey" FOREIGN KEY ("ID_права") REFERENCES "ПРАВО"("ID_права") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ПОЛЬЗОВАТЕЛЬ_СИСТЕМЫ" ADD CONSTRAINT "ПОЛЬЗОВАТЕЛЬ_СИСТЕМЫ_ID_сотрудн_fkey" FOREIGN KEY ("ID_сотрудника") REFERENCES "СОТРУДНИК"("ID_сотрудника") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ПОЛЬЗОВАТЕЛЬ_Х_РОЛЬ_ПОЛЬЗОВАТЕЛЯ" ADD CONSTRAINT "user_role_user_fk" FOREIGN KEY ("ID_пользователя") REFERENCES "ПОЛЬЗОВАТЕЛЬ_СИСТЕМЫ"("ID_сотрудника") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ПОЛЬЗОВАТЕЛЬ_Х_РОЛЬ_ПОЛЬЗОВАТЕЛЯ" ADD CONSTRAINT "user_role_role_fk" FOREIGN KEY ("ID_роли") REFERENCES "РОЛЬ_ПОЛЬЗОВАТЕЛЯ"("ID_роли") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ХАРАКТЕРИСТИКИ_АКТЕРА" ADD CONSTRAINT "ХАРАКТЕРИСТИКИ_АКТЕРА_ID_сотруд_fkey" FOREIGN KEY ("ID_сотрудника") REFERENCES "СОТРУДНИК"("ID_сотрудника") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ХАРАКТЕРИСТИКИ_АКТЕРА" ADD CONSTRAINT "ХАРАКТЕРИСТИКИ_АКТЕРА_ID_Тип_гол_fkey" FOREIGN KEY ("ID_Тип_голоса") REFERENCES "Тип_голоса"("ID_Тип_голоса") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "СОТРУДНИК_Х_ЗВАНИЕ" ADD CONSTRAINT "СОТРУДНИК_Х_ЗВАНИЕ_ID_сотрудника_fkey" FOREIGN KEY ("ID_сотрудника") REFERENCES "СОТРУДНИК"("ID_сотрудника") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "СОТРУДНИК_Х_ЗВАНИЕ" ADD CONSTRAINT "СОТРУДНИК_Х_ЗВАНИЕ_ID_звания_fkey" FOREIGN KEY ("ID_звания") REFERENCES "ЗВАНИЕ"("ID_звания") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "СОТРУДНИК_Х_УЧЕБНОЕ_ЗАВЕДЕНИЕ" ADD CONSTRAINT "employee_education_employee_fk" FOREIGN KEY ("ID_сотрудника") REFERENCES "СОТРУДНИК"("ID_сотрудника") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "СОТРУДНИК_Х_УЧЕБНОЕ_ЗАВЕДЕНИЕ" ADD CONSTRAINT "employee_education_institution_fk" FOREIGN KEY ("ID_учебного_заведения") REFERENCES "УЧЕБНОЕ_ЗАВЕДЕНИЕ"("ID_учебного_заведения") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "СПЕЦИАЛЬНОСТЬ" ADD CONSTRAINT "СПЕЦИАЛЬНОСТЬ_ID_категории_fkey" FOREIGN KEY ("ID_категории") REFERENCES "КАТЕГОРИЯ"("ID_категории") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "СОТРУДНИК_Х_СПЕЦИАЛЬНОСТЬ" ADD CONSTRAINT "СОТРУДНИК_Х_СПЕЦИАЛЬНОСТЬ_ID_сот_fkey" FOREIGN KEY ("ID_сотрудника") REFERENCES "СОТРУДНИК"("ID_сотрудника") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "СОТРУДНИК_Х_СПЕЦИАЛЬНОСТЬ" ADD CONSTRAINT "СОТРУДНИК_Х_СПЕЦИАЛЬНОСТЬ_ID_спе_fkey" FOREIGN KEY ("ID_специальности") REFERENCES "СПЕЦИАЛЬНОСТЬ"("ID_специальности") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "СПЕКТАКЛЬ" ADD CONSTRAINT "СПЕКТАКЛЬ_ID_аудитории_fkey" FOREIGN KEY ("ID_аудитории") REFERENCES "ЦЕЛЕВАЯ_АУДИТОРИЯ"("ID_аудитории") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "СПЕКТАКЛЬ" ADD CONSTRAINT "СПЕКТАКЛЬ_ID_жанра_fkey" FOREIGN KEY ("ID_жанра") REFERENCES "ЖАНР"("ID_жанра") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "РОЛЬ_В_СПЕКТАКЛЕ" ADD CONSTRAINT "РОЛЬ_В_СПЕКТАКЛЕ_ID_спектакля_fkey" FOREIGN KEY ("ID_спектакля") REFERENCES "СПЕКТАКЛЬ"("ID_спектакля") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "УТВЕРЖДЕНИЕ_НА_РОЛЬ" ADD CONSTRAINT "УТВЕРЖДЕНИЕ_НА_РОЛЬ_ID_сотрудник_fkey" FOREIGN KEY ("ID_сотрудника") REFERENCES "СОТРУДНИК"("ID_сотрудника") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "УТВЕРЖДЕНИЕ_НА_РОЛЬ" ADD CONSTRAINT "УТВЕРЖДЕНИЕ_НА_РОЛЬ_ID_роли_fkey" FOREIGN KEY ("ID_роли") REFERENCES "РОЛЬ_В_СПЕКТАКЛЕ"("ID_роли") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "УТВЕРЖДЕНИЕ_ПОСТАНОВОЧНОЙ_ГРУППЫ" ADD CONSTRAINT "production_group_assignment_specialty_fk" FOREIGN KEY ("ID_сотрудника", "ID_специальности") REFERENCES "СОТРУДНИК_Х_СПЕЦИАЛЬНОСТЬ"("ID_сотрудника", "ID_специальности") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "УТВЕРЖДЕНИЕ_ПОСТАНОВОЧНОЙ_ГРУППЫ" ADD CONSTRAINT "production_group_assignment_performance_fk" FOREIGN KEY ("ID_спектакля") REFERENCES "СПЕКТАКЛЬ"("ID_спектакля") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "УТВЕРЖДЕНИЕ_ПОСТАНОВОЧНОЙ_ГРУППЫ" ADD CONSTRAINT "production_group_assignment_employee_fk" FOREIGN KEY ("ID_сотрудника") REFERENCES "СОТРУДНИК"("ID_сотрудника") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Показы" ADD CONSTRAINT "Показы_ID_спектакля_fkey" FOREIGN KEY ("ID_спектакля") REFERENCES "СПЕКТАКЛЬ"("ID_спектакля") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Показы" ADD CONSTRAINT "Показы_ID_статуса_спектакля_fkey" FOREIGN KEY ("ID_статуса_спектакля") REFERENCES "СТАТУС_СПЕКТАКЛЯ"("ID_статуса_спектакля") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Показы" ADD CONSTRAINT "Показы_ID_зала_fkey" FOREIGN KEY ("ID_зала") REFERENCES "ЗАЛ"("ID_зала") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "РЯД_Х_ЗАЛ" ADD CONSTRAINT "РЯД_Х_ЗАЛ_ID_ряда_fkey" FOREIGN KEY ("ID_ряда") REFERENCES "Ряд"("ID_ряда") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "РЯД_Х_ЗАЛ" ADD CONSTRAINT "РЯД_Х_ЗАЛ_ID_зала_fkey" FOREIGN KEY ("ID_зала") REFERENCES "ЗАЛ"("ID_зала") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "МЕСТО_В_ЗАЛЕ" ADD CONSTRAINT "МЕСТО_В_ЗАЛЕ_ID_ряда_ID_зала_fkey" FOREIGN KEY ("ID_ряда", "ID_зала") REFERENCES "РЯД_Х_ЗАЛ"("ID_ряда", "ID_зала") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "МЕСТО_В_ЗАЛЕ" ADD CONSTRAINT "МЕСТО_В_ЗАЛЕ_ID_ряда_fkey" FOREIGN KEY ("ID_ряда") REFERENCES "Ряд"("ID_ряда") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "МЕСТО_В_ЗАЛЕ" ADD CONSTRAINT "МЕСТО_В_ЗАЛЕ_ID_зала_fkey" FOREIGN KEY ("ID_зала") REFERENCES "ЗАЛ"("ID_зала") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "МЕСТО_В_ЗАЛЕ" ADD CONSTRAINT "МЕСТО_В_ЗАЛЕ_номер_места_fkey" FOREIGN KEY ("номер_места") REFERENCES "МЕСТО"("номер_места") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "МЕСТО_В_ЗАЛЕ" ADD CONSTRAINT "МЕСТО_В_ЗАЛЕ_ID_типа_места_fkey" FOREIGN KEY ("ID_типа_места") REFERENCES "ТИП_МЕСТА"("ID_типа_места") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "БИЛЕТ" ADD CONSTRAINT "БИЛЕТ_ID_показа_ID_зала_fkey" FOREIGN KEY ("ID_показа", "ID_зала") REFERENCES "Показы"("ID_показа", "ID_зала") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "БИЛЕТ" ADD CONSTRAINT "БИЛЕТ_ID_ряда_ID_зала_номер_места_fkey" FOREIGN KEY ("ID_ряда", "ID_зала", "номер_места") REFERENCES "МЕСТО_В_ЗАЛЕ"("ID_ряда", "ID_зала", "номер_места") ON DELETE RESTRICT ON UPDATE CASCADE;
