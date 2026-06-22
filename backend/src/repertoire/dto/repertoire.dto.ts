import { IsNotEmpty, IsString, IsOptional, IsInt, IsNumber, IsDateString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePerformanceDto {
  @ApiProperty({ example: 1, description: 'ID целевой аудитории' })
  @IsNotEmpty()
  @IsInt()
  audienceId: number;

  @ApiProperty({ example: 1, description: 'ID жанра' })
  @IsNotEmpty()
  @IsInt()
  genreId: number;

  @ApiProperty({ example: 'Гамлет', description: 'Название спектакля' })
  @IsNotEmpty({ message: 'Название не может быть пустым' })
  @IsString()
  @MaxLength(150)
  name: string;

  @ApiProperty({ example: 'Описание спектакля', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiProperty({ example: 180, description: 'Длительность спектакля в минутах' })
  @IsNotEmpty()
  @IsInt()
  duration: number;

  @ApiProperty({ example: 1000.0, description: 'Базовая цена билета' })
  @IsNotEmpty()
  @IsNumber({}, { message: 'Цена должна быть числом' })
  basePrice: number;
}

export class UpdatePerformanceDto {
  @IsOptional()
  @IsInt()
  audienceId?: number;

  @IsOptional()
  @IsInt()
  genreId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsInt()
  duration?: number;

  @IsOptional()
  @IsNumber()
  basePrice?: number;
}

export class CreateShowDto {
  @ApiProperty({ example: 1, description: 'ID спектакля' })
  @IsNotEmpty()
  @IsInt()
  performanceId: number;

  @ApiProperty({ example: 1, description: 'ID статуса показа' })
  @IsNotEmpty()
  @IsInt()
  statusId: number;

  @ApiProperty({ example: 1, description: 'ID зала' })
  @IsNotEmpty()
  @IsInt()
  hallId: number;

  @ApiProperty({ example: '2026-06-16', description: 'День проведения (ISO дата)' })
  @IsNotEmpty()
  @IsDateString()
  showDate: string;

  @ApiProperty({ example: '2026-06-16T19:00:00.000Z', description: 'Точное время начала (ISO дата/время)' })
  @IsNotEmpty()
  @IsDateString()
  startTime: string;
}

export class UpdateShowDto {
  @IsOptional()
  @IsInt()
  performanceId?: number;

  @IsOptional()
  @IsInt()
  statusId?: number;

  @IsOptional()
  @IsInt()
  hallId?: number;

  @IsOptional()
  @IsDateString()
  showDate?: string;

  @IsOptional()
  @IsDateString()
  startTime?: string;
}
