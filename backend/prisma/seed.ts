import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:123321@localhost:5432/teatpro_db?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Start seeding...');

  // Clear existing data (in reverse dependency order)
  await prisma.ticket.deleteMany({});
  await prisma.seatInHall.deleteMany({});
  await prisma.rowHall.deleteMany({});
  await prisma.show.deleteMany({});
  await prisma.productionGroupAssignment.deleteMany({});
  await prisma.actorAssignment.deleteMany({});
  await prisma.performanceRole.deleteMany({});
  await prisma.performance.deleteMany({});
  await prisma.employeeSpecialty.deleteMany({});
  await prisma.specialty.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.employeeEducation.deleteMany({});
  await prisma.educationInstitution.deleteMany({});
  await prisma.employeeRank.deleteMany({});
  await prisma.rank.deleteMany({});
  await prisma.directorProfile.deleteMany({});
  await prisma.lightProfile.deleteMany({});
  await prisma.actorProfile.deleteMany({});
  await prisma.userRole.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.employee.deleteMany({});
  await prisma.voiceType.deleteMany({});
  await prisma.roleRight.deleteMany({});
  await prisma.right.deleteMany({});
  await prisma.role.deleteMany({});
  await prisma.performanceStatus.deleteMany({});
  await prisma.seatType.deleteMany({});
  await prisma.seat.deleteMany({});
  await prisma.row.deleteMany({});
  await prisma.hall.deleteMany({});
  await prisma.genre.deleteMany({});
  await prisma.audience.deleteMany({});

  console.log('Cleared existing database tables.');

  // 1. Rights & Roles
  const rManageRepertoire = await prisma.right.create({
    data: { id: 1, name: 'Управление репертуаром', code: 'MANAGE_REPERTOIRE', description: 'Доступ к спектаклям, показам и залам' },
  });
  const rManageEmployees = await prisma.right.create({
    data: { id: 2, name: 'Кадровый учет', code: 'MANAGE_EMPLOYEES', description: 'Доступ к сотрудникам, званиям, образованию и кастингу' },
  });
  const rSellTickets = await prisma.right.create({
    data: { id: 3, name: 'Продажа билетов', code: 'SELL_TICKETS', description: 'Доступ к кассе и карте мест' },
  });

  const roleAdmin = await prisma.role.create({
    data: { id: 1, name: 'Администратор', description: 'Администратор репертуара' },
  });
  const roleHR = await prisma.role.create({
    data: { id: 2, name: 'Кадровик', description: 'Кадровик и координатор труппы' },
  });
  const roleCashier = await prisma.role.create({
    data: { id: 3, name: 'Кассир', description: 'Продавец билетов' },
  });

  await prisma.roleRight.createMany({
    data: [
      { roleId: roleAdmin.id, rightId: rManageRepertoire.id },
      { roleId: roleHR.id, rightId: rManageEmployees.id },
      { roleId: roleCashier.id, rightId: rSellTickets.id },
    ],
  });

  // 2. Employees & Users
  const passwordHash = await bcrypt.hash('Password123', 10);

  const empAdmin = await prisma.employee.create({
    data: {
      id: 1,
      lastName: 'Иванов',
      firstName: 'Иван',
      middleName: 'Иванович',
      gender: 'М',
      birthDate: new Date('1985-05-15'),
      phone: '+79001112233',
      hireDate: new Date('2020-01-10'),
    },
  });

  const empHR = await prisma.employee.create({
    data: {
      id: 2,
      lastName: 'Петров',
      firstName: 'Петр',
      middleName: 'Петрович',
      gender: 'М',
      birthDate: new Date('1988-08-20'),
      phone: '+79002223344',
      hireDate: new Date('2021-03-15'),
    },
  });

  const empCashier = await prisma.employee.create({
    data: {
      id: 3,
      lastName: 'Сидорова',
      firstName: 'Анна',
      middleName: 'Ивановна',
      gender: 'Ж',
      birthDate: new Date('1992-11-05'),
      phone: '+79003334455',
      hireDate: new Date('2022-09-01'),
    },
  });

  const empActor1 = await prisma.employee.create({
    data: {
      id: 4,
      lastName: 'Безруков',
      firstName: 'Сергей',
      middleName: 'Витальевич',
      gender: 'М',
      birthDate: new Date('1973-10-18'),
      phone: '+79004445566',
      hireDate: new Date('2010-01-01'),
      status: 'ACTIVE',
    },
  });

  const empActor2 = await prisma.employee.create({
    data: {
      id: 5,
      lastName: 'Боярский',
      firstName: 'Михаил',
      middleName: 'Сергеевич',
      gender: 'М',
      birthDate: new Date('1949-12-26'),
      phone: '+79005556677',
      hireDate: new Date('2005-01-01'),
      status: 'ON_TOUR',
    },
  });

  const empDirector = await prisma.employee.create({
    data: {
      id: 6,
      lastName: 'Литвинов',
      firstName: 'Алексей',
      middleName: 'Федорович',
      gender: 'М',
      birthDate: new Date('1965-04-12'),
      phone: '+79006667788',
      hireDate: new Date('2015-06-01'),
      status: 'ACTIVE',
    },
  });

  const empLight = await prisma.employee.create({
    data: {
      id: 7,
      lastName: 'Васильев',
      firstName: 'Дмитрий',
      middleName: 'Александрович',
      gender: 'М',
      birthDate: new Date('1990-03-22'),
      phone: '+79007778899',
      hireDate: new Date('2018-10-01'),
      status: 'ACTIVE',
    },
  });

  // Create system users
  await prisma.user.createMany({
    data: [
      { employeeId: empAdmin.id, login: 'admin', password: passwordHash, email: 'admin@teatpro.ru' },
      { employeeId: empHR.id, login: 'hr_manager', password: passwordHash, email: 'hr@teatpro.ru' },
      { employeeId: empCashier.id, login: 'cashier', password: passwordHash, email: 'cashier@teatpro.ru' },
    ],
  });

  // Assign user roles
  await prisma.userRole.createMany({
    data: [
      { userId: empAdmin.id, roleId: roleAdmin.id },
      { userId: empHR.id, roleId: roleHR.id },
      { userId: empCashier.id, roleId: roleCashier.id },
    ],
  });

  // 3. Voice Types & Actor Profiles
  const vtTenor = await prisma.voiceType.create({ data: { id: 1, description: 'Тенор' } });
  const vtBaritone = await prisma.voiceType.create({ data: { id: 2, description: 'Баритон' } });
  const vtBass = await prisma.voiceType.create({ data: { id: 3, description: 'Бас' } });
  const vtSoprano = await prisma.voiceType.create({ data: { id: 4, description: 'Сопрано' } });
  const vtAlto = await prisma.voiceType.create({ data: { id: 5, description: 'Альт' } });

  await prisma.actorProfile.create({
    data: { employeeId: empActor1.id, voiceTypeId: vtBaritone.id, height: 176, specialNotes: 'Заслуженный артист РФ' },
  });

  await prisma.actorProfile.create({
    data: { employeeId: empActor2.id, voiceTypeId: vtBass.id, height: 185, specialNotes: 'На гастролях в СПБ' },
  });

  await prisma.directorProfile.create({
    data: { employeeId: empDirector.id, directedPlaysCount: 12, preferredStyle: 'Классический' },
  });

  await prisma.lightProfile.create({
    data: { employeeId: empLight.id, consoleType: 'GrandMA3', experienceYears: 5 },
  });

  // 4. Ranks & Education
  const rankPeople = await prisma.rank.create({ data: { id: 1, name: 'Народный артист РФ', description: 'Высшее почетное звание РФ' } });
  const rankHonored = await prisma.rank.create({ data: { id: 2, name: 'Заслуженный артист РФ', description: 'Почетное звание' } });

  await prisma.employeeRank.createMany({
    data: [
      { employeeId: empActor1.id, rankId: rankHonored.id, awardDate: new Date('2008-01-15'), certificateNumber: 'RU-10293' },
      { employeeId: empActor2.id, rankId: rankPeople.id, awardDate: new Date('1990-12-18'), certificateNumber: 'SU-40982' },
    ],
  });

  const eduMhcat = await prisma.educationInstitution.create({
    data: { id: 1, name: 'Школа-студия МХАТ', city: 'Москва', country: 'Россия' },
  });
  const eduRgisi = await prisma.educationInstitution.create({
    data: { id: 2, name: 'РГИСИ', city: 'Санкт-Петербург', country: 'Россия' },
  });

  await prisma.employeeEducation.createMany({
    data: [
      { employeeId: empActor1.id, institutionId: eduMhcat.id, gradYear: 1994, diplomaNumber: 'DIPL-1111' },
      { employeeId: empActor2.id, institutionId: eduRgisi.id, gradYear: 1972, diplomaNumber: 'DIPL-2222' },
    ],
  });

  // 5. Specialty Categories
  const catArtists = await prisma.category.create({ data: { id: 1, name: 'Артисты', description: 'Актерская труппа' } });
  const catProdGroup = await prisma.category.create({ data: { id: 2, name: 'Постановочная группа', description: 'Режиссеры, художники, звукорежиссеры' } });

  const specActor = await prisma.specialty.create({ data: { id: 1, categoryId: catArtists.id, name: 'Актер театра и кино', description: 'Исполнение ролей в спектаклях' } });
  const specDirector = await prisma.specialty.create({ data: { id: 2, categoryId: catProdGroup.id, name: 'Режиссер-постановщик', description: 'Режиссура постановок' } });
  const specLight = await prisma.specialty.create({ data: { id: 3, categoryId: catProdGroup.id, name: 'Художник по свету', description: 'Световой рисунок спектакля' } });

  await prisma.employeeSpecialty.createMany({
    data: [
      { employeeId: empActor1.id, specialtyId: specActor.id, startDate: new Date('2010-01-01') },
      { employeeId: empActor2.id, specialtyId: specActor.id, startDate: new Date('2005-01-01') },
      { employeeId: empDirector.id, specialtyId: specDirector.id, startDate: new Date('2015-06-01') },
      { employeeId: empLight.id, specialtyId: specLight.id, startDate: new Date('2018-10-01') },
    ],
  });

  // 6. Genres & Audiences
  const genreDrama = await prisma.genre.create({ data: { id: 1, name: 'Драма', description: 'Драматические произведения' } });
  const genreComedy = await prisma.genre.create({ data: { id: 2, name: 'Комедия', description: 'Юмористические пьесы' } });
  const genreTragedy = await prisma.genre.create({ data: { id: 3, name: 'Трагедия', description: 'Классическая трагедия' } });

  const audKids = await prisma.audience.create({ data: { id: 1, name: 'Детская (0+)', description: 'Спектакли для всей семьи', priceCoefficient: 0.8 } });
  const audYouth = await prisma.audience.create({ data: { id: 2, name: 'Молодежная (12+)', description: 'Для подростков и молодежи', priceCoefficient: 1.0 } });
  const audAdult = await prisma.audience.create({ data: { id: 3, name: 'Взрослая (16+)', description: 'Для взрослого зрителя', priceCoefficient: 1.2 } });
  const audMature = await prisma.audience.create({ data: { id: 4, name: 'Только для взрослых (18+)', description: 'Для совершеннолетних', priceCoefficient: 1.5 } });

  // 7. Performances
  const perfHamlet = await prisma.performance.create({
    data: {
      id: 1,
      audienceId: audAdult.id,
      genreId: genreTragedy.id,
      name: 'Гамлет',
      description: 'Трагедия Уильяма Шекспира в 3-х действиях',
      duration: 180,
      basePrice: 1000.0,
    },
  });

  const perfInspector = await prisma.performance.create({
    data: {
      id: 2,
      audienceId: audYouth.id,
      genreId: genreComedy.id,
      name: 'Ревизор',
      description: 'Сатирическая комедия Николая Гоголя',
      duration: 150,
      basePrice: 800.0,
    },
  });

  // 8. Performance Roles
  const roleHamlet = await prisma.performanceRole.create({
    data: { id: 1, performanceId: perfHamlet.id, roleName: 'Гамлет', characterType: 'Главный герой' },
  });
  const roleClaudius = await prisma.performanceRole.create({
    data: { id: 2, performanceId: perfHamlet.id, roleName: 'Клавдий', characterType: 'Король, антагонист' },
  });
  const roleKhles = await prisma.performanceRole.create({
    data: { id: 3, performanceId: perfInspector.id, roleName: 'Хлестаков', characterType: 'Главный герой' },
  });

  // Actor assignments
  await prisma.actorAssignment.create({
    data: { employeeId: empActor1.id, roleId: roleHamlet.id, assignmentDate: new Date() },
  });

  // Production group assignments
  await prisma.productionGroupAssignment.create({
    data: { employeeId: empDirector.id, specialtyId: specDirector.id, performanceId: perfHamlet.id, assignmentDate: new Date() },
  });

  // 9. Performance Statuses
  const statusPremiere = await prisma.performanceStatus.create({ data: { id: 1, name: 'Премьера', description: 'Первые показы', priceCoefficient: 1.5 } });
  const statusRegular = await prisma.performanceStatus.create({ data: { id: 2, name: 'Обычный показ', description: 'Стандартный репертуарный показ', priceCoefficient: 1.0 } });
  const statusCharity = await prisma.performanceStatus.create({ data: { id: 3, name: 'Благотворительный показ', description: 'Льготные билеты', priceCoefficient: 0.1 } });

  // 10. Halls, Rows, Seats Configuration
  const hallMain = await prisma.hall.create({ data: { id: 1, name: 'Главная сцена', description: 'Большой зал на 40 мест' } });
  const hallSmall = await prisma.hall.create({ data: { id: 2, name: 'Малый зал', description: 'Малый зал на 20 мест' } });

  // Rows
  const rows = [1, 2, 3, 4];
  for (const rNum of rows) {
    await prisma.row.upsert({
      where: { id: rNum },
      update: {},
      create: { id: rNum },
    });
  }

  // Row Halls
  await prisma.rowHall.createMany({
    data: [
      { rowId: 1, hallId: hallMain.id },
      { rowId: 2, hallId: hallMain.id },
      { rowId: 3, hallId: hallMain.id },
      { rowId: 4, hallId: hallMain.id },
      { rowId: 1, hallId: hallSmall.id },
      { rowId: 2, hallId: hallSmall.id },
    ],
  });

  // Seats (1 to 10)
  for (let sNum = 1; sNum <= 10; sNum++) {
    await prisma.seat.upsert({
      where: { seatNumber: sNum },
      update: {},
      create: { seatNumber: sNum },
    });
  }

  // Seat Types
  const stParter = await prisma.seatType.create({ data: { id: 1, name: 'Партер', description: 'Нижние ряды у сцены', priceCoefficient: 1.6 } });
  const stBalcony = await prisma.seatType.create({ data: { id: 2, name: 'Балкон', description: 'Места на верхнем ярусе', priceCoefficient: 1.1 } });

  // Seat In Hall Map
  // Hall 1: Row 1-2 Parter, Row 3-4 Balcony
  const seatsInHallData: any[] = [];
  for (let rId = 1; rId <= 4; rId++) {
    const typeId = rId <= 2 ? stParter.id : stBalcony.id;
    for (let sNum = 1; sNum <= 10; sNum++) {
      seatsInHallData.push({
        rowId: rId,
        hallId: hallMain.id,
        seatNumber: sNum,
        seatTypeId: typeId,
      });
    }
  }

  // Hall 2: Row 1 Parter, Row 2 Balcony
  for (let rId = 1; rId <= 2; rId++) {
    const typeId = rId === 1 ? stParter.id : stBalcony.id;
    for (let sNum = 1; sNum <= 10; sNum++) {
      seatsInHallData.push({
        rowId: rId,
        hallId: hallSmall.id,
        seatNumber: sNum,
        seatTypeId: typeId,
      });
    }
  }

  await prisma.seatInHall.createMany({
    data: seatsInHallData,
  });

  // 11. Shows (Shows)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(19, 0, 0, 0);

  const dayAfterTomorrow = new Date();
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
  dayAfterTomorrow.setHours(18, 0, 0, 0);

  const show1 = await prisma.show.create({
    data: {
      id: 1,
      performanceId: perfHamlet.id,
      statusId: statusPremiere.id,
      hallId: hallMain.id,
      showDate: tomorrow,
      startTime: tomorrow,
    },
  });

  const show2 = await prisma.show.create({
    data: {
      id: 2,
      performanceId: perfInspector.id,
      statusId: statusRegular.id,
      hallId: hallSmall.id,
      showDate: dayAfterTomorrow,
      startTime: dayAfterTomorrow,
    },
  });

  // 12. Pre-bought tickets (to display some booked seats on load)
  // Let's buy row 1 seat 5 in Main Hall (show 1)
  // Price: 1000 * 1.2 (aud) * 1.5 (status) * 1.6 (seatType) = 2880
  await prisma.ticket.create({
    data: {
      showId: show1.id,
      rowId: 1,
      hallId: hallMain.id,
      seatNumber: 5,
      price: 2880.0,
    },
  });

  await prisma.ticket.create({
    data: {
      showId: show1.id,
      rowId: 1,
      hallId: hallMain.id,
      seatNumber: 6,
      price: 2880.0,
    },
  });

  console.log('Seeding finished successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
