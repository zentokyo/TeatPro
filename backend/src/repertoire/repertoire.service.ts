import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreatePerformanceDto,
  UpdatePerformanceDto,
  CreateShowDto,
  UpdateShowDto,
} from './dto/repertoire.dto';

@Injectable()
export class RepertoireService {
  constructor(private prisma: PrismaService) {}

  // --- Performances ---
  async findAllPerformances() {
    return this.prisma.performance.findMany({
      include: {
        genre: true,
        audience: true,
        roles: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOnePerformance(id: number) {
    const performance = await this.prisma.performance.findUnique({
      where: { id },
      include: {
        genre: true,
        audience: true,
        roles: true,
      },
    });
    if (!performance) {
      throw new NotFoundException(`Спектакль с ID ${id} не найден`);
    }
    return performance;
  }

  async createPerformance(dto: CreatePerformanceDto) {
    return this.prisma.performance.create({
      data: {
        name: dto.name,
        description: dto.description,
        duration: dto.duration,
        basePrice: dto.basePrice,
        audienceId: dto.audienceId,
        genreId: dto.genreId,
      },
    });
  }

  async updatePerformance(id: number, dto: UpdatePerformanceDto) {
    await this.findOnePerformance(id);
    return this.prisma.performance.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        duration: dto.duration,
        basePrice: dto.basePrice,
        audienceId: dto.audienceId,
        genreId: dto.genreId,
      },
    });
  }

  async removePerformance(id: number) {
    await this.findOnePerformance(id);
    return this.prisma.performance.delete({
      where: { id },
    });
  }

  // --- Shows (Shows) ---
  async findAllShows() {
    return this.prisma.show.findMany({
      include: {
        performance: {
          include: {
            genre: true,
            audience: true,
          },
        },
        hall: true,
        status: true,
      },
      orderBy: { startTime: 'asc' },
    });
  }

  async findOneShow(id: number) {
    const show = await this.prisma.show.findUnique({
      where: { id },
      include: {
        performance: {
          include: {
            genre: true,
            audience: true,
          },
        },
        hall: true,
        status: true,
      },
    });
    if (!show) {
      throw new NotFoundException(`Показ с ID ${id} не найден`);
    }
    return show;
  }

  private async checkOverlap(
    hallId: number,
    startTimeStr: string,
    performanceId: number,
    excludeShowId?: number,
  ) {
    const performance = await this.prisma.performance.findUnique({
      where: { id: performanceId },
    });
    if (!performance) {
      throw new NotFoundException(`Спектакль с ID ${performanceId} не найден`);
    }

    const durationMinutes = performance.duration;
    const newStart = new Date(startTimeStr);
    const newEnd = new Date(newStart.getTime() + durationMinutes * 60 * 1000);

    const existingShows = await this.prisma.show.findMany({
      where: {
        hallId,
        id: excludeShowId ? { not: excludeShowId } : undefined,
      },
      include: {
        performance: true,
      },
    });

    for (const show of existingShows) {
      const showStart = new Date(show.startTime);
      const showEnd = new Date(showStart.getTime() + show.performance.duration * 60 * 1000);

      // Overlap condition: newStart < showEnd && showStart < newEnd
      if (newStart < showEnd && showStart < newEnd) {
        throw new BadRequestException(
          `В данном зале в это время пересекается показ спектакля "${show.performance.name}" (длительность: ${show.performance.duration} мин.)`,
        );
      }
    }
  }

  async createShow(dto: CreateShowDto) {
    await this.checkOverlap(dto.hallId, dto.startTime, dto.performanceId);
    return this.prisma.show.create({
      data: {
        performanceId: dto.performanceId,
        statusId: dto.statusId,
        hallId: dto.hallId,
        showDate: new Date(dto.showDate),
        startTime: new Date(dto.startTime),
      },
    });
  }

  async updateShow(id: number, dto: UpdateShowDto) {
    const existingShow = await this.findOneShow(id);

    const hallId = dto.hallId !== undefined ? dto.hallId : existingShow.hallId;
    const startTime = dto.startTime !== undefined ? dto.startTime : existingShow.startTime.toISOString();
    const performanceId = dto.performanceId !== undefined ? dto.performanceId : existingShow.performanceId;

    await this.checkOverlap(hallId, startTime, performanceId, id);

    return this.prisma.show.update({
      where: { id },
      data: {
        performanceId: dto.performanceId,
        statusId: dto.statusId,
        hallId: dto.hallId,
        showDate: dto.showDate ? new Date(dto.showDate) : undefined,
        startTime: dto.startTime ? new Date(dto.startTime) : undefined,
      },
    });
  }

  async removeShow(id: number) {
    await this.findOneShow(id);
    return this.prisma.show.delete({
      where: { id },
    });
  }

  // --- Dictionaries ---
  async getGenres() {
    return this.prisma.genre.findMany();
  }

  async getAudiences() {
    return this.prisma.audience.findMany();
  }

  async getHalls() {
    return this.prisma.hall.findMany();
  }

  async getStatuses() {
    return this.prisma.performanceStatus.findMany();
  }
}
