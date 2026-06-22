import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { EmployeesService } from './employees.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RightsGuard } from '../auth/rights.guard';
import { RequireRights } from '../auth/rights.decorator';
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
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';

@ApiTags('Кадровый учет (Сотрудники)')
@Controller('employees')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EmployeesController {
  constructor(private readonly service: EmployeesService) {}

  @Get()
  @ApiOperation({ summary: 'Получить список всех сотрудников' })
  async findAll() {
    return this.service.findAll();
  }

  @Get('actors')
  @ApiOperation({ summary: 'Получить список актеров (с актерским профилем)' })
  async findActors() {
    return this.service.findActors();
  }

  @Get('voice-types')
  @ApiOperation({ summary: 'Получить список типов голосов' })
  async getVoiceTypes() {
    return this.service.getVoiceTypes();
  }

  @Get('ranks')
  @ApiOperation({ summary: 'Получить список званий' })
  async getRanks() {
    return this.service.getRanks();
  }

  @Get('specialties')
  @ApiOperation({ summary: 'Получить список специальностей' })
  async getSpecialties() {
    return this.service.getSpecialties();
  }

  @Get('institutions')
  @ApiOperation({ summary: 'Получить список учебных заведений' })
  async getInstitutions() {
    return this.service.getInstitutions();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить сотрудника по ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_EMPLOYEES')
  @ApiOperation({ summary: 'Создать карточку сотрудника' })
  async create(@Body() dto: CreateEmployeeDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_EMPLOYEES')
  @ApiOperation({ summary: 'Обновить карточку сотрудника' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEmployeeDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_EMPLOYEES')
  @ApiOperation({ summary: 'Удалить сотрудника' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }

  @Post(':id/actor-profile')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_EMPLOYEES')
  @ApiOperation({ summary: 'Добавить или обновить характеристики актера' })
  async updateActorProfile(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActorProfileDto,
  ) {
    return this.service.updateActorProfile(id, dto);
  }

  @Post(':id/ranks')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_EMPLOYEES')
  @ApiOperation({ summary: 'Добавить сотруднику почетное звание' })
  async addRank(@Param('id', ParseIntPipe) id: number, @Body() dto: AddRankDto) {
    return this.service.addRank(id, dto);
  }

  @Post(':id/education')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_EMPLOYEES')
  @ApiOperation({ summary: 'Добавить информацию об образовании' })
  async addEducation(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AddEducationDto,
  ) {
    return this.service.addEducation(id, dto);
  }

  @Post(':id/specialties')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_EMPLOYEES')
  @ApiOperation({ summary: 'Назначить специальность сотруднику' })
  async addSpecialty(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AddSpecialtyDto,
  ) {
    return this.service.addSpecialty(id, dto);
  }

  @Post(':id/director-profile')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_EMPLOYEES')
  @ApiOperation({ summary: 'Добавить или обновить характеристики режиссера' })
  async updateDirectorProfile(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: DirectorProfileDto,
  ) {
    return this.service.updateDirectorProfile(id, dto);
  }

  @Post(':id/light-profile')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_EMPLOYEES')
  @ApiOperation({ summary: 'Добавить или обновить характеристики световика' })
  async updateLightProfile(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: LightProfileDto,
  ) {
    return this.service.updateLightProfile(id, dto);
  }
}
