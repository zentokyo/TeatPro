import { IsNotEmpty, IsString, IsOptional, IsDateString, IsInt, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEmployeeDto {
  @ApiProperty({ example: 'Иванов', description: 'Фамилия сотрудника' })
  @IsNotEmpty({ message: 'Фамилия обязательна' })
  @IsString()
  @MaxLength(50)
  lastName: string;

  @ApiProperty({ example: 'Иван', description: 'Имя сотрудника' })
  @IsNotEmpty({ message: 'Имя обязательно' })
  @IsString()
  @MaxLength(50)
  firstName: string;

  @ApiProperty({ example: 'Иванович', description: 'Отчество сотрудника', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  middleName?: string;

  @ApiProperty({ example: 'М', description: 'Пол (М/Ж)' })
  @IsNotEmpty({ message: 'Пол обязателен' })
  @IsString()
  gender: string;

  @ApiProperty({ example: '1985-05-15', description: 'Дата рождения (ISO строка)' })
  @IsNotEmpty({ message: 'Дата рождения обязательна' })
  @IsDateString()
  birthDate: string;

  @ApiProperty({ example: '+79001112233', description: 'Номер телефона' })
  @IsNotEmpty({ message: 'Телефон обязателен' })
  @IsString()
  @MaxLength(20)
  phone: string;

  @ApiProperty({ example: '2020-01-10', description: 'Дата найма (ISO строка)' })
  @IsNotEmpty({ message: 'Дата найма обязательна' })
  @IsDateString()
  hireDate: string;

  @ApiProperty({ example: 'ACTIVE', description: 'Статус сотрудника', required: false })
  @IsOptional()
  @IsString()
  status?: string;
}

export class UpdateEmployeeDto {
  @ApiProperty({ example: 'Иванов', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  lastName?: string;

  @ApiProperty({ example: 'Иван', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  firstName?: string;

  @ApiProperty({ example: 'Иванович', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  middleName?: string;

  @ApiProperty({ example: 'М', required: false })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiProperty({ example: '1985-05-15', required: false })
  @IsOptional()
  @IsDateString()
  birthDate?: string;

  @ApiProperty({ example: '+79001112233', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiProperty({ example: '2020-01-10', required: false })
  @IsOptional()
  @IsDateString()
  hireDate?: string;

  @ApiProperty({ example: 'ACTIVE', required: false })
  @IsOptional()
  @IsString()
  status?: string;
}

export class ActorProfileDto {
  @ApiProperty({ example: 1, description: 'ID типа голоса' })
  @IsNotEmpty()
  @IsInt()
  voiceTypeId: number;

  @ApiProperty({ example: 175, description: 'Рост в см' })
  @IsNotEmpty()
  @IsInt()
  height: number;

  @ApiProperty({ example: 'Заслуженный артист', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  specialNotes?: string;
}

export class DirectorProfileDto {
  @ApiProperty({ example: 10, description: 'Количество постановок' })
  @IsNotEmpty()
  @IsInt()
  directedPlaysCount: number;

  @ApiProperty({ example: 'Классический', required: false, description: 'Режиссерский стиль' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  preferredStyle?: string;
}

export class LightProfileDto {
  @ApiProperty({ example: 'GrandMA3', required: false, description: 'Световой пульт' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  consoleType?: string;

  @ApiProperty({ example: 5, description: 'Стаж работы со светом' })
  @IsNotEmpty()
  @IsInt()
  experienceYears: number;
}

export class AddRankDto {
  @ApiProperty({ example: 1, description: 'ID звания' })
  @IsNotEmpty()
  @IsInt()
  rankId: number;

  @ApiProperty({ example: '2026-01-01', description: 'Дата присвоения звания' })
  @IsNotEmpty()
  @IsDateString()
  awardDate: string;

  @ApiProperty({ example: 'RU-12345', description: 'Номер удостоверения' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  certificateNumber: string;
}

export class AddEducationDto {
  @ApiProperty({ example: 1, description: 'ID учебного заведения' })
  @IsNotEmpty()
  @IsInt()
  institutionId: number;

  @ApiProperty({ example: 2020, description: 'Год окончания обучения' })
  @IsNotEmpty()
  @IsInt()
  gradYear: number;

  @ApiProperty({ example: 'DIPL-5555', description: 'Номер диплома' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  diplomaNumber: string;
}

export class AddSpecialtyDto {
  @ApiProperty({ example: 1, description: 'ID специальности' })
  @IsNotEmpty()
  @IsInt()
  specialtyId: number;

  @ApiProperty({ example: '2020-01-01', description: 'Дата начала работы по специальности' })
  @IsNotEmpty()
  @IsDateString()
  startDate: string;
}
