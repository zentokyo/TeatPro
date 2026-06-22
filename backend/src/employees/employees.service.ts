import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateEmployeeDto,
  UpdateEmployeeDto,
  ActorProfileDto,
  DirectorProfileDto,
  LightProfileDto,
  AddRankDto,
  AddEducationDto,
  AddSpecialtyDto,
} from './dto/employee.dto';

@Injectable()
export class EmployeesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.employee.findMany({
      include: {
        actorProfile: {
          include: {
            voiceType: true,
          },
        },
        directorProfile: true,
        lightProfile: true,
        ranks: {
          include: {
            rank: true,
          },
        },
        educations: {
          include: {
            institution: true,
          },
        },
        specialties: {
          include: {
            specialty: {
              include: {
                category: true,
              },
            },
          },
        },
        assignments: {
          include: {
            role: {
              include: {
                performance: true,
              },
            },
          },
        },
        productionGroups: {
          include: {
            performance: true,
            employeeSpecialty: {
              include: {
                specialty: true,
              },
            },
          },
        },
      },
      orderBy: { lastName: 'asc' },
    });
  }

  async findActors() {
    // Return employees that have an actor profile
    return this.prisma.employee.findMany({
      where: {
        actorProfile: {
          isNot: null,
        },
      },
      include: {
        actorProfile: {
          include: {
            voiceType: true,
          },
        },
        ranks: {
          include: {
            rank: true,
          },
        },
        specialties: {
          include: {
            specialty: true,
          },
        },
      },
      orderBy: { lastName: 'asc' },
    });
  }

  async findOne(id: number) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
      include: {
        actorProfile: {
          include: {
            voiceType: true,
          },
        },
        directorProfile: true,
        lightProfile: true,
        ranks: {
          include: {
            rank: true,
          },
        },
        educations: {
          include: {
            institution: true,
          },
        },
        specialties: {
          include: {
            specialty: {
              include: {
                category: true,
              },
            },
          },
        },
        assignments: {
          include: {
            role: {
              include: {
                performance: true,
              },
            },
          },
        },
        productionGroups: {
          include: {
            performance: true,
            employeeSpecialty: {
              include: {
                specialty: true,
              },
            },
          },
        },
      },
    });

    if (!employee) {
      throw new NotFoundException(`Сотрудник с ID ${id} не найден`);
    }

    return employee;
  }

  async create(dto: CreateEmployeeDto) {
    return this.prisma.employee.create({
      data: {
        lastName: dto.lastName,
        firstName: dto.firstName,
        middleName: dto.middleName,
        gender: dto.gender,
        birthDate: new Date(dto.birthDate),
        phone: dto.phone,
        hireDate: new Date(dto.hireDate),
        status: dto.status || 'ACTIVE',
      },
    });
  }

  async update(id: number, dto: UpdateEmployeeDto) {
    await this.findOne(id); // throws if not found
    return this.prisma.employee.update({
      where: { id },
      data: {
        lastName: dto.lastName,
        firstName: dto.firstName,
        middleName: dto.middleName,
        gender: dto.gender,
        birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
        phone: dto.phone,
        hireDate: dto.hireDate ? new Date(dto.hireDate) : undefined,
        status: dto.status,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.employee.delete({
      where: { id },
    });
  }

  async updateActorProfile(id: number, dto: ActorProfileDto) {
    await this.findOne(id);
    return this.prisma.actorProfile.upsert({
      where: { employeeId: id },
      update: {
        voiceTypeId: dto.voiceTypeId,
        height: dto.height,
        specialNotes: dto.specialNotes,
      },
      create: {
        employeeId: id,
        voiceTypeId: dto.voiceTypeId,
        height: dto.height,
        specialNotes: dto.specialNotes,
      },
    });
  }

  async updateDirectorProfile(id: number, dto: DirectorProfileDto) {
    await this.findOne(id);
    return this.prisma.directorProfile.upsert({
      where: { employeeId: id },
      update: {
        directedPlaysCount: dto.directedPlaysCount,
        preferredStyle: dto.preferredStyle,
      },
      create: {
        employeeId: id,
        directedPlaysCount: dto.directedPlaysCount,
        preferredStyle: dto.preferredStyle,
      },
    });
  }

  async updateLightProfile(id: number, dto: LightProfileDto) {
    await this.findOne(id);
    return this.prisma.lightProfile.upsert({
      where: { employeeId: id },
      update: {
        consoleType: dto.consoleType,
        experienceYears: dto.experienceYears,
      },
      create: {
        employeeId: id,
        consoleType: dto.consoleType,
        experienceYears: dto.experienceYears,
      },
    });
  }

  async addRank(id: number, dto: AddRankDto) {
    await this.findOne(id);
    return this.prisma.employeeRank.upsert({
      where: {
        employeeId_rankId: {
          employeeId: id,
          rankId: dto.rankId,
        },
      },
      update: {
        awardDate: new Date(dto.awardDate),
        certificateNumber: dto.certificateNumber,
      },
      create: {
        employeeId: id,
        rankId: dto.rankId,
        awardDate: new Date(dto.awardDate),
        certificateNumber: dto.certificateNumber,
      },
    });
  }

  async addEducation(id: number, dto: AddEducationDto) {
    await this.findOne(id);
    return this.prisma.employeeEducation.upsert({
      where: {
        employeeId_institutionId: {
          employeeId: id,
          institutionId: dto.institutionId,
        },
      },
      update: {
        gradYear: dto.gradYear,
        diplomaNumber: dto.diplomaNumber,
      },
      create: {
        employeeId: id,
        institutionId: dto.institutionId,
        gradYear: dto.gradYear,
        diplomaNumber: dto.diplomaNumber,
      },
    });
  }

  async addSpecialty(id: number, dto: AddSpecialtyDto) {
    await this.findOne(id);
    return this.prisma.employeeSpecialty.upsert({
      where: {
        employeeId_specialtyId: {
          employeeId: id,
          specialtyId: dto.specialtyId,
        },
      },
      update: {
        startDate: new Date(dto.startDate),
      },
      create: {
        employeeId: id,
        specialtyId: dto.specialtyId,
        startDate: new Date(dto.startDate),
      },
    });
  }

  // Dictionary getters
  async getVoiceTypes() {
    return this.prisma.voiceType.findMany();
  }

  async getRanks() {
    return this.prisma.rank.findMany();
  }

  async getSpecialties() {
    return this.prisma.specialty.findMany({
      include: { category: true },
    });
  }

  async getInstitutions() {
    return this.prisma.educationInstitution.findMany();
  }
}
