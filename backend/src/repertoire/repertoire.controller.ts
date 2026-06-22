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
import { RepertoireService } from './repertoire.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RightsGuard } from '../auth/rights.guard';
import { RequireRights } from '../auth/rights.decorator';
import {
  CreatePerformanceDto,
  UpdatePerformanceDto,
  CreateShowDto,
  UpdateShowDto,
} from './dto/repertoire.dto';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Репертуарная сетка')
@Controller('repertoire')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RepertoireController {
  constructor(private readonly service: RepertoireService) {}

  // --- Dictionaries (Available to all authenticated users) ---
  @Get('genres')
  @ApiOperation({ summary: 'Получить все жанры' })
  async getGenres() {
    return this.service.getGenres();
  }

  @Get('audiences')
  @ApiOperation({ summary: 'Получить все целевые аудитории' })
  async getAudiences() {
    return this.service.getAudiences();
  }

  @Get('halls')
  @ApiOperation({ summary: 'Получить все залы' })
  async getHalls() {
    return this.service.getHalls();
  }

  @Get('statuses')
  @ApiOperation({ summary: 'Получить все статусы показов' })
  async getStatuses() {
    return this.service.getStatuses();
  }

  // --- Performances ---
  @Get('performances')
  @ApiOperation({ summary: 'Получить список всех спектаклей' })
  async findAllPerformances() {
    return this.service.findAllPerformances();
  }

  @Get('performances/:id')
  @ApiOperation({ summary: 'Получить спектакль по ID' })
  async findOnePerformance(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOnePerformance(id);
  }

  @Post('performances')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_REPERTOIRE')
  @ApiOperation({ summary: 'Создать новый спектакль' })
  async createPerformance(@Body() dto: CreatePerformanceDto) {
    return this.service.createPerformance(dto);
  }

  @Put('performances/:id')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_REPERTOIRE')
  @ApiOperation({ summary: 'Обновить данные спектакля' })
  async updatePerformance(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePerformanceDto,
  ) {
    return this.service.updatePerformance(id, dto);
  }

  @Delete('performances/:id')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_REPERTOIRE')
  @ApiOperation({ summary: 'Удалить спектакль' })
  async removePerformance(@Param('id', ParseIntPipe) id: number) {
    return this.service.removePerformance(id);
  }

  // --- Shows (Shows) ---
  @Get('shows')
  @ApiOperation({ summary: 'Получить список всех показов (сеансов)' })
  async findAllShows() {
    return this.service.findAllShows();
  }

  @Get('shows/:id')
  @ApiOperation({ summary: 'Получить показ по ID' })
  async findOneShow(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOneShow(id);
  }

  @Post('shows')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_REPERTOIRE')
  @ApiOperation({ summary: 'Создать новый показ спектакля' })
  async createShow(@Body() dto: CreateShowDto) {
    return this.service.createShow(dto);
  }

  @Put('shows/:id')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_REPERTOIRE')
  @ApiOperation({ summary: 'Обновить показ спектакля' })
  async updateShow(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateShowDto,
  ) {
    return this.service.updateShow(id, dto);
  }

  @Delete('shows/:id')
  @UseGuards(RightsGuard)
  @RequireRights('MANAGE_REPERTOIRE')
  @ApiOperation({ summary: 'Удалить показ спектакля' })
  async removeShow(@Param('id', ParseIntPipe) id: number) {
    return this.service.removeShow(id);
  }
}
