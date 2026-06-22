import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RightsGuard } from '../auth/rights.guard';
import { RequireRights } from '../auth/rights.decorator';
import { CalculatePriceDto, PurchaseTicketDto } from './dto/tickets.dto';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Билетная система и продажи')
@Controller('tickets')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TicketsController {
  constructor(private readonly service: TicketsService) {}

  @Get('seats')
  @ApiOperation({ summary: 'Получить карту мест в зале с их статусом занятости' })
  async getSeatsStatus(
    @Query('showId', ParseIntPipe) showId: number,
    @Query('hallId', ParseIntPipe) hallId: number,
  ) {
    return this.service.getSeatsStatus(showId, hallId);
  }

  @Post('calculate')
  @ApiOperation({ summary: 'Рассчитать динамическую стоимость места для показа' })
  async calculatePrice(@Body() dto: CalculatePriceDto) {
    return this.service.calculatePrice(dto.showId, dto.rowId, dto.hallId, dto.seatNumber);
  }

  @Post('purchase')
  @UseGuards(RightsGuard)
  @RequireRights('SELL_TICKETS')
  @ApiOperation({ summary: 'Выкупить билет (транзакционная продажа с double-booking guard)' })
  async purchaseTicket(@Body() dto: PurchaseTicketDto) {
    return this.service.purchaseTicket(dto.showId, dto.rowId, dto.hallId, dto.seatNumber);
  }

  @Get('sales')
  @ApiOperation({ summary: 'Получить реестр всех продаж билетов' })
  async getAllSales() {
    return this.service.getAllSales();
  }
}
