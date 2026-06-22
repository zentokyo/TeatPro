import { IsNotEmpty, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CalculatePriceDto {
  @ApiProperty({ example: 1, description: 'ID показа' })
  @IsNotEmpty()
  @IsInt()
  showId: number;

  @ApiProperty({ example: 1, description: 'ID ряда' })
  @IsNotEmpty()
  @IsInt()
  rowId: number;

  @ApiProperty({ example: 1, description: 'ID зала' })
  @IsNotEmpty()
  @IsInt()
  hallId: number;

  @ApiProperty({ example: 1, description: 'Номер места' })
  @IsNotEmpty()
  @IsInt()
  seatNumber: number;
}

export class PurchaseTicketDto {
  @ApiProperty({ example: 1, description: 'ID показа' })
  @IsNotEmpty()
  @IsInt()
  showId: number;

  @ApiProperty({ example: 1, description: 'ID ряда' })
  @IsNotEmpty()
  @IsInt()
  rowId: number;

  @ApiProperty({ example: 1, description: 'ID зала' })
  @IsNotEmpty()
  @IsInt()
  hallId: number;

  @ApiProperty({ example: 1, description: 'Номер места' })
  @IsNotEmpty()
  @IsInt()
  seatNumber: number;
}
