import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Query,
} from '@nestjs/common';
import { CastingService } from './casting.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RightsGuard } from '../auth/rights.guard';
import { RequireRights } from '../auth/rights.decorator';
import { CreateRoleDto, AssignActorDto, AssignProductionGroupDto } from './dto/casting.dto';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Управление труппой и кастинг')
@Controller('casting')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CastingController {
  constructor(private readonly service: CastingService) {}

  // --- Roles ---
  @Get('roles')
  @ApiOperation({ summary: 'Получить все роли в спектаклях' })
  async findAllRoles(@Query('performanceId') performanceId?: number) {
    if (performanceId) {
      return this.service.findRolesByPerformance(Number(performanceId));
    }
    return this.service.findAllRoles();
  }

  @Post('roles')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_EMPLOYEES')
  @ApiOperation({ summary: 'Создать роль для спектакля' })
  async createRole(@Body() dto: CreateRoleDto) {
    return this.service.createRole(dto);
  }

  @Delete('roles/:id')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_EMPLOYEES')
  @ApiOperation({ summary: 'Удалить роль' })
  async deleteRole(@Param('id', ParseIntPipe) id: number) {
    return this.service.deleteRole(id);
  }

  // --- Actor Assignments ---
  @Get('assignments')
  @ApiOperation({ summary: 'Получить все назначения актеров на роли' })
  async findAllAssignments() {
    return this.service.findAllAssignments();
  }

  @Post('assignments')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_EMPLOYEES')
  @ApiOperation({ summary: 'Утвердить актера на роль (с бизнес-валидацией)' })
  async assignActor(@Body() dto: AssignActorDto) {
    return this.service.assignActorToRole(dto.employeeId, dto.roleId);
  }

  @Delete('assignments/:employeeId/:roleId')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_EMPLOYEES')
  @ApiOperation({ summary: 'Снять актера с роли' })
  async removeActorAssignment(
    @Param('employeeId', ParseIntPipe) employeeId: number,
    @Param('roleId', ParseIntPipe) roleId: number,
  ) {
    return this.service.removeActorAssignment(employeeId, roleId);
  }

  // --- Production Group Assignments ---
  @Get('production-groups')
  @ApiOperation({ summary: 'Получить всех назначенных членов постановочной группы' })
  async findAllProductionGroups() {
    return this.service.findAllProductionGroups();
  }

  @Post('production-groups')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_EMPLOYEES')
  @ApiOperation({ summary: 'Утвердить сотрудника в постановочную группу' })
  async assignProductionGroup(@Body() dto: AssignProductionGroupDto) {
    return this.service.assignProductionGroup(dto);
  }

  @Delete('production-groups/:employeeId/:specialtyId/:performanceId')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_EMPLOYEES')
  @ApiOperation({ summary: 'Снять сотрудника из постановочной группы' })
  async removeProductionGroupAssignment(
    @Param('employeeId', ParseIntPipe) employeeId: number,
    @Param('specialtyId', ParseIntPipe) specialtyId: number,
    @Param('performanceId', ParseIntPipe) performanceId: number,
  ) {
    return this.service.removeProductionGroupAssignment(employeeId, specialtyId, performanceId);
  }
}
