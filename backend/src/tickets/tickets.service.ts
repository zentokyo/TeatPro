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
      where: {
        rowId_hallId_seatNumber: { rowId, hallId, seatNumber },
      },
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
        where: {
          rowId_hallId_seatNumber: { rowId, hallId, seatNumber },
        },
        include: { seatType: true },
      });
      if (!seatInHall) throw new BadRequestException('Конфигурация места не найдена');

      const basePrice = Number(show.performance.basePrice);
      const finalPrice =
        basePrice *
        show.performance.audience.priceCoefficient *
        show.status.priceCoefficient *
        seatInHall.seatType.priceCoefficient;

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

  async getSeatsStatus(showId: number, hallId: number) {
    // 1. Fetch all seats for the hall
    const seats = await this.prisma.seatInHall.findMany({
      where: { hallId },
      include: { seatType: true },
      orderBy: [{ rowId: 'asc' }, { seatNumber: 'asc' }],
    });

    // 2. Fetch all booked tickets for this show
    const tickets = await this.prisma.ticket.findMany({
      where: { showId, hallId },
    });

    const bookedKeys = new Set(
      tickets.map((t) => `${t.rowId}-${t.seatNumber}`),
    );

    // 3. Map seats and mark as booked if exists
    return seats.map((seat) => ({
      rowId: seat.rowId,
      seatNumber: seat.seatNumber,
      hallId: seat.hallId,
      seatType: {
        name: seat.seatType.name,
        priceCoefficient: seat.seatType.priceCoefficient,
      },
      isBooked: bookedKeys.has(`${seat.rowId}-${seat.seatNumber}`),
    }));
  }

  async getAllSales() {
    return this.prisma.ticket.findMany({
      include: {
        show: {
          include: {
            performance: true,
            hall: true,
          },
        },
        seatInHall: {
          include: {
            seatType: true,
          },
        },
      },
      orderBy: { purchaseDate: 'desc' },
    });
  }
}
