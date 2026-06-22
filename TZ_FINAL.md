# ТЕХНИЧЕСКОЕ ЗАДАНИЕ И АРХИТЕКТУРНЫЙ ПЛАН ГЕНЕРАЦИИ ИС «ТеатPRO»

Действуй как ведущий full-stack разработчик и системный архитектор. Тебе необходимо сгенерировать полностью готовую к работе, масштабируемую Информационную систему театра «ТеатPRO» на основе предоставленной ниже спецификации требований. Приложение должно иметь модульную структуру, строго следовать принципам SOLID и паттернам проектирования (Dependency Injection, Singleton, Repository).

---

## 1. ТЕХНОЛОГИЧЕСКИЙ СТЭК И СТРУКТУРА ПРОЕКТА
- **Frontend:** Next.js 14+ (App Router), React, TypeScript, TailwindCSS, class-validator для валидации форм.
- **Backend:** NestJS (Node.js), TypeScript, модульная архитектура, Passport + JWT аутентификация, Swagger/OpenAPI для автодокументирования.
- **ORM & База данных:** Prisma ORM, PostgreSQL 17 (строго реляционная структура, 3-я нормальная форма).
- **Контейнеризация:** Docker и docker-compose для быстрой оркестрации среды.

### Целевая структура репозитория:
```text
театpro/
├── backend/
│   ├── src/
│   │   ├── prisma/        # Сервис подключения к БД и сид-скрипты
│   │   ├── auth/          # Авторизация и JWT-стратегии
│   │   ├── employees/     # Кадровый учет (Сотрудники, Актеры, Звания, Дипломы)
│   │   ├── repertoire/    # Репертуарная сетка (Спектакли, Жанры, Аудитории)
│   │   ├── casting/       # Управление труппой (Роли, Утверждения актеров)
│   │   ├── tickets/       # Билетная система (Залы, Места, Сеансы, Продажи)
│   │   ├── main.ts
│   │   └── app.module.ts
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/           # Next.js App Router (панели управления, авторизация)
│   │   ├── components/    # Интерактивные UI-элементы (схемы залов, таблицы)
│   │   └── lib/           # Клиенты для запросов к бэкенду
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yml

```

---

## 2. ПОЛНАЯ СХЕМА БАЗЫ ДАННЫХ (PRISMA SCHEMA)

Файл `backend/prisma/schema.prisma`. Все связи, каскадные удаления, типы данных и составные ключи реализованы без сокращений:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// ==========================================
// 1. ПОДСИСТЕМА ДОСТУПА И ПОЛЬЗОВАТЕЛЕЙ
// ==========================================

model Right {
  id          Int         @id @default(autoincrement()) @map("ID_права")
  name        String      @db.VarChar(100) @map("Название")
  code        String      @db.VarChar(50) @map("Код_права")
  description String      @db.VarChar(255) @map("Описание")
  roles       RoleRight[]

  @@map("ПРАВО")
}

model Role {
  id          Int         @id @default(autoincrement()) @map("ID_роли")
  name        String      @db.VarChar(100) @map("Название")
  description String      @db.VarChar(255) @map("Описание")
  rights      RoleRight[]
  users       UserRole[]

  @@map("РОЛЬ_ПОЛЬЗОВАТЕЛЯ")
}

model RoleRight {
  roleId  Int @map("ID_роли")
  rightId Int @map("ID_права")

  role  Role  @relation(fields: [roleId], references: [id], onDelete: Cascade)
  right Right @relation(fields: [rightId], references: [id], onDelete: Cascade)

  @@id([roleId, rightId])
  @@map("РОЛЬ_ПОЛЬЗОВАТЕЛЯ_Х_ПРАВО")
}

model User {
  employeeId Int        @id @map("ID_сотрудника")
  login      String     @unique @db.VarChar(50) @map("Логин")
  password   String     @db.VarChar(255) @map("Пароль_хэш")
  email      String     @db.VarChar(100) @map("Email")
  createdAt  DateTime   @default(now()) @map("Дата_создания")
  
  employee   Employee   @relation(fields: [employeeId], references: [id], onDelete: Cascade)
  roles      UserRole[]

  @@map("ПОЛЬЗОВАТЕЛЬ_СИСТЕМЫ")
}

model UserRole {
  userId Int @map("ID_пользователя")
  roleId Int @map("ID_роли")

  user User @relation(fields: [userId], references: [employeeId], onDelete: Cascade)
  role Role @relation(fields: [roleId], references: [id], onDelete: Cascade)

  @@id([userId, roleId])
  @@map("ПОЛЬЗОВАТЕЛЬ_Х_РОЛЬ_ПОЛЬЗОВАТЕЛЯ")
}

// ==========================================
// 2. ПОДСИСТЕМА КАДРОВОГО УЧЕТА (HR)
// ==========================================

model Employee {
  id         Int        @id @default(autoincrement()) @map("ID_сотрудника")
  lastName   String     @db.VarChar(50) @map("Фамилия")
  firstName  String     @db.VarChar(50) @map("Имя")
  middleName String?    @db.VarChar(50) @map("Отчество")
  gender     String     @db.VarChar(1) @map("Пол")
  birthDate  DateTime   @map("Дата_рождения")
  phone      String     @db.VarChar(20) @map("Телефон")
  hireDate   DateTime   @map("Дата_найма")

  user              User?
  actorProfile      ActorProfile?
  ranks             EmployeeRank[]
  educations        EmployeeEducation[]
  specialties       EmployeeSpecialty[]
  assignments       ActorAssignment[]
  productionGroups  ProductionGroupAssignment[]

  @@map("СОТРУДНИК")
}

model ActorProfile {
  employeeId   Int       @id @map("ID_сотрудника")
  voiceTypeId  Int       @map("ID_Тип_голоса")
  height       Int       @map("Рост")
  specialNotes String?   @db.VarChar(255) @map("Особые_приметы")

  employee  Employee  @relation(fields: [employeeId], references: [id], onDelete: Cascade)
  voiceType VoiceType @relation(fields: [voiceTypeId], references: [id])

  @@map("ХАРАКТЕРИСТИКИ_АКТЕРА")
}

model VoiceType {
  id          Int            @id @default(autoincrement()) @map("ID_Тип_голоса")
  description String         @db.VarChar(100) @map("Описание")
  actors      ActorProfile[]

  @@map("Тип_голоса")
}

model Rank {
  id          Int            @id @default(autoincrement()) @map("ID_звания")
  name        String         @db.VarChar(100) @map("Название")
  description String?        @db.VarChar(255) @map("Описание")
  employees   EmployeeRank[]

  @@map("ЗВАНИЕ")
}

model EmployeeRank {
  employeeId        Int      @map("ID_сотрудника")
  rankId            Int      @map("ID_звания")
  awardDate         DateTime @map("Дата_получения")
  certificateNumber String   @db.VarChar(50) @map("Номер_удостоверения")

  employee Employee @relation(fields: [employeeId], references: [id], onDelete: Cascade)
  rank     Rank     @relation(fields: [rankId], references: [id], onDelete: Cascade)

  @@id([employeeId, rankId])
  @@map("СОТРУДНИК_Х_ЗВАНИЕ")
}

model EducationInstitution {
  id        Int                 @id @default(autoincrement()) @map("ID_учебного_заведения")
  name      String              @db.VarChar(150) @map("Название")
  city      String              @db.VarChar(50) @map("Город")
  country   String              @db.VarChar(50) @map("Страна")
  employees EmployeeEducation[]

  @@map("УЧЕБНОЕ_ЗАВЕДЕНИЕ")
}

model EmployeeEducation {
  employeeId    Int                  @map("ID_сотрудника")
  institutionId Int                  @map("ID_учебного_заведения")
  gradYear      Int                  @map("Год_окончания_обучения")
  diplomaNumber String               @db.VarChar(50) @map("Номер_диплома")
  
  employee    Employee             @relation(fields: [employeeId], references: [id], onDelete: Cascade)
  institution EducationInstitution @relation(fields: [institutionId], references: [id], onDelete: Cascade)

  @@id([employeeId, institutionId])
  @@map("СОТРУДНИК_Х_УЧЕБНОЕ_ЗАВЕДЕНИЕ")
}

model Category {
  id          Int           @id @default(autoincrement()) @map("ID_категории")
  name        String        @db.VarChar(100) @map("Название")
  description String?       @db.VarChar(255) @map("Описание")
  specialties Specialty[]

  @@map("КАТЕГОРИЯ")
}

model Specialty {
  id          Int                 @id @default(autoincrement()) @map("ID_специальности")
  categoryId  Int                 @map("ID_категории")
  name        String              @db.VarChar(100) @map("Название")
  description String?             @db.VarChar(255) @map("Описание")
  
  category    Category            @relation(fields: [categoryId], references: [id])
  employees   EmployeeSpecialty[]

  @@map("СПЕЦИАЛЬНОСТЬ")
}

model EmployeeSpecialty {
  employeeId  Int       @map("ID_сотрудника")
  specialtyId Int       @map("ID_специальности")
  startDate   DateTime  @map("Дата_начала")

  employee    Employee  @relation(fields: [employeeId], references: [id], onDelete: Cascade)
  specialty   Specialty @relation(fields: [specialtyId], references: [id], onDelete: Cascade)
  productionGroups ProductionGroupAssignment[]

  @@id([employeeId, specialtyId])
  @@map("СОТРУДНИК_Х_СПЕЦИАЛЬНОСТЬ")
}

// ==========================================
// 3. ПОДСИСТЕМА РЕПЕРТУАРА И КАСТИНГА
// ==========================================

model Performance {
  id          Int            @id @default(autoincrement()) @map("ID_спектакля")
  audienceId  Int            @map("ID_аудитории")
  genreId     Int            @map("ID_жанра")
  name        String         @db.VarChar(150) @map("Название")
  description String?        @db.VarChar(500) @map("Описание")
  duration    Int            @map("Длительность")
  basePrice   Decimal        @db.Decimal(10, 2) @map("Базовая_цена")

  audience         Audience                  @relation(fields: [audienceId], references: [id])
  genre            Genre                     @relation(fields: [genreId], references: [id])
  roles            PerformanceRole[]
  shows            Show[]
  productionGroups ProductionGroupAssignment[]

  @@map("СПЕКТАКЛЬ")
}

model Genre {
  id          Int           @id @default(autoincrement()) @map("ID_жанра")
  name        String        @db.VarChar(100) @map("Название")
  description String?       @db.VarChar(255) @map("Описание")
  performances Performance[]

  @@map("ЖАНР")
}

model Audience {
  id               Int           @id @default(autoincrement()) @map("ID_аудитории")
  name             String        @db.VarChar(50) @map("Название")
  description      String?       @db.VarChar(255) @map("Описание")
  priceCoefficient Float         @map("Коэффициент_цены")
  performances     Performance[]

  @@map("ЦЕЛЕВАЯ_АУДИТОРИЯ")
}

model PerformanceRole {
  id            Int               @id @default(autoincrement()) @map("ID_роли")
  performanceId Int               @map("ID_спектакля")
  roleName      String            @db.VarChar(100) @map("Название_роли")
  characterType String            @db.VarChar(100) @map("Тип_персонажа")

  performance   Performance       @relation(fields: [performanceId], references: [id], onDelete: Cascade)
  assignments   ActorAssignment[]

  @@map("РОЛЬ_В_СПЕКТАКЛЕ")
}

model ActorAssignment {
  employeeId     Int      @map("ID_сотрудника")
  roleId         Int      @map("ID_роли")
  assignmentDate DateTime @map("Дата_утверждения")

  employee Employee        @relation(fields: [employeeId], references: [id], onDelete: Cascade)
  role     PerformanceRole @relation(fields: [roleId], references: [id], onDelete: Cascade)

  @@id([employeeId, roleId])
  @@map("УТВЕРЖДЕНИЕ_НА_РОЛЬ")
}

model ProductionGroupAssignment {
  employeeId    Int      @map("ID_сотрудника")
  specialtyId   Int      @map("ID_специальности")
  performanceId Int      @map("ID_спектакля")
  assignmentDate DateTime @map("Дата_утверждения")

  employeeSpecialty EmployeeSpecialty @relation(fields: [employeeId, specialtyId], references: [employeeId, specialtyId], onDelete: Cascade)
  performance       Performance       @relation(fields: [performanceId], references: [id], onDelete: Cascade)
  employee          Employee          @relation(fields: [employeeId], references: [id], onDelete: Cascade)

  @@id([employeeId, specialtyId, performanceId])
  @@map("УТВЕРЖДЕНИЕ_ПОСТАНОВОЧНОЙ_ГРУППЫ")
}

model PerformanceStatus {
  id               Int     @id @default(autoincrement()) @map("ID_статуса_спектакля")
  name             String  @db.VarChar(50) @map("Название")
  description      String? @db.VarChar(255) @map("Описание")
  priceCoefficient Float   @map("Коэффициент_цены")
  shows            Show[]

  @@map("СТАТУС_СПЕКТАКЛЯ")
}

// ==========================================
// 4. ПОДСИСТЕМА ЗАЛОВ, СЕАНСОВ И ПРОДАЖ БИЛЕТОВ
// ==========================================

model Show {
  id            Int      @id @default(autoincrement()) @map("ID_показа")
  performanceId Int      @map("ID_спектакля")
  statusId      Int      @map("ID_статуса_спектакля")
  hallId        Int      @map("ID_зала")
  showDate      DateTime @map("День_проведения_спектакля")
  startTime     DateTime @map("Точное_время_начала")

  performance Performance       @relation(fields: [performanceId], references: [id])
  status      PerformanceStatus @relation(fields: [statusId], references: [id])
  hall        Hall              @relation(fields: [hallId], references: [id])
  tickets     Ticket[]

  @@unique([id, hallId])
  @@map("Показы")
}

model Hall {
  id          Int         @id @default(autoincrement()) @map("ID_зала")
  name        String      @db.VarChar(100) @map("Название")
  description String?     @db.VarChar(255) @map("Описание")
  shows       Show[]
  rows        RowHall[]
  seats       SeatInHall[]

  @@map("ЗАЛ")
}

model Row {
  id    Int       @id @default(autoincrement()) @map("ID_ряда")
  halls RowHall[]
  seats SeatInHall[]

  @@map("Ряд")
}

model RowHall {
  rowId  Int @map("ID_ряда")
  hallId Int @map("ID_зала")

  row  Row  @relation(fields: [rowId], references: [id], onDelete: Cascade)
  hall Hall @relation(fields: [hallId], references: [id], onDelete: Cascade)
  seats SeatInHall[]

  @@id([rowId, hallId])
  @@map("РЯД_Х_ЗАЛ")
}

model Seat {
  seatNumber Int          @id @map("номер_места")
  seatsInHall SeatInHall[]

  @@map("МЕСТО")
}

model SeatType {
  id               Int          @id @default(autoincrement()) @map("ID_типа_места")
  name             String       @db.VarChar(100) @map("Название")
  description      String?      @db.VarChar(255) @map("Описание")
  priceCoefficient Float        @map("Коэффициент_цены")
  seats            SeatInHall[]

  @@map("ТИП_МЕСТА")
}

model SeatInHall {
  rowId      Int  @map("ID_ряда")
  hallId     Int  @map("ID_зала")
  seatNumber Int  @map("номер_места")
  seatTypeId Int  @map("ID_типа_места")

  rowHall  RowHall  @relation(fields: [rowId, hallId], references: [rowId, hallId], onDelete: Cascade)
  row      Row      @relation(fields: [rowId], references: [id], onDelete: Cascade)
  hall     Hall     @relation(fields: [hallId], references: [id], onDelete: Cascade)
  seat     Seat     @relation(fields: [seatNumber], references: [seatNumber], onDelete: Cascade)
  seatType SeatType @relation(fields: [seatTypeId], references: [id])
  tickets  Ticket[]

  @@id([rowId, hallId, seatNumber])
  @@map("МЕСТО_В_ЗАЛЕ")
}

model Ticket {
  showId       Int      @map("ID_показа")
  rowId        Int      @map("ID_ряда")
  hallId       Int      @map("ID_зала")
  seatNumber   Int      @map("номер_места")
  uuid         String   @unique @default(uuid()) @db.VarChar(100) @map("Уникальный_идентификатор")
  purchaseDate DateTime @default(now()) @map("Дата_покупки")
  price        Decimal  @db.Decimal(10, 2) @map("Цена_продажи") // Фиксация стоимости на момент покупки для финансового учета

  show       Show       @relation(fields: [showId, hallId], references: [id, hallId])
  seatInHall SeatInHall @relation(fields: [rowId, hallId, seatNumber], references: [rowId, hallId, seatNumber])

  @@id([showId, rowId, hallId, seatNumber])
  @@map("БИЛЕТ")
}

```

---

## 3. БИЗНЕС-ЛОГИКА И СЕРВИСЫ (BACKEND)

### 3.1 Билетная служба и динамическое ценообразование (`backend/src/tickets/tickets.service.ts`)

```typescript
import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TicketsService {
  constructor(private prisma: PrismaService) {}

  async calculatePrice(showId: number, rowId: number, hallId: number, seatNumber: number) {
    const show = await this.prisma.show.findUnique({
      where: { id: showId },
      include: {
        performance: { include: { audience: true } },
        status: true,
      },
    });

    if (!show) throw new BadRequestException('Указанный показ спектакля не найден');

    const seatInHall = await this.prisma.seatInHall.findUnique({
      where: { rowId_hallId_seatNumber: { rowId, hallId, seatNumber } },
      include: { seatType: true },
    });

    if (!seatInHall) throw new BadRequestException('Указанное место отсутствует в конфигурации зала');

    const basePrice = Number(show.performance.basePrice);
    const kAudience = show.performance.audience.priceCoefficient;
    const kStatus = show.status.priceCoefficient;
    const kSeat = seatInHall.seatType.priceCoefficient;

    const finalPrice = basePrice * kAudience * kStatus * kSeat;
    return { finalPrice: Math.round(finalPrice * 100) / 100 };
  }

  async purchaseTicket(showId: number, rowId: number, hallId: number, seatNumber: number) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Блокировка и проверка double-booking
      const existingTicket = await tx.ticket.findUnique({
        where: {
          showId_rowId_hallId_seatNumber: { showId, rowId, hallId, seatNumber },
        },
      });

      if (existingTicket) {
        throw new BadRequestException('Ошибка транзакции: Данное место на этот сеанс уже выкуплено другим зрителем');
      }

      // 2. Атомарное получение параметров для фиксации стоимости покупки
      const show = await tx.show.findUnique({
        where: { id: showId },
        include: {
          performance: { include: { audience: true } },
          status: true,
        },
      });
      if (!show) throw new BadRequestException('Показ не найден');

      const seatInHall = await tx.seatInHall.findUnique({
        where: { rowId_hallId_seatNumber: { rowId, hallId, seatNumber } },
        include: { seatType: true },
      });
      if (!seatInHall) throw new BadRequestException('Конфигурация места не найдена');

      const basePrice = Number(show.performance.basePrice);
      const finalPrice = basePrice * show.performance.audience.priceCoefficient * show.status.priceCoefficient * seatInHall.seatType.priceCoefficient;

      // 3. Создание билета с фиксацией итоговой цены
      return tx.ticket.create({
        data: {
          showId,
          rowId,
          hallId,
          seatNumber,
          price: Math.round(finalPrice * 100) / 100,
        },
      });
    });
  }
}

```

### 3.2 Валидатор правил кастинга и назначений (`backend/src/casting/casting.service.ts`)

```typescript
import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CastingService {
  constructor(private prisma: PrismaService) {}

  async assignActorToRole(employeeId: number, roleId: number) {
    // 1. Проверка гастрольного статуса актера
    const actorProfile = await this.prisma.actorProfile.findUnique({
      where: { employeeId },
    });

    if (actorProfile?.specialNotes?.toLowerCase().includes('гастроли')) {
      throw new BadRequestException('Критическая ошибка: Актер находится в гастрольной поездке и недоступен для кастинга');
    }

    // 2. Получение информации о роли
    const targetRole = await this.prisma.performanceRole.findUnique({
      where: { id: roleId },
    });
    if (!targetRole) throw new BadRequestException('Запрашиваемая роль не найдена в системе');

    // 3. Проверка бизнес-правила: Один актер не может исполнять > 1 роли в рамках одного спектакля
    const existingAssignment = await this.prisma.actorAssignment.findFirst({
      where: {
        employeeId,
        role: {
          performanceId: targetRole.performanceId,
        },
      },
    });

    if (existingAssignment) {
      throw new BadRequestException('Конфликт назначений: Актер уже утвержден на другую роль в этой постановке');
    }

    return this.prisma.actorAssignment.create({
      data: {
        employeeId,
        roleId,
        assignmentDate: new Date(),
      },
    });
  }
}

```

---

## 4. ПОЛЬЗОВАТЕЛЬСКИЙ ИНТЕРФЕЙС (FRONTEND NEXT.JS)

### 4.1 Компонент интерактивного зала для Кассы (`frontend/src/components/HallMap.tsx`)

```tsx
'use client';
import React, { useState, useEffect } from 'react';

interface Seat {
  rowId: number;
  seatNumber: number;
  hallId: number;
  seatType: { name: string; priceCoefficient: number };
  isBooked: boolean;
}

interface HallMapProps {
  showId: number;
  hallId: number;
  basePrice: number;
  audienceCoefficient: number;
  statusCoefficient: number;
}

export default function HallMap({ showId, hallId, basePrice, audienceCoefficient, statusCoefficient }: HallMapProps) {
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);
  const [finalPrice, setFinalPrice] = useState<number>(0);

  useEffect(() => {
    // Инициализация карты зала (Сетка мест)
    const mockSeats: Seat[] = Array.from({ length: 40 }, (_, i) => ({
      rowId: Math.floor(i / 10) + 1,
      seatNumber: (i % 10) + 1,
      hallId,
      seatType: { name: i < 20 ? 'Партер' : 'Балкон', priceCoefficient: i < 20 ? 1.6 : 1.1 },
      isBooked: Math.random() > 0.85,
    }));
    setSeats(mockSeats);
    setSelectedSeat(null);
    setFinalPrice(0);
  }, [showId, hallId]);

  const handleSelectSeat = (seat: Seat) => {
    if (seat.isBooked) return;
    setSelectedSeat(seat);
    
    // Сквозной расчет стоимости, полностью эквивалентный формуле бэкенда
    const calculatedPrice = basePrice * audienceCoefficient * statusCoefficient * seat.seatType.priceCoefficient;
    setFinalPrice(Math.round(calculatedPrice * 100) / 100);
  };

  return (
    <div className="p-6 bg-slate-900 text-white rounded-2xl shadow-xl max-w-2xl mx-auto">
      <div className="w-full h-3 bg-amber-500 rounded-full mb-10 text-center text-[10px] uppercase text-black font-bold tracking-widest flex items-center justify-center shadow-lg shadow-amber-500/20">
        Сцена Театра PRO
      </div>
      
      <div className="grid grid-cols-10 gap-3 justify-center mb-8">
        {seats.map((seat, index) => (
          <button
            key={index}
            disabled={seat.isBooked}
            onClick={() => handleSelectSeat(seat)}
            className={`h-9 w-9 text-xs font-bold rounded-t-xl transition-all duration-200 transform hover:scale-105 ${
              seat.isBooked ? 'bg-slate-700 text-slate-500 cursor-not-allowed border border-transparent' :
              selectedSeat?.rowId === seat.rowId && selectedSeat?.seatNumber === seat.seatNumber
              ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-400' : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
            }`}
            title={`Ряд ${seat.rowId}, Место ${seat.seatNumber} (${seat.seatType.name})`}
          >
            {seat.seatNumber}
          </button>
        ))}
      </div>

      {selectedSeat && (
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 transition-all">
          <h4 className="text-amber-400 font-bold mb-2">Билет сформирован:</h4>
          <p className="text-sm text-slate-300">Позиция: Ряд {selectedSeat.rowId}, Место {selectedSeat.seatNumber}</p>
          <p className="text-sm text-slate-300">Зона зала: {selectedSeat.seatType.name}</p>
          <div className="mt-3 flex justify-between items-center">
            <span className="text-xl font-black text-white">{finalPrice} ₽</span>
            <button className="bg-amber-500 text-slate-950 px-4 py-2 rounded-lg font-bold hover:bg-amber-400 transition-colors">
              Выкупить место
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

```

---

## 5. ИНФРАСТРУКТУРА И ОРКЕСТРАЦИЯ (DOCKER)

Корневой файл `docker-compose.yml` для развертывания среды окружения:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:17-alpine
    container_name: teatpro_db
    environment:
      POSTGRES_USER: theater_admin
      POSTGRES_PASSWORD: SecretTheaterPassword2026
      POSTGRES_DB: teatpro_db
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks:
      - teatpro_network

  backend:
    build: ./backend
    container_name: teatpro_backend
    restart: always
    ports:
      - "3001:3001"
    environment:
      DATABASE_URL: "postgresql://theater_admin:SecretTheaterPassword2026@postgres:5432/teatpro_db?schema=public"
      JWT_SECRET: "TheaterMegaSecretKey2026"
    depends_on:
      - postgres
    networks:
      - teatpro_network

  frontend:
    build: ./frontend
    container_name: teatpro_frontend
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL: "http://backend:3001"
    depends_on:
      - backend
    networks:
      - teatpro_network

networks:
  teatpro_network:
    driver: bridge

volumes:
  pgdata:

```

---

## ИНСТРУКЦИЯ ДЛЯ НЕЙРОСЕТИ ПО ВЫПОЛНЕНИЮ:

1. **Генерация кода:** Сгенерируй файлы конфигурации, разверни схему `schema.prisma`. Избегай заглушек типа `// TODO` или сокращений логики в методах. Все сервисы, контроллеры и репозитории должны быть написаны в полном объеме.
2. **Сидинг данных:** Напиши полноценный исполняемый скрипт `prisma/seed.ts`. Наполни БД базовыми сущностями: 2 зала (Главная сцена и Малый зал), категории мест (Партер, Ложа, Балкон) с соответствующими коэффициентами цены, жанры, возрастные аудитории и статусы показов.
3. **Обработка исключений и DTO:** Для всех эндпоинтов бэкенда (NestJS) создай валидационные классы DTO с декораторами из `class-validator`. Настрой глобальный `ValidationPipe` и обеспечь централизованную обработку ошибок базы данных.
4. **Интерфейс пользователя:** Разверни полноценные страницы для ролей: Администратор (управление репертуаром), Кадровик (карточки сотрудников и актеров, учет званий) и Кассир (с отображением компонента `HallMap`).

```

```