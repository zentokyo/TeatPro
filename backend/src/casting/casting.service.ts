import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoleDto, AssignActorDto, AssignProductionGroupDto } from './dto/casting.dto';

@Injectable()
export class CastingService {
  constructor(private prisma: PrismaService) {}

  // --- Roles ---
  async createRole(dto: CreateRoleDto) {
    const performance = await this.prisma.performance.findUnique({
      where: { id: dto.performanceId },
    });
    if (!performance) {
      throw new NotFoundException(`Спектакль с ID ${dto.performanceId} не найден`);
    }

    return this.prisma.performanceRole.create({
      data: {
        performanceId: dto.performanceId,
        roleName: dto.roleName,
        characterType: dto.characterType,
      },
    });
  }

  async deleteRole(id: number) {
    const role = await this.prisma.performanceRole.findUnique({
      where: { id },
    });
    if (!role) {
      throw new NotFoundException(`Роль с ID ${id} не найдена`);
    }
    return this.prisma.performanceRole.delete({
      where: { id },
    });
  }

  async findRolesByPerformance(performanceId: number) {
    return this.prisma.performanceRole.findMany({
      where: { performanceId },
      include: {
        assignments: {
          include: {
            employee: true,
          },
        },
      },
    });
  }

  async findAllRoles() {
    return this.prisma.performanceRole.findMany({
      include: {
        performance: true,
        assignments: {
          include: {
            employee: true,
          },
        },
      },
    });
  }

  // --- Actor Assignments ---
  async assignActorToRole(employeeId: number, roleId: number) {
    // 1. Проверка гастрольного статуса актера
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (employee?.status === 'ON_TOUR') {
      throw new BadRequestException('Критическая ошибка: Актер находится в гастрольной поездке и недоступен для кастинга');
    }

    // 2. Получение информации о роли
    const targetRole = await this.prisma.performanceRole.findUnique({
      where: { id: roleId },
    });
    if (!targetRole) {
      throw new BadRequestException('Запрашиваемая роль не найдена в системе');
    }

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

  async findAllAssignments() {
    return this.prisma.actorAssignment.findMany({
      include: {
        employee: true,
        role: {
          include: {
            performance: true,
          },
        },
      },
    });
  }

  async removeActorAssignment(employeeId: number, roleId: number) {
    const assignment = await this.prisma.actorAssignment.findUnique({
      where: {
        employeeId_roleId: { employeeId, roleId },
      },
    });

    if (!assignment) {
      throw new NotFoundException('Назначение актера на роль не найдено');
    }

    return this.prisma.actorAssignment.delete({
      where: {
        employeeId_roleId: { employeeId, roleId },
      },
    });
  }

  // --- Production Group Assignments ---
  async assignProductionGroup(dto: AssignProductionGroupDto) {
    const { employeeId, specialtyId, performanceId } = dto;

    // Check if employee is on tour/unavailable
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });
    if (employee?.status === 'ON_TOUR') {
      throw new BadRequestException('Критическая ошибка: Сотрудник находится в гастрольной поездке и недоступен для назначения в постановочную группу');
    }

    // Check if employee has this specialty
    const employeeSpecialty = await this.prisma.employeeSpecialty.findUnique({
      where: {
        employeeId_specialtyId: { employeeId, specialtyId },
      },
    });

    if (!employeeSpecialty) {
      throw new BadRequestException('Сотрудник не имеет указанной специальности в своем профиле');
    }

    // Check if performance exists
    const performance = await this.prisma.performance.findUnique({
      where: { id: performanceId },
    });
    if (!performance) {
      throw new NotFoundException(`Спектакль с ID ${performanceId} не найден`);
    }

    // Check if already assigned
    const existing = await this.prisma.productionGroupAssignment.findUnique({
      where: {
        employeeId_specialtyId_performanceId: { employeeId, specialtyId, performanceId },
      },
    });
    if (existing) {
      throw new BadRequestException('Сотрудник уже назначен в постановочную группу этого спектакля с этой специальностью');
    }

    return this.prisma.productionGroupAssignment.create({
      data: {
        employeeId,
        specialtyId,
        performanceId,
        assignmentDate: new Date(),
      },
    });
  }

  async findAllProductionGroups() {
    return this.prisma.productionGroupAssignment.findMany({
      include: {
        employee: true,
        performance: true,
        employeeSpecialty: {
          include: {
            specialty: true,
          },
        },
      },
    });
  }

  async removeProductionGroupAssignment(employeeId: number, specialtyId: number, performanceId: number) {
    const assignment = await this.prisma.productionGroupAssignment.findUnique({
      where: {
        employeeId_specialtyId_performanceId: { employeeId, specialtyId, performanceId },
      },
    });

    if (!assignment) {
      throw new NotFoundException('Назначение в постановочную группу не найдено');
    }

    return this.prisma.productionGroupAssignment.delete({
      where: {
        employeeId_specialtyId_performanceId: { employeeId, specialtyId, performanceId },
      },
    });
  }
}
